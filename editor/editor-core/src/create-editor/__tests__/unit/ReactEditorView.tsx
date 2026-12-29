const mockStopMeasureDuration = 1234;
const mockStartTime = 1;
const mockResponseTime = 200;
const mockRequestToResponseTime = 180;
jest.mock('uuid', () => ({
	v4: jest.fn().mockReturnValue('538fd05f-20cd-4f8a-ab02-1b257d43cadb'),
}));
jest.mock('@atlaskit/editor-common/performance-measures', () => ({
	...jest.requireActual<object>('@atlaskit/editor-common/performance-measures'),
	startMeasure: jest.fn(),
	stopMeasure: jest.fn(
		(
			measureName: string,
			onMeasureComplete?: (measurement: {
				distortedDuration: boolean;
				duration: number;
				startTime: number;
			}) => void,
		) => {
			onMeasureComplete &&
				onMeasureComplete({
					duration: mockStopMeasureDuration,
					startTime: mockStartTime,
					distortedDuration: false,
				});
		},
	),
}));
jest.mock('@atlaskit/editor-common/performance/navigation', () => ({
	...jest.requireActual<object>('@atlaskit/editor-common/performance/navigation'),
	getResponseEndTime: jest.fn(() => mockResponseTime),
	getRequestToResponseTime: jest.fn(() => mockRequestToResponseTime),
}));

jest.mock('../../../utils/getNodesVisibleInViewport', () => ({
	getNodesVisibleInViewport: jest.fn(() => ({ testNode: 1 })),
}));

jest.mock('../../../utils/getEditorDomSize', () => ({
	getEditorDomSize: jest.fn(() => 42),
}));

jest.mock('@atlaskit/editor-common/is-performance-api-available', () => ({
	...jest.requireActual<object>('@atlaskit/editor-common/is-performance-api-available'),
	isPerformanceAPIAvailable: jest.fn(() => true),
}));

jest.mock('@atlaskit/editor-common/performance/measure-render', () => ({
	...jest.requireActual<object>('@atlaskit/editor-common/performance/measure-render'),
	measureRender: jest.fn(async (name: string, callback: Function) => {
		await Promise.resolve(0);
		callback({
			duration: mockStopMeasureDuration,
			startTime: mockStartTime,
			distortedDuration: false,
		});
	}),
}));

jest.mock('@atlaskit/editor-common/analytics/fire-analytics-event', () => ({
	...jest.requireActual('@atlaskit/editor-common/analytics/fire-analytics-event'),
	fireAnalyticsEvent: jest.fn(),
}));

jest.mock('@atlaskit/react-ufo/get-interaction-id', () => ({
	...jest.requireActual('@atlaskit/react-ufo/get-interaction-id'),
	getInteractionId: jest.fn(() => ({ current: 'test-interaction-id' })),
}));

jest.mock('@atlaskit/react-ufo/add-ufo-custom-data', () => ({
	...jest.requireActual('@atlaskit/react-ufo/add-ufo-custom-data'),
	addUFOCustomData: jest.fn(),
}));

import React from 'react';

import { act, screen, cleanup, waitFor } from '@testing-library/react';
import { createIntl } from 'react-intl';

import { FabricChannel } from '@atlaskit/analytics-listeners/types';
import { fireAnalyticsEvent } from '@atlaskit/editor-common/analytics/fire-analytics-event';
import type { FireAnalyticsEvent } from '@atlaskit/editor-common/analytics/types/events';
import { tintDirtyTransaction } from '@atlaskit/editor-common/collab';
import type { EventDispatcher } from '@atlaskit/editor-common/event-dispatcher';
import * as isSSRModule from '@atlaskit/editor-common/is-ssr';
import { measureRender } from '@atlaskit/editor-common/performance/measure-render';
import * as ProcessRawValueModule from '@atlaskit/editor-common/process-raw-value';
import {
	processRawValue,
	processRawValueWithoutValidation,
} from '@atlaskit/editor-common/process-raw-value';
import ProviderFactory from '@atlaskit/editor-common/provider-factory/provider-factory';
import type {
	PublicPluginAPI,
	NextEditorPlugin,
} from '@atlaskit/editor-common/types/next-editor-plugin';
import { SEVERITY } from '@atlaskit/editor-common/utils';
import { toJSON } from '@atlaskit/editor-common/utils/nodes';
import type { EditorProps } from '@atlaskit/editor-core/editor';
import type { JSONDocNode } from '@atlaskit/editor-json-transformer/types';
// @ts-ignore - this is not a valid package entry point and cannot be resolved when using a modern Typescript 'moduleResolution' setting
import { replaceDocument } from '@atlaskit/editor-plugin-collab-edit/src/pm-plugins/utils';
import type { AnalyticsPlugin } from '@atlaskit/editor-plugins/analytics';
import { editorViewModePlugin } from '@atlaskit/editor-plugins/editor-viewmode';
import { EditorState } from '@atlaskit/editor-prosemirror/state';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';
import { EditorSSRRenderer } from '@atlaskit/editor-ssr-renderer/editor-ssr-renderer';
import * as editorSSRRendererModule from '@atlaskit/editor-ssr-renderer/editor-ssr-renderer';
import createAnalyticsEventMock from '@atlaskit/editor-test-helpers/create-analytics-event-mock';
import { createEditorFactory } from '@atlaskit/editor-test-helpers/create-editor';
import { blockquote, code_block, doc, p, mention } from '@atlaskit/editor-test-helpers/doc-builder';
import { renderWithIntl } from '@atlaskit/editor-test-helpers/rtl';
// Ignored via go/ees005
import defaultSchema from '@atlaskit/editor-test-helpers/schema';
import type { MentionProvider } from '@atlaskit/mention/types';
import { addUFOCustomData } from '@atlaskit/react-ufo/add-ufo-custom-data';
import { abortAll, getActiveInteraction } from '@atlaskit/react-ufo/interaction-metrics';
import { mentionResourceProvider } from '@atlaskit/util-data-test/mention-story-data';
import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';

import type { EditorConfig } from '../../../types/editor-config';
import { getEditorDomSize } from '../../../utils/getEditorDomSize';
import {
	PROSEMIRROR_RENDERED_DEGRADED_SEVERITY_THRESHOLD,
	PROSEMIRROR_RENDERED_NORMAL_SEVERITY_THRESHOLD,
} from '../../consts';
import { createUniversalPreset } from '../../create-universal-preset';
import ReactEditorView from '../../ReactEditorView';
import * as applyInitialFocusModule from '../../ReactEditorView/applyInitialFocus';
import * as handleEditorFocusModule from '../../ReactEditorView/handleEditorFocus';
import { markProgrammaticScroll } from '../../ReactEditorView/programmaticScroll';
import * as useDispatchTransactionModule from '../../ReactEditorView/useDispatchTransaction';

const initializeCollab = (view: EditorView) =>
	view.dispatch(view.state.tr.setMeta('collabInitialised', true));

export const editorAnalyticsChannel: FabricChannel.editor = FabricChannel.editor;

const portalProviderAPI: any = {
	render() {},
	remove() {},
};
const nodeViewPortalProviderAPI: any = {
	render() {},
	remove() {},
};

const getPromiseResolver = () => {
	let resolver = (_: unknown) => {};
	const requestPromise = new Promise((r) => {
		resolver = r;
	});
	return {
		resolver: () => resolver(true),
		requestPromise,
	};
};

const requiredProps = (props: EditorProps = {}) => ({
	providerFactory: ProviderFactory.create({}),
	portalProviderAPI,
	nodeViewPortalProviderAPI,
	onEditorCreated: () => {},
	onEditorDestroyed: () => {},
	editorProps: props,
	intl: createIntl({ locale: 'en' }),
	preset: createUniversalPreset({ props }),
	editorAPI: {},
});

const analyticsProps = () => ({
	allowAnalyticsGASV3: true,
	createAnalyticsEvent: createAnalyticsEventMock() as any,
});

type Props = {
	config: EditorConfig;
	view: EditorView;
};

jest.mock('@atlaskit/react-ufo/interaction-metrics', () => ({
	abortAll: jest.fn(),
	getActiveInteraction: jest.fn(),
}));

