import React, { act } from 'react';

import { AnnotationTypes } from '@atlaskit/adf-schema/annotation';
import {
	ACTION,
	ACTION_SUBJECT,
	ACTION_SUBJECT_ID,
	EVENT_TYPE,
} from '@atlaskit/editor-common/analytics/types/enums';
import type {
	AnnotationActionResult,
	InlineCommentSelectionComponentProps,
} from '@atlaskit/editor-common/types/annotation';
// eslint-disable-next-line import/no-extraneous-dependencies -- Removed import for fixing circular dependencies
import createAnalyticsEventMock from '@atlaskit/editor-test-helpers/create-analytics-event-mock';
import { render } from '@atlassian/testing-library/testing-library/react';

import type { ApplyAnnotation } from '../../../../../actions/index';
import {
	AnnotationRangeStateContext,
	useAnnotationRangeState,
} from '../../../contexts/AnnotationRangeContext';
import { updateWindowSelectionAroundDraft } from '../../../draft/dom';
import type { Position } from '../../../types';
import { Mounter } from '../../mounter';

jest.mock('../../../draft/dom');
jest.mock('../../../draft/component');

describe('Annotations: Mounter', () => {
	const fakeApplyAnnotation: jest.Mock = jest.fn().mockReturnValue({});
	const fakeOnCloseProp: jest.Mock = jest.fn();
	const fakeCreateAnalyticsEvent = createAnalyticsEventMock();
	let container: HTMLElement | null;
	let createRangeMock: jest.SpyInstance;
	let onCloseCallback: Function = () => {};

	const renderMounter = (
		fakeDocumentPosition: Position | false = { from: 0, to: 10 },
		isAnnotationAllowed = true,
		wrapper?: React.ComponentType<React.PropsWithChildren>,
	) => {
		const wrapperDOM = {
			current: container!,
		} as React.RefObject<HTMLDivElement>;
		let onCreateCallback: Function = () => {};
		let applyDraftModeCallback: Function = () => {};

		const DummyComponent = (props: InlineCommentSelectionComponentProps) => {
			onCreateCallback = props.onCreate;
			onCloseCallback = props.onClose;
			applyDraftModeCallback = props.applyDraftMode;
			return <span data-dummy>dummy</span>;
		};

		render(
			<Mounter
				isWithinRange
				range={document.createRange()}
				wrapperDOM={wrapperDOM}
				onClose={fakeOnCloseProp}
				component={DummyComponent}
				documentPosition={fakeDocumentPosition}
				isAnnotationAllowed={isAnnotationAllowed}
				applyAnnotation={fakeApplyAnnotation as ApplyAnnotation}
				createAnalyticsEvent={fakeCreateAnalyticsEvent}
			/>,
			{ container: container!, wrapper },
		);
		return {
			onCreateCallback,
			applyDraftModeCallback,
			onCloseCallback,
		};
	};

	beforeEach(() => {
		container = document.createElement('div');
		document.body.appendChild(container);
		createRangeMock = jest.spyOn(document, 'createRange');
		createRangeMock.mockImplementation(() => {
			return new Range();
		});
	});

	afterEach(() => {
		document.body.removeChild(container!);
		container = null;
		jest.clearAllMocks();
	});

	describe('on mounting', () => {
		it('should render the prop component', () => {
			renderMounter();
			expect(document.querySelector('[data-dummy]')).not.toBeNull();
		});
	});

	describe('when draft mode is enabled', () => {
		beforeEach(() => {
			jest.spyOn(window, 'requestAnimationFrame').mockImplementation((cb: Function) => cb());
		});

		afterEach(() => {
			(window.requestAnimationFrame as jest.Mock).mockRestore();
		});

		describe('when keepNativeSelection is true', () => {
			it('should update the native selection in the next animation frame', (done) => {
				const { applyDraftModeCallback } = renderMounter();

				expect(updateWindowSelectionAroundDraft).toHaveBeenCalledTimes(0);
				act(() => {
					applyDraftModeCallback({ keepNativeSelection: true });
				});

				window.requestAnimationFrame(() => {
					expect(updateWindowSelectionAroundDraft).toHaveBeenCalledTimes(1);
					done();
				});
			});
		});

		describe('when keepNativeSelection is false', () => {
			it('should remove the native selection in the next animation frame', (done) => {
				const onSelectionMock = jest.spyOn(window, 'getSelection');
				const removeAllRangesMock = jest.fn();
				(onSelectionMock as any).mockReturnValue({
					removeAllRanges: removeAllRangesMock,
				});

				const { applyDraftModeCallback } = renderMounter();

				act(() => {
					applyDraftModeCallback({ keepNativeSelection: false });
				});

				window.requestAnimationFrame(() => {
					expect(removeAllRangesMock).toHaveBeenCalledTimes(1);
					onSelectionMock.mockRestore();

					done();
				});
			});
		});

		describe('when annotationId is provided', () => {
			it('should return a step for that annotation with a valid range', () => {
				let retVal: AnnotationActionResult = false;

				const { applyDraftModeCallback } = renderMounter();

				act(() => {
					retVal = applyDraftModeCallback({ annotationId: '12345' });
				});

				expect(retVal).toBeTruthy();
			});

			it('should return false for the annotation if the range is not valid', () => {
				let retVal: AnnotationActionResult = false;

				const { applyDraftModeCallback } = renderMounter(false);

				act(() => {
					retVal = applyDraftModeCallback({ annotationId: '12345' });
				});

				expect(retVal).toBe(false);
			});
		});

		it('saves an annotation at the current position when a previous hover draft exists', () => {
			const currentPosition = { from: 30, to: 45 };
			const previousDraftRange = document.createRange();
			const WithStaleDraft = ({ children }: React.PropsWithChildren) => {
				const rangeState = useAnnotationRangeState();
				return (
					<AnnotationRangeStateContext.Provider
						value={{
							...rangeState,
							hoverDraftDocumentPosition: { from: 0, to: 10 },
							hoverDraftRange: previousDraftRange,
						}}
					>
						{children}
					</AnnotationRangeStateContext.Provider>
				);
			};
			const { onCreateCallback } = renderMounter(currentPosition, true, WithStaleDraft);

			onCreateCallback('annotationId');

			expect(fakeApplyAnnotation).toHaveBeenCalledWith(currentPosition, {
				annotationId: 'annotationId',
				annotationType: AnnotationTypes.INLINE_COMMENT,
			});
		});

		it('sends annotation opened analytics event', () => {
			const { applyDraftModeCallback } = renderMounter();
			act(() => {
				applyDraftModeCallback({ keepNativeSelection: true });
			});
			expect(fakeCreateAnalyticsEvent).toHaveBeenCalledWith({
				action: ACTION.OPENED,
				actionSubject: ACTION_SUBJECT.ANNOTATION,
				actionSubjectId: ACTION_SUBJECT_ID.INLINE_COMMENT,
				eventType: EVENT_TYPE.TRACK,
				attributes: {
					overlap: 0,
				},
			});
		});

		it('sends create not allowed analytics event when annotation is not allowed', () => {
			const { applyDraftModeCallback } = renderMounter(undefined, false);
			act(() => {
				applyDraftModeCallback({ keepNativeSelection: true });
			});
			expect(fakeCreateAnalyticsEvent).toHaveBeenCalledWith({
				action: ACTION.CREATE_NOT_ALLOWED,
				actionSubject: ACTION_SUBJECT.ANNOTATION,
				actionSubjectId: ACTION_SUBJECT_ID.INLINE_COMMENT,
				attributes: {
					documentPosition: {
						from: 0,
						to: 10,
					},
					isAnnotationAllowed: false,
				},
				eventType: EVENT_TYPE.TRACK,
			});
		});
	});

	describe('onCreate', () => {
		describe('when the position is valid', () => {
			it('should call applyAnnotation method', () => {
				const fakeDocumentPosition = { from: 0, to: 10 };
				const { onCreateCallback } = renderMounter(fakeDocumentPosition);

				const fakeAnnotation = {
					annotationId: 'annotationId',
					annotationType: AnnotationTypes.INLINE_COMMENT,
				};

				onCreateCallback('annotationId');

				expect(fakeApplyAnnotation).toHaveBeenCalledWith(fakeDocumentPosition, fakeAnnotation);
			});

			it('sends insert analytics event', () => {
				const fakeDocumentPosition = { from: 0, to: 10 };
				const { onCreateCallback } = renderMounter(fakeDocumentPosition);
				onCreateCallback('annotationId');

				expect(fakeCreateAnalyticsEvent).toHaveBeenCalledWith({
					action: ACTION.INSERTED,
					actionSubject: ACTION_SUBJECT.ANNOTATION,
					actionSubjectId: ACTION_SUBJECT_ID.INLINE_COMMENT,
					attributes: {},
					eventType: EVENT_TYPE.TRACK,
				});
			});
		});
	});

	describe('onClose', () => {
		let onCloseCallback: Function;
		beforeEach(() => {
			const fakeDocumentPosition = { from: 0, to: 10 };
			onCloseCallback = renderMounter(fakeDocumentPosition).onCloseCallback;

			act(() => {
				onCloseCallback();
			});
		});

		it('clears draft annotation', () => {
			expect(fakeOnCloseProp).toHaveBeenCalled();
		});

		it('calls on annotation close analytics event', () => {
			expect(fakeCreateAnalyticsEvent).toHaveBeenCalledWith({
				action: ACTION.CLOSED,
				actionSubject: ACTION_SUBJECT.ANNOTATION,
				actionSubjectId: ACTION_SUBJECT_ID.INLINE_COMMENT,
				eventType: EVENT_TYPE.TRACK,
				attributes: {},
			});
		});
	});
});