describe('@atlaskit/editor-core', () => {
	let mockFire: ReturnType<FireAnalyticsEvent>;

	beforeEach(() => {
		mockFire = jest.fn();
		(fireAnalyticsEvent as jest.Mock).mockReturnValue(mockFire);
	});

	afterEach(jest.clearAllMocks);

	it('should trigger editor started analytics event', () => {
		renderWithIntl(<ReactEditorView {...requiredProps()} {...analyticsProps()} />);

		expect(mockFire).toHaveBeenCalledWith({
			payload: expect.objectContaining({
				action: 'started',
				actionSubject: 'editor',
			}),
		});
	});

	describe.each([['scroll'], ['wheel']])(
		'UFO abort firing for %s event on the Editor wrapper',
		(event) => {
			beforeEach(() => {
				(getActiveInteraction as jest.Mock).mockReset();
			});
			afterEach(() => {
				const querySelectorSpy = jest.spyOn(document, 'querySelector');
				querySelectorSpy.mockRestore();
			});

			it(`When no event before page unload - the event listeners are cleaned up on dismount`, () => {
				const mockElement = document.createElement('div');
				const querySelectorSpy = jest.spyOn(document, 'querySelector');
				querySelectorSpy.mockImplementation(() => mockElement);
				const mockElementSpy = jest.spyOn(mockElement, 'removeEventListener');

				const renderResult = renderWithIntl(
					// eslint-disable-next-line react/jsx-props-no-spreading
					<ReactEditorView {...{ ...requiredProps(), editorProps: { appearance: 'full-page' } }} />,
				);

				renderResult.unmount();

				expect(abortAll).not.toHaveBeenCalled();
				expect(mockElementSpy).toHaveBeenNthCalledWith(1, 'wheel', expect.any(Function));
				expect(mockElementSpy).toHaveBeenNthCalledWith(2, 'scroll', expect.any(Function));
			});
		},
	);

	describe('initial focus', () => {
		const editingArea = 'Page editing area, start typing to enter text.';

		const renderFullPage = (editorProps: EditorProps) =>
			// eslint-disable-next-line react/jsx-props-no-spreading
			renderWithIntl(<ReactEditorView {...requiredProps(editorProps)} />);

		it('leaves focus on the answer link when only the guard changes', () => {
			const props = requiredProps({ appearance: 'chromeless', shouldFocus: true });
			const renderEditor = () => (
				<>
					<a href="#answer">Answer</a>
					<ReactEditorView
						{...props}
						editorProps={{ ...props.editorProps, autoFocusGuard: () => true }}
					/>
				</>
			);
			const { rerender } = renderWithIntl(renderEditor());
			const link = screen.getByRole('link', { name: 'Answer' });
			link.focus();

			rerender(renderEditor());

			expect(link).toHaveFocus();
		});

		it('rechecks the guard when a disabled editor becomes editable', () => {
			const props = requiredProps({
				appearance: 'chromeless',
				shouldFocus: true,
			});
			const renderEditor = (disabled: boolean) => (
				<>
					<a href="#answer">Answer</a>
					<ReactEditorView
						{...props}
						editorProps={{ ...props.editorProps, disabled, autoFocusGuard: () => disabled }}
					/>
				</>
			);
			const { rerender } = renderWithIntl(renderEditor(true));
			const link = screen.getByRole('link', { name: 'Answer' });
			link.focus();
			rerender(renderEditor(false));
			expect(link).toHaveFocus();
		});

		it('should focus a document with content when the interaction plugin is absent', () => {
			const result = renderFullPage({
				appearance: 'full-page',
				shouldFocus: true,
				defaultValue: toJSON(doc(p('hello'))(defaultSchema)),
			});

			expect(result.getByLabelText(editingArea)).toHaveFocus();
		});

		it('should focus an empty document when the interaction plugin is absent', () => {
			const result = renderFullPage({
				appearance: 'full-page',
				shouldFocus: true,
			});

			expect(result.getByLabelText(editingArea)).toHaveFocus();
		});

		it('should not focus a document with content when the interaction plugin is present', () => {
			const result = renderFullPage({
				appearance: 'full-page',
				shouldFocus: true,
				__livePage: true,
				defaultValue: toJSON(doc(p('hello'))(defaultSchema)),
			});

			expect(result.getByLabelText(editingArea)).not.toHaveFocus();
		});

		it('should focus an empty document when the interaction plugin is present', () => {
			const result = renderFullPage({
				appearance: 'full-page',
				shouldFocus: true,
				__livePage: true,
			});

			expect(result.getByLabelText(editingArea)).toHaveFocus();
		});
	});

	describe('initialFocus', () => {
		afterEach(() => {
			[
				applyInitialFocusModule.applyInitialFocus,
				handleEditorFocusModule.handleEditorFocus,
			].forEach((fn) => {
				if (jest.isMockFunction(fn)) {
					fn.mockRestore();
				}
			});
		});

		// "First line" occupies 1-11; "Second line" content starts at 13.
		const defaultValue = toJSON(doc(p('First line'), p('Second line'))(defaultSchema));
		const IN_SECOND_LINE = 16;

		const renderWithView = (editorProps: EditorProps) => {
			let createdView: EditorView | undefined;
			const result = renderWithIntl(
				<ReactEditorView
					// eslint-disable-next-line react/jsx-props-no-spreading
					{...requiredProps(editorProps)}
					onEditorCreated={({ view }: { view: EditorView }) => {
						createdView = view;
					}}
				/>,
			);
			return { result, getView: () => createdView };
		};

		it('opens with the caret at the requested position and focuses the editor', () => {
			const { getView } = renderWithView({
				appearance: 'comment',
				defaultValue,
				initialFocus: { pos: IN_SECOND_LINE },
			});

			const view = getView();
			expect(view?.state.selection.head).toBe(IN_SECOND_LINE);
			expect(view?.hasFocus()).toBe(true);
		});

		it('keeps the caret at the requested position when shouldFocus is also set', () => {
			// The shouldFocus path maps a DOM selection outside the editor (the clicked read view) into the editor.
			const readView = document.createElement('p');
			readView.textContent = 'Read view text';
			document.body.appendChild(readView);
			const domSelection = window.getSelection();
			domSelection?.removeAllRanges();
			const range = document.createRange();
			range.setStart(readView.firstChild as Text, 4);
			domSelection?.addRange(range);

			const { getView } = renderWithView({
				appearance: 'comment',
				shouldFocus: true,
				defaultValue,
				initialFocus: { pos: IN_SECOND_LINE },
			});

			expect(getView()?.state.selection.head).toBe(IN_SECOND_LINE);
			readView.remove();
		});

		it.each([false, true])(
			'preserves focus after an initialFocus veto and later re-enable (mounted disabled: %s)',
			(mountedDisabled) => {
				const { getByRole } = renderWithIntl(<a href="#answer">Answer</a>);
				const link = getByRole('link', { name: 'Answer' });
				link.focus();

				let createdView: EditorView | undefined;
				const props = requiredProps({
					appearance: 'comment',
					defaultValue,
					initialFocus: { pos: IN_SECOND_LINE },
				});
				const onEditorCreated = ({ view }: { view: EditorView }) => {
					createdView = view;
				};
				const renderEditor = (disabled: boolean, allowAutoFocus = disabled) => (
					<ReactEditorView
						{...props}
						editorProps={{
							...props.editorProps,
							disabled,
							autoFocusGuard: () => allowAutoFocus,
						}}
						onEditorCreated={onEditorCreated}
					/>
				);
				const { rerender } = renderWithIntl(renderEditor(mountedDisabled));
				if (mountedDisabled) {
					rerender(renderEditor(false));
				}

				expect(createdView).toBeDefined();
				expect(link).toHaveFocus();
				expect(createdView?.state.selection.head).not.toBe(IN_SECOND_LINE);

				rerender(renderEditor(true, true));
				rerender(renderEditor(false, true));

				expect(link).toHaveFocus();
				expect(createdView?.state.selection.head).not.toBe(IN_SECOND_LINE);
			},
		);

		it('applies it when an editor mounted disabled is enabled', () => {
			let createdView: EditorView | undefined;
			const props = (disabled: boolean) => ({
				...requiredProps({
					appearance: 'comment',
					disabled,
					shouldFocus: true,
					defaultValue,
					initialFocus: { pos: IN_SECOND_LINE },
				}),
				onEditorCreated: ({ view }: { view: EditorView }) => {
					createdView = view;
				},
			});
			// eslint-disable-next-line react/jsx-props-no-spreading
			const { rerender } = renderWithIntl(<ReactEditorView {...props(true)} />);
			expect(createdView?.hasFocus()).toBe(false);

			// eslint-disable-next-line react/jsx-props-no-spreading
			rerender(<ReactEditorView {...props(false)} />);

			expect(createdView?.state.selection.head).toBe(IN_SECOND_LINE);
			expect(createdView?.hasFocus()).toBe(true);
		});

		it('aligns the line at mount when the editor mounts disabled, before it is enabled', () => {
			mockExpEnabled('platform_editor_view_to_edit_keep_position');
			const applyInitialFocus = jest.spyOn(applyInitialFocusModule, 'applyInitialFocus');
			const initialFocus = { pos: IN_SECOND_LINE, viewportTop: 120 };
			const { getView } = renderWithView({
				appearance: 'comment',
				disabled: true,
				defaultValue,
				initialFocus,
			});

			expect(applyInitialFocus).toHaveBeenCalledWith(getView(), initialFocus, {
				placeCaret: false,
				mountAlignment: expect.any(Object),
			});
			expect(getView()?.hasFocus()).toBe(false);
		});

		it('places the caret and focus exactly once when an editor aligned at mount is enabled', () => {
			mockExpEnabled('platform_editor_view_to_edit_keep_position');
			const applyInitialFocus = jest.spyOn(applyInitialFocusModule, 'applyInitialFocus');
			const initialFocus = { pos: IN_SECOND_LINE, viewportTop: 120 };
			let createdView: EditorView | undefined;
			const props = (disabled: boolean) => ({
				...requiredProps({ appearance: 'comment', disabled, defaultValue, initialFocus }),
				onEditorCreated: ({ view }: { view: EditorView }) => {
					createdView = view;
				},
			});
			// eslint-disable-next-line react/jsx-props-no-spreading
			const { rerender } = renderWithIntl(<ReactEditorView {...props(true)} />);

			// eslint-disable-next-line react/jsx-props-no-spreading
			rerender(<ReactEditorView {...props(false)} />);

			// @ts-expect-error TS2488: current noUncheckedIndexedAccess diagnostic.
			const [[, , atMount], [, , onEnable]] = applyInitialFocus.mock.calls;
			expect(applyInitialFocus.mock.calls).toEqual([
				[createdView, initialFocus, { placeCaret: false, mountAlignment: expect.any(Object) }],
				[createdView, initialFocus, { mountAlignment: expect.any(Object) }],
			]);
			expect(onEnable?.mountAlignment).toBe(atMount?.mountAlignment);
			expect(createdView?.state.selection.head).toBe(IN_SECOND_LINE);
			expect(createdView?.hasFocus()).toBe(true);

			// eslint-disable-next-line react/jsx-props-no-spreading
			rerender(<ReactEditorView {...props(false)} />);

			expect(applyInitialFocus).toHaveBeenCalledTimes(2);
		});

		it('does not align again when the view is recreated while disabled', () => {
			mockExpEnabled('platform_editor_view_to_edit_keep_position');
			const applyInitialFocus = jest.spyOn(applyInitialFocusModule, 'applyInitialFocus');
			const props = (assistiveLabel: string) =>
				requiredProps({
					appearance: 'comment',
					assistiveLabel,
					disabled: true,
					defaultValue,
					initialFocus: { pos: IN_SECOND_LINE, viewportTop: 120 },
				});
			// eslint-disable-next-line react/jsx-props-no-spreading
			const { rerender } = renderWithIntl(<ReactEditorView {...props('Description')} />);

			// eslint-disable-next-line react/jsx-props-no-spreading
			rerender(<ReactEditorView {...props('Edit description')} />);

			expect(applyInitialFocus).toHaveBeenCalledTimes(1);
		});

		it('focuses as without it when an editor mounted disabled is enabled and the text at the position differs', () => {
			mockExpEnabled('platform_editor_view_to_edit_keep_position');
			const handleEditorFocus = jest.spyOn(handleEditorFocusModule, 'handleEditorFocus');
			const props = (disabled: boolean) =>
				requiredProps({
					appearance: 'comment',
					disabled,
					shouldFocus: true,
					defaultValue,
					initialFocus: { pos: IN_SECOND_LINE, expectedText: 'Not this text' },
				});
			// eslint-disable-next-line react/jsx-props-no-spreading
			const { rerender } = renderWithIntl(<ReactEditorView {...props(true)} />);
			handleEditorFocus.mockClear();

			// eslint-disable-next-line react/jsx-props-no-spreading
			rerender(<ReactEditorView {...props(false)} />);

			expect(handleEditorFocus).toHaveBeenCalled();
		});

		it('does not touch a disabled editor at mount without platform_editor_view_to_edit_keep_position', () => {
			mockExpDisabled('platform_editor_view_to_edit_keep_position');
			const applyInitialFocus = jest.spyOn(applyInitialFocusModule, 'applyInitialFocus');
			renderWithView({
				appearance: 'comment',
				disabled: true,
				defaultValue,
				initialFocus: { pos: IN_SECOND_LINE, viewportTop: 120 },
			});

			expect(applyInitialFocus).not.toHaveBeenCalled();
		});

		it('does not align a disabled editor at mount without a viewport top', () => {
			mockExpEnabled('platform_editor_view_to_edit_keep_position');
			const applyInitialFocus = jest.spyOn(applyInitialFocusModule, 'applyInitialFocus');
			renderWithView({
				appearance: 'comment',
				disabled: true,
				defaultValue,
				initialFocus: { pos: IN_SECOND_LINE },
			});

			expect(applyInitialFocus).not.toHaveBeenCalled();
		});

		it('applies it only once when the view is recreated', () => {
			const views: EditorView[] = [];
			// A new assistive label recreates the ProseMirror element, so the view is destroyed and created again.
			const props = (assistiveLabel: string) => ({
				...requiredProps({
					appearance: 'comment',
					assistiveLabel,
					defaultValue,
					initialFocus: { pos: IN_SECOND_LINE },
				}),
				onEditorCreated: ({ view }: { view: EditorView }) => {
					views.push(view);
				},
			});
			// eslint-disable-next-line react/jsx-props-no-spreading
			const { rerender } = renderWithIntl(<ReactEditorView {...props('Description')} />);

			// eslint-disable-next-line react/jsx-props-no-spreading
			rerender(<ReactEditorView {...props('Edit description')} />);

			expect(views).toHaveLength(2);
			// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
			expect(views[1].state.selection.head).not.toBe(IN_SECOND_LINE);
		});

		describe('when the document arrives after mount (collab)', () => {
			const SECOND_LINE_TEXT = 'ond line';
			/** `defaultValue` with node ids, as a collab document has: `initialFocus` waits for the document by them. */
			const valueWithIds: JSONDocNode = {
				version: 1,
				type: 'doc',
				content: [
					{
						type: 'paragraph',
						attrs: { localId: 'first' },
						content: [{ type: 'text', text: 'First line' }],
					},
					{
						type: 'paragraph',
						attrs: { localId: 'second' },
						content: [{ type: 'text', text: 'Second line' }],
					},
				],
			};
			const IN_SECOND_NODE = { localId: 'second', expectedText: SECOND_LINE_TEXT };
			/** Same preset and providers on every render, as a product memoizes them; only `initialFocus` changes. */
			const withLateInitialFocus = (
				editorProps: EditorProps,
				onViewCreated: (view: EditorView) => void,
			) => {
				const base = {
					...requiredProps(editorProps),
					onEditorCreated: ({ view }: { view: EditorView }) => onViewCreated(view),
				};
				return (initialFocus?: EditorProps['initialFocus']) => ({
					...base,
					editorProps: { ...editorProps, initialFocus },
				});
			};
			const loadDocument = (view: EditorView | undefined, loaded = defaultValue) => {
				if (!view) {
					throw new Error('no view');
				}
				const loadedDoc = view.state.schema.nodeFromJSON(loaded);
				act(() => {
					view.dispatch(
						view.state.tr.replaceWith(0, view.state.doc.content.size, loadedDoc.content),
					);
				});
			};

			it('applies it once the document is loaded', () => {
				mockExpEnabled('platform_editor_view_to_edit_keep_position');
				const onResult = jest.fn();
				const { getView } = renderWithView({
					appearance: 'comment',
					initialFocus: { ...IN_SECOND_NODE, onResult },
				});
				expect(onResult).not.toHaveBeenCalled();

				loadDocument(getView(), valueWithIds);

				expect(getView()?.state.selection.head).toBe(IN_SECOND_LINE);
				expect(getView()?.hasFocus()).toBe(true);
				expect(onResult.mock.calls).toEqual([['applied']]);
			});

			it('tries only the first loaded document', () => {
				mockExpEnabled('platform_editor_view_to_edit_keep_position');
				const onResult = jest.fn();
				const { getView } = renderWithView({
					appearance: 'comment',
					initialFocus: { ...IN_SECOND_NODE, onResult },
				});

				loadDocument(getView(), toJSON(doc(p('Other text'), p('Something else'))(defaultSchema)));
				loadDocument(getView(), valueWithIds);

				expect(getView()?.state.selection.head).not.toBe(IN_SECOND_LINE);
				expect(onResult.mock.calls).toEqual([['nodeNotFound']]);
			});

			it('applies a position at mount, against the empty document, as without the experiment (only node ids wait)', () => {
				mockExpEnabled('platform_editor_view_to_edit_keep_position');
				const onResult = jest.fn();
				const { getView } = renderWithView({
					appearance: 'comment',
					initialFocus: { pos: IN_SECOND_LINE, expectedText: SECOND_LINE_TEXT, onResult },
				});
				expect(onResult.mock.calls).toEqual([['textMismatch']]);

				loadDocument(getView());

				expect(getView()?.state.selection.head).not.toBe(IN_SECOND_LINE);
				expect(onResult).toHaveBeenCalledTimes(1);
			});

			it('aligns the line when the document loads into an editor mounted disabled, and places the caret on enable', () => {
				mockExpEnabled('platform_editor_view_to_edit_keep_position');
				const applyInitialFocus = jest.spyOn(applyInitialFocusModule, 'applyInitialFocus');
				const initialFocus = { ...IN_SECOND_NODE, viewportTop: 120 };
				let createdView: EditorView | undefined;
				const props = (disabled: boolean) => ({
					...requiredProps({ appearance: 'comment', disabled, initialFocus }),
					onEditorCreated: ({ view }: { view: EditorView }) => {
						createdView = view;
					},
				});
				// eslint-disable-next-line react/jsx-props-no-spreading
				const { rerender } = renderWithIntl(<ReactEditorView {...props(true)} />);
				expect(applyInitialFocus).not.toHaveBeenCalled();

				loadDocument(createdView, valueWithIds);
				// eslint-disable-next-line react/jsx-props-no-spreading
				rerender(<ReactEditorView {...props(false)} />);

				expect(applyInitialFocus.mock.calls).toEqual([
					[createdView, initialFocus, { placeCaret: false, mountAlignment: expect.any(Object) }],
					[createdView, initialFocus, { mountAlignment: expect.any(Object) }],
				]);
				expect(createdView?.state.selection.head).toBe(IN_SECOND_LINE);
				expect(createdView?.hasFocus()).toBe(true);
			});

			it('waits for the document when an editor mounted disabled is enabled before it loads', () => {
				mockExpEnabled('platform_editor_view_to_edit_keep_position');
				const onResult = jest.fn();
				let createdView: EditorView | undefined;
				const props = (disabled: boolean) => ({
					...requiredProps({
						appearance: 'comment',
						disabled,
						initialFocus: { ...IN_SECOND_NODE, onResult },
					}),
					onEditorCreated: ({ view }: { view: EditorView }) => {
						createdView = view;
					},
				});
				// eslint-disable-next-line react/jsx-props-no-spreading
				const { rerender } = renderWithIntl(<ReactEditorView {...props(true)} />);
				// eslint-disable-next-line react/jsx-props-no-spreading
				rerender(<ReactEditorView {...props(false)} />);
				expect(onResult).not.toHaveBeenCalled();

				loadDocument(createdView, valueWithIds);

				expect(createdView?.state.selection.head).toBe(IN_SECOND_LINE);
				expect(onResult.mock.calls).toEqual([['applied']]);
			});

			it('applies initialFocus passed after the document has loaded', () => {
				mockExpEnabled('platform_editor_view_to_edit_keep_position');
				const onResult = jest.fn();
				let createdView: EditorView | undefined;
				const props = withLateInitialFocus({ appearance: 'comment' }, (view) => {
					createdView = view;
				});
				// eslint-disable-next-line react/jsx-props-no-spreading
				const { rerender } = renderWithIntl(<ReactEditorView {...props()} />);
				loadDocument(createdView);
				expect(createdView?.state.selection.head).not.toBe(IN_SECOND_LINE);

				rerender(
					<ReactEditorView
						// eslint-disable-next-line react/jsx-props-no-spreading
						{...props({ pos: IN_SECOND_LINE, expectedText: SECOND_LINE_TEXT, onResult })}
					/>,
				);

				expect(createdView?.state.selection.head).toBe(IN_SECOND_LINE);
				expect(createdView?.hasFocus()).toBe(true);
				expect(onResult.mock.calls).toEqual([['applied']]);
			});

			it.each<[string, (view: EditorView) => void]>([
				['scrolled', () => document.dispatchEvent(new Event('wheel'))],
				[
					'pressed a key',
					() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' })),
				],
				['typed', (view) => view.dom.dispatchEvent(new Event('beforeinput', { bubbles: true }))],
			])('ignores initialFocus passed after the user has %s', (_, interact) => {
				mockExpEnabled('platform_editor_view_to_edit_keep_position');
				const onResult = jest.fn();
				let createdView: EditorView | undefined;
				const props = withLateInitialFocus({ appearance: 'comment', defaultValue }, (view) => {
					createdView = view;
				});
				// eslint-disable-next-line react/jsx-props-no-spreading
				const { rerender } = renderWithIntl(<ReactEditorView {...props()} />);
				if (!createdView) {
					throw new Error('no view');
				}
				const headBefore = createdView.state.selection.head;
				interact(createdView);

				rerender(
					<ReactEditorView
						// eslint-disable-next-line react/jsx-props-no-spreading
						{...props({ pos: IN_SECOND_LINE, expectedText: SECOND_LINE_TEXT, onResult })}
					/>,
				);

				expect(createdView.state.selection.head).toBe(headBefore);
				expect(onResult).not.toHaveBeenCalled();
			});

			it('applies initialFocus passed after mount once the document loads', () => {
				mockExpEnabled('platform_editor_view_to_edit_keep_position');
				const onResult = jest.fn();
				let createdView: EditorView | undefined;
				const props = withLateInitialFocus({ appearance: 'comment' }, (view) => {
					createdView = view;
				});
				// eslint-disable-next-line react/jsx-props-no-spreading
				const { rerender } = renderWithIntl(<ReactEditorView {...props()} />);
				rerender(
					<ReactEditorView
						// eslint-disable-next-line react/jsx-props-no-spreading
						{...props({ ...IN_SECOND_NODE, onResult })}
					/>,
				);
				expect(onResult).not.toHaveBeenCalled();

				loadDocument(createdView, valueWithIds);

				expect(createdView?.state.selection.head).toBe(IN_SECOND_LINE);
				expect(onResult.mock.calls).toEqual([['applied']]);
			});

			it('gives plugins the document update before the selection it places', () => {
				mockExpEnabled('platform_editor_view_to_edit_keep_position');
				const stateUpdates = jest.fn();
				let createdView: EditorView | undefined;
				renderWithIntl(
					<ReactEditorView
						// eslint-disable-next-line react/jsx-props-no-spreading
						{...requiredProps({
							appearance: 'comment',
							initialFocus: IN_SECOND_NODE,
						})}
						onEditorCreated={({ view, config }: Props) => {
							createdView = view;
							config.onEditorViewStateUpdatedCallbacks.push({
								pluginName: 'mock',
								callback: stateUpdates,
							});
						}}
					/>,
				);

				loadDocument(createdView, valueWithIds);

				// The document load first, then the caret placement and the dispatches that hold it.
				const updates = stateUpdates.mock.calls.map(([update]) => ({
					docChanged: update.originalTransaction.docChanged,
					caretPlaced: update.newEditorState.selection.head === IN_SECOND_LINE,
				}));
				expect(updates[0]).toEqual({ docChanged: true, caretPlaced: false });
				expect(updates.length).toBeGreaterThan(1);
				expect(updates.slice(1)).toEqual(
					updates.slice(1).map(() => ({ docChanged: false, caretPlaced: true })),
				);
			});

			it('ignores initialFocus passed after mount without platform_editor_view_to_edit_keep_position', () => {
				mockExpDisabled('platform_editor_view_to_edit_keep_position');
				const onResult = jest.fn();
				let createdView: EditorView | undefined;
				const props = withLateInitialFocus({ appearance: 'comment', defaultValue }, (view) => {
					createdView = view;
				});
				// eslint-disable-next-line react/jsx-props-no-spreading
				const { rerender } = renderWithIntl(<ReactEditorView {...props()} />);
				const headBefore = createdView?.state.selection.head;

				rerender(
					<ReactEditorView
						// eslint-disable-next-line react/jsx-props-no-spreading
						{...props({ pos: IN_SECOND_LINE, expectedText: SECOND_LINE_TEXT, onResult })}
					/>,
				);

				expect(createdView?.state.selection.head).toBe(headBefore);
				expect(onResult).not.toHaveBeenCalled();
			});

			it('applies it at mount, against the empty document, without platform_editor_view_to_edit_keep_position', () => {
				mockExpDisabled('platform_editor_view_to_edit_keep_position');
				const onResult = jest.fn();
				const { getView } = renderWithView({
					appearance: 'comment',
					initialFocus: { pos: IN_SECOND_LINE, expectedText: SECOND_LINE_TEXT, onResult },
				});
				expect(onResult.mock.calls).toEqual([['textMismatch']]);

				loadDocument(getView());

				expect(getView()?.state.selection.head).not.toBe(IN_SECOND_LINE);
				expect(onResult).toHaveBeenCalledTimes(1);
			});
		});

		it('keeps the existing initial selection without it', () => {
			const { getView } = renderWithView({ appearance: 'comment', defaultValue });

			// Comment editors start with the caret at the end of the document.
			const view = getView();
			expect(view?.state.selection.head).toBe(
				view?.state.doc.content.size ? view.state.doc.content.size - 1 : -1,
			);
		});
	});

	describe('initial selection', () => {
		const defaultValue = {
			type: 'doc',
			version: 1,
			content: [
				{ type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Heading' }] },
				{ type: 'paragraph', content: [{ type: 'text', text: 'Last paragraph' }] },
			],
		};

		it('preserves the Max width end selection', () => {
			const onEditorCreated = jest.fn(({ view }: { view: EditorView }) => view.state);
			renderWithIntl(
				<ReactEditorView
					{...requiredProps({ appearance: 'max', defaultValue })}
					onEditorCreated={onEditorCreated}
				/>,
			);

			// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
			const state = onEditorCreated.mock.results[0].value as EditorState;
			expect(state.selection.$from.parent.type.name).toBe('paragraph');
			expect(state.selection.from).toBe(state.doc.content.size - 1);
		});
	});

	describe('scrolling', () => {
		afterEach(() => {
			const querySelectorSpy = jest.spyOn(document, 'querySelector');
			querySelectorSpy.mockRestore();
		});

		it('When the editor has not already been scrolled, ReactEditorView does not attempt to scroll on load', async () => {
			const mockElement = {
				scrollTop: 0,
				scrollTo: jest.fn(),
				addEventListener: () => {},
				removeEventListener: () => {},
			};
			const querySelectorSpy = jest.spyOn(document, 'querySelector');
			// @ts-expect-error	mock implementation
			querySelectorSpy.mockImplementation(() => mockElement);

			renderWithIntl(
				// eslint-disable-next-line react/jsx-props-no-spreading
				<ReactEditorView {...{ ...requiredProps(), editorProps: { appearance: 'full-page' } }} />,
			);

			expect(mockElement.scrollTo).not.toHaveBeenCalled();
		});

		describe('disable scroll restoration', () => {
			const renderWithScrolledContainer = () => {
				const mockElement = {
					get scrollTop() {
						return 9001;
					},
					scrollTo: jest.fn(),
					addEventListener: () => {},
					removeEventListener: () => {},
				};
				const scrollTopSpy = jest.spyOn(mockElement, 'scrollTop', 'get');
				const querySelectorSpy = jest.spyOn(document, 'querySelector');
				// @ts-expect-error	mock implementation
				querySelectorSpy.mockImplementation(() => mockElement);

				renderWithIntl(
					// eslint-disable-next-line react/jsx-props-no-spreading
					<ReactEditorView {...{ ...requiredProps(), editorProps: { appearance: 'full-page' } }} />,
				);

				return { mockElement, scrollTopSpy };
			};

			it('does not read scrollTop or restore the scroll position', () => {
				const { mockElement, scrollTopSpy } = renderWithScrolledContainer();

				expect(scrollTopSpy).not.toHaveBeenCalled();
				expect(mockElement.scrollTo).not.toHaveBeenCalled();
			});
		});
	});

	describe.each([['scroll'], ['wheel']])('UFO abort firing for programmatic %s events', (event) => {
		beforeEach(() => {
			(getActiveInteraction as jest.Mock).mockReset();
		});
		afterEach(() => {
			const querySelectorSpy = jest.spyOn(document, 'querySelector');
			querySelectorSpy.mockRestore();
		});

		// jsdom does not allow `isTrusted` to be redefined on a dispatched event, so the listeners
		// are captured and invoked directly.
		const renderAndCaptureListeners = () => {
			const listeners: Record<string, (event: Event) => void> = {};
			const mockElement = {
				scrollTop: 0,
				scrollTo: jest.fn(),
				addEventListener: (type: string, handler: (event: Event) => void) => {
					listeners[type] = handler;
				},
				removeEventListener: () => {},
			};
			const querySelectorSpy = jest.spyOn(document, 'querySelector');
			// @ts-expect-error	mock implementation
			querySelectorSpy.mockImplementation(() => mockElement);
			(getActiveInteraction as jest.Mock).mockReturnValue({ ufoName: 'edit-page' });

			renderWithIntl(
				// eslint-disable-next-line react/jsx-props-no-spreading
				<ReactEditorView {...{ ...requiredProps(), editorProps: { appearance: 'full-page' } }} />,
			);

			return listeners;
		};

		it('does not abort when the event was not triggered by the user', () => {
			const listeners = renderAndCaptureListeners();
			// @ts-expect-error TS2722: current noUncheckedIndexedAccess diagnostic.
			listeners[event]({ isTrusted: false } as Event);

			expect(abortAll).not.toHaveBeenCalled();
		});

		it('still aborts when the event was triggered by the user', () => {
			const listeners = renderAndCaptureListeners();
			// @ts-expect-error TS2722: current noUncheckedIndexedAccess diagnostic.
			listeners[event]({ isTrusted: true } as Event);

			expect(abortAll).toHaveBeenCalledWith('new_interaction', `${event}-on-editor-element`);
		});
	});

	describe('UFO abort for a scroll the editor made itself', () => {
		beforeEach(() => {
			(getActiveInteraction as jest.Mock).mockReset();
		});
		afterEach(() => {
			jest.spyOn(document, 'querySelector').mockRestore();
		});

		const renderAndCaptureScrollListener = () => {
			let scrollListener: (event: Event) => void = () => {};
			const mockElement = {
				scrollTop: 0,
				scrollTo: jest.fn(),
				addEventListener: (type: string, handler: (event: Event) => void) => {
					if (type === 'scroll') {
						scrollListener = handler;
					}
				},
				removeEventListener: () => {},
			};
			// @ts-expect-error	mock implementation
			jest.spyOn(document, 'querySelector').mockImplementation(() => mockElement);
			(getActiveInteraction as jest.Mock).mockReturnValue({ ufoName: 'edit-page' });

			renderWithIntl(
				// eslint-disable-next-line react/jsx-props-no-spreading
				<ReactEditorView {...{ ...requiredProps(), editorProps: { appearance: 'full-page' } }} />,
			);

			return (event: Event) => scrollListener(event);
		};

		it("does not abort on the trusted scroll event the editor's own scroll write fires, and still aborts on the user's scroll after it", () => {
			const scroll = renderAndCaptureScrollListener();

			markProgrammaticScroll();
			scroll({ isTrusted: true } as Event);

			expect(abortAll).not.toHaveBeenCalled();

			// The next frame ends the editor's scroll write.
			(requestAnimationFrame as any).step();
			scroll({ isTrusted: true } as Event);

			expect(abortAll).toHaveBeenCalledWith('new_interaction', 'scroll-on-editor-element');
		});
	});

	describe('sanitize private content', () => {
		const document = doc(p('hello', mention({ id: '1', text: '@cheese' })(), '{endPos}'))(
			defaultSchema,
		);

		const mentionProvider: Promise<MentionProvider> = Promise.resolve(mentionResourceProvider);

		it('mentions should be sanitized when sanitizePrivateContent true', async () => {
			const editorProps = {
				defaultValue: toJSON(document),
				mentionProvider,
				sanitizePrivateContent: true,
			};
			const preset = createUniversalPreset({ props: editorProps });

			renderWithIntl(
				<ReactEditorView
					{...requiredProps()}
					preset={preset}
					editorProps={editorProps}
					providerFactory={ProviderFactory.create({ mentionProvider })}
				/>,
			);

			// Expect document changed with mention text attr empty
			const apiPromise = new Promise((resolve) =>
				preset.apiResolver.on((api: PublicPluginAPI<[AnalyticsPlugin]>) => resolve(api)),
			);
			const editorAPI = (await apiPromise) as PublicPluginAPI<[AnalyticsPlugin]>;
			const { resolver, requestPromise } = getPromiseResolver();

			editorAPI?.core.actions.requestDocument((document) => {
				expect(document).toEqual({
					type: 'doc',
					version: 1,
					content: [
						{
							type: 'paragraph',
							content: [
								{
									type: 'text',
									text: 'hello',
								},
								{
									type: 'mention',
									attrs: {
										id: '1',
										text: '',
										accessLevel: '',
									},
								},
							],
						},
					],
				});
				resolver();
			});
			(requestAnimationFrame as any).step();
			await requestPromise;
		});

		it('mentions should not be sanitized when sanitizePrivateContent false', async () => {
			const editorProps = {
				defaultValue: toJSON(document),
				sanitizePrivateContent: false,
				mentionProvider,
			};

			const preset = createUniversalPreset({ props: editorProps });

			renderWithIntl(
				<ReactEditorView
					{...requiredProps()}
					editorProps={editorProps}
					preset={preset}
					providerFactory={ProviderFactory.create({ mentionProvider })}
				/>,
			);

			const apiPromise = new Promise((resolve) =>
				preset.apiResolver.on((api: PublicPluginAPI<[AnalyticsPlugin]>) => resolve(api)),
			);
			const editorAPI = (await apiPromise) as PublicPluginAPI<[AnalyticsPlugin]>;
			const { resolver, requestPromise } = getPromiseResolver();

			// Expect document unchanged
			editorAPI?.core.actions.requestDocument((document) => {
				expect(document).toEqual({
					type: 'doc',
					version: 1,
					content: [
						{
							type: 'paragraph',
							content: [
								{
									type: 'text',
									text: 'hello',
								},
								{
									type: 'mention',
									attrs: {
										id: '1',
										text: '@cheese',
										accessLevel: '',
									},
								},
							],
						},
					],
				});
				resolver();
			});
			(requestAnimationFrame as any).step();
			await requestPromise;
		});

		it('mentions should not be sanitized when no collabEdit options', async () => {
			const editorProps = {
				defaultValue: toJSON(document),
				mentionProvider,
			};
			const preset = createUniversalPreset({ props: editorProps });

			renderWithIntl(
				<ReactEditorView
					{...requiredProps()}
					editorProps={editorProps}
					preset={preset}
					providerFactory={ProviderFactory.create({ mentionProvider })}
				/>,
			);

			const apiPromise = new Promise((resolve) =>
				preset.apiResolver.on((api: PublicPluginAPI<[AnalyticsPlugin]>) => resolve(api)),
			);
			const editorAPI = (await apiPromise) as PublicPluginAPI<[AnalyticsPlugin]>;
			const { resolver, requestPromise } = getPromiseResolver();

			// Expect document unchanged
			editorAPI?.core.actions.requestDocument((document) => {
				expect(document).toEqual({
					type: 'doc',
					version: 1,
					content: [
						{
							type: 'paragraph',
							content: [
								{
									type: 'text',
									text: 'hello',
								},
								{
									type: 'mention',
									attrs: {
										id: '1',
										text: '@cheese',
										accessLevel: '',
									},
								},
							],
						},
					],
				});
				resolver();
			});
			(requestAnimationFrame as any).step();
			await requestPromise;
		});
	});

	describe('onEditorViewStateUpdated', () => {
		describe('when EditorView dispatch is called', () => {
			it('should call onEditorViewStateUpdated from editor configuration', () => {
				const document = doc(p('hello{endPos}'))(defaultSchema);
				const mock = jest.fn();
				const onEditorCreated = ({ view, config }: Props) => {
					config.onEditorViewStateUpdatedCallbacks.push({
						pluginName: 'mock',
						callback: mock,
					});

					const { tr } = view!.state;
					tr.setMeta('lol', 'lol');
					view!.dispatch(tr);
				};
				renderWithIntl(
					<ReactEditorView
						{...requiredProps()}
						onEditorCreated={onEditorCreated}
						editorProps={{ defaultValue: toJSON(document) }}
					/>,
				);

				expect(mock).toHaveBeenCalled();
			});
		});
	});

	describe('Remote onChange', () => {
		const document = doc(p('hello{endPos}'))(defaultSchema);
		let onChange = jest.fn();

		beforeEach(() => {
			onChange = jest.fn();
		});

		describe('when transaction is local', () => {
			it('should be called with source local', () => {
				const onEditorCreated = ({ view }: Props) => {
					const { tr } = view!.state;
					tr.insertText('a', 2);
					view!.dispatch(tr);
				};
				renderWithIntl(
					<ReactEditorView
						{...requiredProps()}
						onEditorCreated={onEditorCreated}
						editorProps={{ defaultValue: toJSON(document), onChange }}
					/>,
				);

				expect(onChange).toHaveBeenCalledTimes(1);
				expect(onChange).toHaveBeenCalledWith(expect.anything(), {
					source: 'local',
					isDirtyChange: false,
				});
			});
		});
		describe('when transaction is remote', () => {
			it('should be called with source remote', () => {
				const onEditorCreated = ({ view }: Props) => {
					const { tr } = view!.state;
					tr.setMeta('isRemote', 'true');
					tr.insertText('a', 2);
					view!.dispatch(tr);
				};

				renderWithIntl(
					<ReactEditorView
						{...requiredProps()}
						onEditorCreated={onEditorCreated}
						editorProps={{ defaultValue: toJSON(document), onChange }}
					/>,
				);

				expect(onChange).toHaveBeenCalledTimes(1);
				expect(onChange).toHaveBeenCalledWith(expect.anything(), {
					source: 'remote',
					isDirtyChange: false,
				});
			});
		});

		describe('should add metadata for tinted transactions', () => {
			it('should be called with source remote', () => {
				const onEditorCreated = ({ view }: Props) => {
					const { tr } = view!.state;
					tr.insertText('a', 2);
					tintDirtyTransaction(tr);
					view!.dispatch(tr);
				};

				renderWithIntl(
					<ReactEditorView
						{...requiredProps()}
						onEditorCreated={onEditorCreated}
						editorProps={{ defaultValue: toJSON(document), onChange }}
					/>,
				);

				expect(onChange).toHaveBeenCalledTimes(1);
				expect(onChange).toHaveBeenCalledWith(expect.anything(), {
					source: 'local',
					isDirtyChange: true,
				});
			});
		});

		describe('when transaction does not change the document', () => {
			it('should not be called', () => {
				const onEditorCreated = ({ view }: Props) => {
					const { tr } = view!.state;
					tr.setMeta('isRemote', 'true');
					view!.dispatch(tr);
				};

				const editorProps = { defaultValue: toJSON(document), onChange };
				renderWithIntl(
					<ReactEditorView
						{...requiredProps()}
						onEditorCreated={onEditorCreated}
						preset={createUniversalPreset({ props: editorProps })}
						editorProps={editorProps}
					/>,
				);

				expect(onChange).not.toHaveBeenCalled();
			});
		});
	});

	describe('proseMirrorRenderedSeverity', () => {
		it.each`
			condition                                                                         | threshold                                               | severity
			${'when duration <= NORMAL_SEVERITY_THRESHOLD'}                                   | ${PROSEMIRROR_RENDERED_NORMAL_SEVERITY_THRESHOLD}       | ${SEVERITY.NORMAL}
			${'when duration > NORMAL_SEVERITY_THRESHOLD and <= DEGRADED_SEVERITY_THRESHOLD'} | ${PROSEMIRROR_RENDERED_NORMAL_SEVERITY_THRESHOLD + 1}   | ${SEVERITY.DEGRADED}
			${'when duration > DEGRADED_SEVERITY_THRESHOLD'}                                  | ${PROSEMIRROR_RENDERED_DEGRADED_SEVERITY_THRESHOLD + 1} | ${SEVERITY.BLOCKING}
		`('should set $severity to severity when $condition', ({ _condition, threshold, severity }) => {
			(measureRender as any).mockImplementationOnce((_name: any, callback: any) => {
				callback && requestAnimationFrame(() => callback({ duration: threshold, startTime: 1 }));
			});

			const editorProps = {};

			renderWithIntl(
				<ReactEditorView
					{...requiredProps()}
					{...analyticsProps()}
					preset={createUniversalPreset({ props: editorProps })}
					editorProps={editorProps}
				/>,
			);

			(requestAnimationFrame as any).step();

			expect(mockFire).toHaveBeenLastCalledWith({
				payload: expect.objectContaining({
					attributes: expect.objectContaining({
						severity,
					}),
				}),
			});
		});
	});

	describe('proseMirrorRendered analytics event', () => {
		it('sends attributes', async () => {
			(getActiveInteraction as jest.Mock).mockReturnValueOnce({
				type: 'page_load',
				routeName: 'edit-page',
			});

			const document = doc(p('hello'))(defaultSchema);
			const editorProps = {
				defaultValue: toJSON(document),
			};

			renderWithIntl(
				<ReactEditorView
					{...requiredProps()}
					{...analyticsProps()}
					preset={createUniversalPreset({ props: editorProps })}
					editorProps={editorProps}
				/>,
			);

			await waitFor(() => {
				expect(mockFire).toHaveBeenCalledWith({
					payload: expect.objectContaining({
						attributes: expect.objectContaining({
							duration: mockStopMeasureDuration,
							startTime: mockStartTime,
							nodes: expect.any(Object),
							nodesInViewport: { testNode: 1 },
							nodeSize: expect.any(Number),
							ttfb: mockResponseTime,
							severity: expect.any(String),
							distortedDuration: false,
							pageLoadType: 'page_load',
							pageType: 'edit-page',
							ufoInteractionId: 'test-interaction-id',
							timings: expect.objectContaining({
								'requestStart->responseEnd': mockRequestToResponseTime,
								bootToRender: expect.any(Number),
							}),
							extensionKeys: {},
						}),
					}),
				});
			});
		});

		const renderForDomSize = () => {
			(getActiveInteraction as jest.Mock).mockReturnValueOnce({
				type: 'page_load',
				routeName: 'edit-page',
			});
			const document = doc(p('hello'))(defaultSchema);
			const editorProps = { defaultValue: toJSON(document) };
			renderWithIntl(
				<ReactEditorView
					{...requiredProps()}
					{...analyticsProps()}
					preset={createUniversalPreset({ props: editorProps })}
					editorProps={editorProps}
				/>,
			);
		};

		it('reports editorDomSize on the prosemirror rendered event and to UFO', async () => {
			renderForDomSize();

			await waitFor(() => {
				expect(mockFire).toHaveBeenCalledWith({
					payload: expect.objectContaining({
						attributes: expect.objectContaining({ editorDomSize: 42 }),
					}),
				});
			});
			expect(getEditorDomSize).toHaveBeenCalled();
			expect(addUFOCustomData).toHaveBeenCalledWith({ editorDomSize: 42 });
		});
	});

	describe('resetEditorState', () => {
		it('should call createEditorState', async () => {
			const dispatcherRef: { current: EventDispatcher | null } = { current: null };
			const document = doc(p('hello{endPos}'))(defaultSchema);
			const editorProps = { defaultValue: toJSON(document) };

			const preset = createUniversalPreset({ props: editorProps });

			renderWithIntl(
				<ReactEditorView
					{...requiredProps()}
					preset={preset}
					editorProps={editorProps}
					onEditorCreated={({ eventDispatcher }) => {
						dispatcherRef.current = eventDispatcher;
					}}
				/>,
			);
			const apiPromise = new Promise((resolve) =>
				preset.apiResolver.on((api: PublicPluginAPI<[AnalyticsPlugin]>) => resolve(api)),
			);
			const editorAPI = (await apiPromise) as PublicPluginAPI<[AnalyticsPlugin]>;
			const { resolver, requestPromise } = getPromiseResolver();

			const mock = jest.spyOn(EditorState, 'create');
			dispatcherRef.current?.emit('resetEditorState', { doc: '', shouldScrollToBottom: false });

			expect(mock).toHaveBeenCalled();
			editorAPI?.core.actions.requestDocument((document) => {
				expect(document).toStrictEqual({
					version: 1,
					type: 'doc',
					content: [],
				});
				resolver();
			});
			(requestAnimationFrame as any).step();
			await requestPromise;
		});

		it('should clear selection when it belongs to the editor', () => {
			const dispatcherRef: { current: EventDispatcher | null } = { current: null };
			const document = doc(p('hello{endPos}'))(defaultSchema);
			const editorProps = { defaultValue: toJSON(document) };

			renderWithIntl(
				<ReactEditorView
					{...requiredProps()}
					editorProps={editorProps}
					onEditorCreated={({ eventDispatcher }) => {
						dispatcherRef.current = eventDispatcher;
					}}
				/>,
			);

			const editorDom = screen.getByRole('textbox');
			const range = window.document.createRange();
			range.selectNodeContents(editorDom);
			const selection = window.getSelection();
			selection?.removeAllRanges();
			selection?.addRange(range);

			expect(selection?.rangeCount).toBe(1);

			dispatcherRef.current?.emit('resetEditorState', { doc: '', shouldScrollToBottom: false });

			expect(selection?.rangeCount).toBe(0);
		});

		it('should not clear selection outside the editor', () => {
			const dispatcherRef: { current: EventDispatcher | null } = { current: null };
			const document = doc(p('hello{endPos}'))(defaultSchema);
			const editorProps = { defaultValue: toJSON(document) };

			renderWithIntl(
				<ReactEditorView
					{...requiredProps()}
					editorProps={editorProps}
					onEditorCreated={({ eventDispatcher }) => {
						dispatcherRef.current = eventDispatcher;
					}}
				/>,
			);

			const outsideSelectionNode = window.document.createElement('div');
			outsideSelectionNode.contentEditable = 'true';
			outsideSelectionNode.textContent = 'outside editor selection';
			window.document.body.appendChild(outsideSelectionNode);

			try {
				const outsideTextNode = outsideSelectionNode.firstChild;
				expect(outsideTextNode).not.toBeNull();
				const range = window.document.createRange();
				range.selectNodeContents(outsideTextNode as Node);
				const selection = window.getSelection();
				selection?.removeAllRanges();
				selection?.addRange(range);

				expect(selection?.rangeCount).toBe(1);

				dispatcherRef.current?.emit('resetEditorState', { doc: '', shouldScrollToBottom: false });

				expect(selection?.rangeCount).toBe(1);
			} finally {
				outsideSelectionNode.remove();
			}
		});

		it('should not create a new schema when resetting editorState', async () => {
			const dispatcherRef: { current: EventDispatcher | null } = { current: null };
			const preset = createUniversalPreset({ props: {} });

			renderWithIntl(
				<ReactEditorView
					{...requiredProps()}
					preset={preset}
					onEditorCreated={({ eventDispatcher }) => {
						dispatcherRef.current = eventDispatcher;
					}}
				/>,
			);
			const apiPromise = new Promise((resolve) =>
				preset.apiResolver.on((api: PublicPluginAPI<[AnalyticsPlugin]>) => resolve(api)),
			);
			const editorAPI = (await apiPromise) as PublicPluginAPI<[AnalyticsPlugin]>;

			const schema = editorAPI?.core.actions.createTransformer(
				(schema) =>
					// @ts-expect-error - hacky way to access internal schema
					schema,
			);
			expect(schema).not.toBeNull();
			dispatcherRef.current?.emit('resetEditorState', { doc: '', shouldScrollToBottom: false });

			const newSchema = editorAPI?.core.actions.createTransformer(
				(schema) =>
					// @ts-expect-error - hacky way to access internal schema
					schema,
			);

			expect(schema === newSchema).toBeTruthy();
		});
	});

	describe('calling processRawValue in createEditorState', () => {
		it('When setup without the collab plugin -- should call processRawValue', () => {
			const mockDocument = doc(p('example doc'))(defaultSchema).toJSON();
			const processRawValueSpy = jest.spyOn(ProcessRawValueModule, 'processRawValue');
			const { editorView } = createEditorFactory()({
				editorProps: {
					defaultValue: mockDocument,
				},
			});

			expect(processRawValueSpy).toHaveBeenCalledTimes(1);

			expect(editorView.state.doc.toJSON()).toEqual({
				...mockDocument,
				version: undefined,
			});
		});

		it('When setup with the collab plugin -- should not call processRawValue', () => {
			const mockDocument = doc(p('example doc'))(defaultSchema).toJSON();
			const processRawValueSpy = jest.spyOn(ProcessRawValueModule, 'processRawValue');
			const processRawValueWithoutValidationSpy = jest.spyOn(
				ProcessRawValueModule,
				'processRawValueWithoutValidation',
			);

			const { editorView } = createEditorFactory()({
				editorProps: {
					defaultValue: mockDocument,
					collabEdit: {},
				},
			});

			expect(processRawValueSpy).not.toHaveBeenCalled();
			expect(processRawValueWithoutValidationSpy).toHaveBeenCalledTimes(1);

			expect(editorView.state.doc.toJSON()).toEqual({
				...mockDocument,
				version: undefined,
			});
		});

		it('When setup with the collab plugin -- with string document', () => {
			const mockDocument =
				'{"type":"doc","content":[{"type":"blockquote","content":[{"type":"codeBlock","attrs":{"language":null,"uniqueId":null}}]}]}';
			const processRawValueSpy = jest.spyOn(ProcessRawValueModule, 'processRawValue');
			const processRawValueWithoutValidationSpy = jest.spyOn(
				ProcessRawValueModule,
				'processRawValueWithoutValidation',
			);

			const { editorView } = createEditorFactory()({
				editorProps: {
					defaultValue: mockDocument,
					collabEdit: {},
				},
			});

			expect(processRawValueSpy).not.toHaveBeenCalled();
			expect(processRawValueWithoutValidationSpy).toHaveBeenCalledTimes(1);

			expect(editorView.state.doc.toJSON()).toEqual(
				doc(blockquote(code_block()()))(defaultSchema).toJSON(),
			);
		});
	});

	describe('data-vc-ignore-if-no-layout-shift', () => {
		it('should add data-vc-ignore-if-no-layout-shift attribute when feature flag is enabled', () => {
			const editorProps = {};

			const result = renderWithIntl(
				<ReactEditorView
					{...requiredProps()}
					preset={createUniversalPreset({ props: editorProps })}
					editorProps={editorProps}
				/>,
			);

			const editorElement = result.container.querySelector('[data-editor-id]');
			expect(editorElement).toHaveAttribute('data-vc-ignore-if-no-layout-shift', 'true');
		});
	});

	describe('Allowing remote replaceDocument transactions to skip validation', () => {
		let useDispatchTransactionSpy: jest.SpyInstance;

		beforeEach(() => {
			useDispatchTransactionSpy = jest.spyOn(
				useDispatchTransactionModule,
				'useDispatchTransaction',
			);
		});

		afterEach(() => {
			useDispatchTransactionSpy.mockRestore();
		});

		it('should pass isRemoteReplaceDocumentTransaction() to useDispatchTransaction if collab plugin is in use', () => {
			createEditorFactory()({
				doc: doc(p('hello world')),
				editorProps: {
					collabEdit: {},
				},
			});

			expect(useDispatchTransactionSpy).toHaveBeenCalledWith(
				expect.objectContaining({
					isRemoteReplaceDocumentTransaction: expect.any(Function),
				}),
			);
		});

		it('should not pass isRemoteReplaceDocumentTransaction() to useDispatchTransaction if collab plugin is not in use', () => {
			createEditorFactory()({
				doc: doc(p('hello world')),
				editorProps: {},
			});

			expect(useDispatchTransactionSpy).not.toHaveBeenCalledWith(
				expect.objectContaining({
					isRemoteReplaceDocumentTransaction: expect.any(Function),
				}),
			);
		});

		it('useDispatchTransaction should allow invalid nodes in the transaction when remote replaceDocument transaction is invoked', () => {
			const onChange = jest.fn();

			const { editorView } = createEditorFactory()({
				doc: doc(p('hello world')),
				editorProps: {
					collabEdit: {},
					allowLayouts: true,
					onChange,
				},
			});

			initializeCollab(editorView);

			const mockDocument = {
				type: 'doc',
				content: [
					{
						type: 'blockquote',
						attrs: {
							localId: null,
						},
						content: [
							{
								type: 'layoutSection',
								attrs: {
									localId: null,
									columnRuleStyle: null,
								},
								content: [
									{
										type: 'layoutColumn',
										attrs: {
											width: 33.33,
											localId: null,
											valign: null,
										},
										content: [
											{
												type: 'paragraph',
												attrs: {
													localId: null,
												},
												content: [
													{
														type: 'text',
														text: 'This column is a 1/3rd.',
													},
												],
											},
										],
									},
									{
										type: 'layoutColumn',
										attrs: {
											width: 66.66,
											localId: null,
											valign: null,
										},
										content: [
											{
												type: 'paragraph',
												attrs: {
													localId: null,
												},
												content: [
													{
														type: 'text',
														text: 'This column is 2/3rds.',
													},
												],
											},
										],
									},
								],
							},
						],
					},
				],
			};

			const tr = replaceDocument(mockDocument, editorView.state);
			tr.setMeta('isRemote', true);
			editorView.dispatch(tr);

			expect(editorView.state.doc.toJSON()).toEqual(mockDocument);
		});

		it('useDispatchTransaction should not allow invalid nodes in the transaction if its not a remote replaceDocument transaction', () => {
			const { editorView, editorAPI } = createEditorFactory()({
				doc: doc(p('hello world')),
				editorProps: {
					allowLayouts: true,
				},
			});

			const mockDocument = {
				type: 'doc',
				content: [
					{
						type: 'blockquote',
						attrs: {
							localId: null,
						},
						content: [
							{
								type: 'layoutSection',
								attrs: {
									localId: null,
								},
								content: [
									{
										type: 'layoutColumn',
										attrs: {
											width: 33.33,
											localId: null,
										},
										content: [
											{
												type: 'paragraph',
												attrs: {
													localId: null,
												},
												content: [
													{
														type: 'text',
														text: 'This column is a 1/3rd.',
													},
												],
											},
										],
									},
									{
										type: 'layoutColumn',
										attrs: {
											width: 66.66,
											localId: null,
										},
										content: [
											{
												type: 'paragraph',
												attrs: {
													localId: null,
												},
												content: [
													{
														type: 'text',
														text: 'This column is 2/3rds.',
													},
												],
											},
										],
									},
								],
							},
						],
					},
				],
			};

			editorAPI?.core.actions.replaceDocument(mockDocument, { skipValidation: true });
			expect(editorView.state.doc.toJSON()).toEqual(doc(p('hello world'))(defaultSchema).toJSON());
		});
	});

	describe('EditorSSRRenderer', () => {
		let editorSSRRendererSpy: jest.SpyInstance;
		let processRawValueSpy: jest.SpyInstance;
		let processRawValueWithoutValidationSpy: jest.SpyInstance;

		beforeEach(() => {
			editorSSRRendererSpy = jest.spyOn(editorSSRRendererModule, 'EditorSSRRenderer');
			processRawValueSpy = jest.spyOn(ProcessRawValueModule, 'processRawValue');
			processRawValueWithoutValidationSpy = jest.spyOn(
				ProcessRawValueModule,
				'processRawValueWithoutValidation',
			);
		});

		afterEach(() => {
			editorSSRRendererSpy.mockRestore();
			processRawValueSpy.mockRestore();
			processRawValueWithoutValidationSpy.mockRestore();
		});

		const docNode = doc(p('hello'))(defaultSchema);
		const props = {
			...requiredProps(),
			...analyticsProps(),
			editorProps: {
				assistiveDescribedBy: 'ProseMirror editor',
				defaultValue: toJSON(docNode),
			},
		};

		describe('SSR environment', () => {
			beforeEach(() => {
				jest.spyOn(isSSRModule, 'isSSR').mockReturnValue(true);
			});

			afterEach(() => {
				jest.spyOn(isSSRModule, 'isSSR').mockReset();
			});

			it('ReactEditorView is rendered well', () => {
				renderWithIntl(<ReactEditorView {...props} />);

				const editor = screen.getByRole('textbox');
				expect(editor).toBeInTheDocument();
				expect(editor).not.toBeEmptyDOMElement();
			});

			it('renders aria-readonly from the initial view mode config', () => {
				renderWithIntl(
					<ReactEditorView
						{...props}
						preset={createUniversalPreset({ props: props.editorProps }).add([
							editorViewModePlugin,
							{ mode: 'view' },
						])}
					/>,
				);

				expect(screen.getByRole('textbox')).toHaveAttribute('aria-readonly', 'true');
			});

			it('omits aria-readonly from the initial edit mode config', () => {
				renderWithIntl(
					<ReactEditorView
						{...props}
						preset={createUniversalPreset({ props: props.editorProps }).add([
							editorViewModePlugin,
							{ mode: 'edit' },
						])}
					/>,
				);

				expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-readonly');
			});

			it('call EditorSSRRenderer only once during rendering', () => {
				renderWithIntl(<ReactEditorView {...props} />);

				expect(EditorSSRRenderer).toHaveBeenCalledTimes(1);
			});

			it('should not call processRawValue only once during rendering', () => {
				renderWithIntl(<ReactEditorView {...props} />);

				expect(processRawValue).not.toHaveBeenCalled();
			});
			it('should call processRawValueWithoutValidation only once during rendering', () => {
				renderWithIntl(<ReactEditorView {...props} />);

				expect(processRawValueWithoutValidation).toHaveBeenCalledTimes(1);
			});

			it('should render exactly the same HTML container that browser renders', () => {
				// These attributes are SSR-only markers used for VC measurement/tracking.
				// They are intentionally added only during SSR and not expected to match
				// the browser render, so we exclude them from the comparison.
				const SSR_ONLY_ATTRIBUTES = ['data-ssr-placeholder', 'data-ssr-placeholder-replace'];

				const labelledProps = {
					...props.editorProps,
					assistiveLabel: 'Editor hint',
					assistiveLabelledBy: 'editor-label',
				};

				function getAttributesMap(el: Element): Record<string, string> {
					const map: Record<string, string> = {};

					for (let i = 0; i < el.attributes.length; i++) {
						const attr = el.attributes[i];
						// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
						if (!SSR_ONLY_ATTRIBUTES.includes(attr.name.toLowerCase())) {
							// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
							map[attr.name.toLowerCase()] = attr.value;
						}
					}

					return map;
				}

				renderWithIntl(<ReactEditorView {...props} editorProps={labelledProps} />);
				const ssrEditor = screen.getByRole('textbox');
				expect(ssrEditor).toHaveAttribute('aria-label', 'Editor hint');
				expect(ssrEditor).toHaveAttribute('aria-labelledby', 'editor-label');
				const ssrTagName = ssrEditor.tagName.toLowerCase();
				const ssrAttributes = getAttributesMap(ssrEditor);

				cleanup();

				// Browser
				jest.spyOn(isSSRModule, 'isSSR').mockReturnValue(false);
				renderWithIntl(<ReactEditorView {...props} editorProps={labelledProps} />);
				const browserEditor = screen.getAllByRole('textbox')[0];
				const browserTagName = ssrEditor.tagName.toLowerCase();
				// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
				const browserAttributes = getAttributesMap(browserEditor);

				expect(ssrTagName).toBe(browserTagName);
				expect(ssrAttributes).toStrictEqual(browserAttributes);
			});
		});

		describe('browser environment', () => {
			beforeEach(() => {
				jest.spyOn(isSSRModule, 'isSSR').mockReturnValue(false);
			});

			afterEach(() => {
				jest.spyOn(isSSRModule, 'isSSR').mockReset();
			});

			it('ReactEditorView is rendered well', () => {
				renderWithIntl(<ReactEditorView {...props} />);

				const editor = screen.getByRole('textbox');
				expect(editor).toBeInTheDocument();
				expect(editor).not.toBeEmptyDOMElement();
			});

			it('renders data-gramm and translate without ProseMirror mutating them', () => {
				const observer = new MutationObserver(() => {});
				observer.observe(document.body, {
					attributeOldValue: true,
					attributes: true,
					subtree: true,
				});

				renderWithIntl(<ReactEditorView {...props} />);

				const records = observer.takeRecords();
				observer.disconnect();

				const editor = screen.getByRole('textbox');
				const changedAttributes = records
					.filter(
						(record) =>
							record.target === editor &&
							record.attributeName !== null &&
							record.oldValue !== editor.getAttribute(record.attributeName),
					)
					.map((record) => record.attributeName);

				expect(editor).toHaveAttribute('data-gramm', 'false');
				expect(editor).toHaveAttribute('translate', 'no');
				expect(changedAttributes).toEqual(expect.not.arrayContaining(['data-gramm', 'translate']));
			});
		});
	});

	describe('reconfigureState', () => {
		// Marker plugin whose `contentComponent` we assert flows into the
		// `config.contentComponents` array passed to the render prop after a
		// preset reconfigure. Mounting the editor (via render prop returning
		// `editor`) is required so `viewRef.current` is set — otherwise
		// `reconfigureState` early-returns.
		const markerContentComponent = jest.fn(() => null);
		const markerPlugin: NextEditorPlugin<'reconfigureTestMarker'> = () => ({
			name: 'reconfigureTestMarker',
			contentComponent: markerContentComponent,
		});

		const captureRenderProp = () => {
			const calls: Array<EditorConfig['contentComponents']> = [];
			const renderProp = ({ editor, config }: { config: EditorConfig; editor: JSX.Element }) => {
				// `config` is a useRef value mutated in place by `reconfigureState`,
				// so snapshot the array now.
				calls.push([...config.contentComponents]);
				return <>{editor}</>;
			};
			return { calls, renderProp };
		};

		it('does not re-render with the new preset content components after reconfigure', async () => {
			const { calls, renderProp } = captureRenderProp();
			const baseProps = requiredProps();
			const presetWithoutMarker = createUniversalPreset({ props: {} });
			const presetWithMarker = createUniversalPreset({ props: {} }).add(markerPlugin);

			const { rerender } = renderWithIntl(
				<ReactEditorView {...baseProps} preset={presetWithoutMarker} render={renderProp} />,
			);

			rerender(<ReactEditorView {...baseProps} preset={presetWithMarker} render={renderProp} />);

			// The layout effect mutates `config.current` in place without
			// scheduling a re-render. Flush any pending React work so the
			// assertion is deterministic rather than racing a wall clock.
			await act(async () => {});
			expect(calls.at(-1)).not.toContain(markerContentComponent);
		});
	});

	describe('assistive label', () => {
		const editorProps = {
			appearance: 'full-page' as const,
		};

		const props = {
			...requiredProps(editorProps),
		};

		it('should use default assistive label for the full page editor - page content area', () => {
			renderWithIntl(<ReactEditorView {...props} />);

			const editor = screen.getByRole('textbox');
			expect(editor.getAttribute('aria-label')).toBe(
				'Page editing area, start typing to enter text.',
			);
		});

		it('uses a visible label when its ID is provided', () => {
			renderWithIntl(
				<>
					<label id="editor-label">Step description</label>
					<ReactEditorView
						{...props}
						editorProps={{ ...props.editorProps, assistiveLabelledBy: 'editor-label' }}
					/>
				</>,
			);

			const editor = screen.getByRole('textbox', { name: 'Step description' });
			expect(editor).toHaveAttribute('aria-labelledby', 'editor-label');
			expect(editor).toHaveAttribute(
				'aria-label',
				'Page editing area, start typing to enter text.',
			);
		});
	});
});
