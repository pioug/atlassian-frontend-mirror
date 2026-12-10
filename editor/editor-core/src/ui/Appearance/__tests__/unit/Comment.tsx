/* eslint-disable
  @atlaskit/design-system/no-to-match-snapshot,
  @atlaskit/design-system/no-unsafe-inline-snapshot
  -- TODO(IND-4952): existing snapshot tests will be removed in a follow-up cleanup PR.
  See https://hello.atlassian.net/wiki/spaces/afm/pages/7146174189/LDR+Unit+Tests+-+Ban+Snapshot+tests+in+Platform
  and raise concerns in https://atlassian.enterprise.slack.com/archives/C0BD4K40BLH
*/

import React from 'react';

import { act, fireEvent, screen, type RenderResult } from '@testing-library/react';

import ProviderFactory from '@atlaskit/editor-common/provider-factory/provider-factory';
import type { DocBuilder } from '@atlaskit/editor-common/types/doc-builder';
import type { MediaOptions } from '@atlaskit/editor-plugin-media/types';
// eslint-disable-next-line import/no-extraneous-dependencies -- Removed import for fixing circular dependencies
import { createEditorFactory } from '@atlaskit/editor-test-helpers/create-editor';
// eslint-disable-next-line import/no-extraneous-dependencies -- Removed import for fixing circular dependencies
import { doc, p } from '@atlaskit/editor-test-helpers/doc-builder';
import { renderWithIntl } from '@atlaskit/editor-test-helpers/rtl';
// eslint-disable-next-line import/no-extraneous-dependencies -- Removed import for fixing circular dependencies
import { sleep } from '@atlaskit/editor-test-helpers/sleep';
import { getDefaultMediaClientConfig } from '@atlaskit/media-test-helpers/fakeMediaClient';

import EditorActions from '../../../../actions';
import EditorContext from '../../../EditorContext';
import { CommentEditorWithIntl as Comment } from '../../Comment/Comment';

jest.mock('@atlaskit/width-detector/width-observer', () => {
	const React = jest.requireActual<typeof import('react')>('react');

	return {
		// jsdom has no layout, so report a wide container to render the full toolbar
		WidthObserver: ({ setWidth }: { setWidth: (width: number) => void }) => {
			React.useEffect(() => {
				setWidth(1000);
			}, [setWidth]);
			return null;
		},
	};
});

describe('comment editor', () => {
	afterEach(() => {
		jest.clearAllMocks();
	});

	const createEditor = createEditorFactory();

	const editor = (doc: DocBuilder) =>
		createEditor({
			doc,
			editorProps: { allowExtension: true },
		});
	it('should create empty terminal empty paragraph when clicked outside editor', () => {
		const { editorView } = editor(doc(p('Hello world'), p('Hello world')));
		const fullPage = renderWithIntl(
			<Comment
				editorAPI={undefined}
				editorView={editorView}
				providerFactory={{} as any}
				editorDOMElement={<div />}
				featureFlags={{}}
			/>,
		);

		fireEvent.mouseDown(fullPage.getByTestId('click-wrapper'), { clientY: 200 });
		expect(editorView.state.doc).toEqualDocument(doc(p('Hello world'), p('Hello world'), p('')));
	});

	it('should not create empty terminal empty paragraph if it is already present at end', () => {
		const { editorView } = editor(doc(p('Hello world'), p('')));
		const fullPage = renderWithIntl(
			<Comment
				editorAPI={undefined}
				editorView={editorView}
				providerFactory={{} as any}
				editorDOMElement={<div />}
				featureFlags={{}}
			/>,
		);
		fireEvent.click(fullPage.getByTestId('click-wrapper'), { clientY: 200 });
		fireEvent.click(fullPage.getByTestId('click-wrapper'), { clientY: 200 });
		expect(editorView.state.doc).toEqualDocument(doc(p('Hello world'), p('')));
	});

	it('should not create empty terminal paragraph when clicked inside editor', () => {
		const { editorView } = editor(doc(p('Hello world')));
		const fullPage = renderWithIntl(
			<Comment
				editorAPI={undefined}
				editorView={editorView}
				providerFactory={{} as any}
				editorDOMElement={<div />}
				featureFlags={{}}
			/>,
		);

		fireEvent.click(fullPage.container.querySelector('div.ak-editor-content-area')!);

		expect(editorView.state.doc).toEqualDocument(doc(p('Hello world')));
	});

	it.each([false, true])(
		'keeps the content footer inside the editor chrome (separate content area: %s)',
		(separateContentArea) => {
			renderWithIntl(
				<Comment
					editorAPI={undefined}
					providerFactory={ProviderFactory.create({})}
					editorDOMElement={<div id="ak-editor-textarea">Editable content</div>}
					featureFlags={{ contentComponentsAfterOutsideContentArea: separateContentArea }}
					customContentComponents={{
						before: <span>Before content</span>,
						after: <button>Send</button>,
					}}
				/>,
			);
			const send = screen.getByRole('button', { name: 'Send' });
			expect(send).toBeInTheDocument();
			expect(send.closest('.akEditor')).not.toBeNull();
			expect(send.closest('[data-editor-content-component]')).not.toBeNull();
			expect(send.closest('.ak-editor-content-area') !== null).toBe(!separateContentArea);
			expect(screen.getByText('Before content').closest('.ak-editor-content-area')).not.toBeNull();
		},
	);

	it('preserves the scrolling content footer when maxHeight is configured', () => {
		renderWithIntl(
			<Comment
				editorAPI={undefined}
				providerFactory={ProviderFactory.create({})}
				editorDOMElement={<div id="ak-editor-textarea">Editable content</div>}
				featureFlags={{ contentComponentsAfterOutsideContentArea: true }}
				maxHeight={300}
				customContentComponents={{ before: <></>, after: <button>Send</button> }}
			/>,
		);
		const send = screen.getByRole('button', { name: 'Send' });
		expect(send).toBeInTheDocument();
		expect(send.closest('.ak-editor-content-area')).not.toBeNull();
	});

	describe('with media', () => {
		const mediaProvider = Promise.resolve({
			viewMediaClientConfig: getDefaultMediaClientConfig(),
		});
		const providerFactory = ProviderFactory.create({
			mediaProvider,
		});

		function getSaveButton(rendered: RenderResult) {
			return rendered.getByTestId('comment-save-button');
		}

		it('should not be disabled when mediaPluginState.allowUploadFinished is false', async () => {
			const { editorView, eventDispatcher, editorAPI } = createEditor({
				doc: doc(p('')),
				providerFactory,
				editorProps: {
					allowExtension: true,
					media: { allowMediaSingle: true },
					appearance: 'comment',
				},
			});

			const comment = renderWithIntl(
				<EditorContext editorActions={EditorActions.from(editorView, eventDispatcher)}>
					<Comment
						editorAPI={undefined}
						onSave={jest.fn()}
						editorView={editorView}
						providerFactory={providerFactory}
						editorDOMElement={<div />}
						featureFlags={{}}
					/>
				</EditorContext>,
			);
			const mediaPluginState = editorAPI?.media?.sharedState.currentState();

			await act(async () => {
				mediaPluginState?.updateAndDispatch({
					allUploadsFinished: false,
				});
				await sleep(0);

				mediaPluginState?.updateAndDispatch({
					allUploadsFinished: true,
				});
				await sleep(0);
			});

			expect(getSaveButton(comment)).not.toBeDisabled();
		});

		it('should not be remain disabled when disabled prop has been updated', async () => {
			const { editorView, eventDispatcher } = createEditor({
				doc: doc(p('')),
				providerFactory,
				editorProps: {
					allowExtension: true,
					media: { allowMediaSingle: true },
					appearance: 'comment',
				},
			});

			const EditorComment = ({ disabled = true }) => (
				<EditorContext editorActions={EditorActions.from(editorView, eventDispatcher)}>
					<Comment
						editorAPI={undefined}
						onSave={jest.fn()}
						editorView={editorView}
						providerFactory={providerFactory}
						editorDOMElement={<div />}
						featureFlags={{}}
						disabled={disabled}
					/>
				</EditorContext>
			);
			const comment = renderWithIntl(<EditorComment disabled={true} />);
			comment.rerender(<EditorComment disabled={false} />);

			// save button should not be disabled
			expect(getSaveButton(comment)).not.toBeDisabled();
		});

		it('should set up required media options for Comment Editor', () => {
			const { editorAPI } = createEditor({
				doc: doc(p('')),
				providerFactory,
				editorProps: {
					allowExtension: true,
					media: { allowMediaSingle: true },
					appearance: 'comment',
				},
			});

			const mediaPluginState = editorAPI?.media?.sharedState.currentState();
			expect(mediaPluginState?.mediaOptions).toBeDefined();

			const { allowAdvancedToolBarOptions, alignLeftOnInsert } =
				mediaPluginState?.mediaOptions as MediaOptions;
			expect(alignLeftOnInsert).toBe(true);
			expect(allowAdvancedToolBarOptions).toBe(true);
		});
	});
	describe('secondary toolbar', () => {
		it('should render the secondary toolbar if there is a save button', () => {
			const { editorView } = editor(doc(p('Hello world')));
			const fullPage = renderWithIntl(
				<Comment
					editorAPI={undefined}
					editorView={editorView}
					onSave={true as any}
					providerFactory={{} as any}
					editorDOMElement={<div />}
					featureFlags={{}}
				/>,
			);
			fireEvent.click(fullPage.container.querySelector('div.ak-editor-content-area')!);
			expect(fullPage.getByTestId('ak-editor-secondary-toolbar')).toBeInTheDocument();
		});
		it('should render the secondary toolbar if there is a cancel button', () => {
			const { editorView } = editor(doc(p('Hello world')));
			const fullPage = renderWithIntl(
				<Comment
					editorAPI={undefined}
					editorView={editorView}
					onCancel={true as any}
					providerFactory={{} as any}
					editorDOMElement={<div />}
					featureFlags={{}}
				/>,
			);
			fireEvent.click(fullPage.container.querySelector('div.ak-editor-content-area')!);

			expect(fullPage.getByTestId('ak-editor-secondary-toolbar')).toBeInTheDocument();
		});
		it('should render the secondary toolbar if there is a custom secondary toolbar button', () => {
			const { editorView } = editor(doc(p('Hello world')));
			const fullPage = renderWithIntl(
				<Comment
					editorAPI={undefined}
					editorView={editorView}
					customSecondaryToolbarComponents={true as any}
					providerFactory={{} as any}
					editorDOMElement={<div />}
					featureFlags={{}}
				/>,
			);
			fireEvent.click(fullPage.container.querySelector('div.ak-editor-content-area')!);
			expect(fullPage.getByTestId('ak-editor-secondary-toolbar')).toBeInTheDocument();
		});
		it('should not render the secondary toolbar if there is no save, cancel or custom button', () => {
			const { editorView } = editor(doc(p('Hello world')));
			const fullPage = renderWithIntl(
				<Comment
					editorAPI={undefined}
					editorView={editorView}
					providerFactory={{} as any}
					editorDOMElement={<div />}
					featureFlags={{}}
				/>,
			);
			fireEvent.click(fullPage.container.querySelector('div.ak-editor-content-area')!);
			expect(fullPage.queryByTestId('ak-editor-secondary-toolbar')).not.toBeInTheDocument();
		});

		describe('comment toolbar shortcuts', () => {
			beforeAll(() => {
				// scrollIntoView is not available in jsdom so need to mock it https://github.com/jsdom/jsdom/issues/1695
				window.HTMLElement.prototype.scrollIntoView = jest.fn();
			});

			it('focuses editor on ESC', () => {
				const { editorView, commentComponent } = mountCommentWithToolbarButton();
				const editorFocusSpy = jest.spyOn(editorView, 'focus');

				const toolbarClickWrappers = commentComponent.container.querySelectorAll(
					'.custom-key-handler-wrapper',
				);
				const toolbarClickWrapper = toolbarClickWrappers[toolbarClickWrappers.length - 1];
				fireEvent.keyDown(toolbarClickWrapper, { key: 'Escape' });
				expect(editorFocusSpy).toHaveBeenCalled();
			});

			it('focuses toolbar on alt + F9', () => {
				const { editorView, commentComponent } = mountCommentWithToolbarButton();
				const customButtons = commentComponent.getAllByTestId('custom-button');
				const buttonElement = customButtons.at(-1);
				expect(buttonElement).toBeDefined();

				const buttonFocusSpy = jest.spyOn(buttonElement!, 'focus');
				const buttonScrollSpy = jest.spyOn(buttonElement!, 'scrollIntoView');

				fireEvent.keyDown(editorView.dom, {
					key: 'F9',
					keyCode: 120,
					altKey: true,
				});
				expect(buttonFocusSpy).toHaveBeenCalled();
				expect(buttonScrollSpy).toHaveBeenCalled();
			});

			function mountCommentWithToolbarButton() {
				const { editorView } = editor(doc(p('Hello world')));
				const commentComponent = renderWithIntl(
					<Comment
						editorAPI={undefined}
						editorView={editorView}
						providerFactory={{} as any}
						editorDOMElement={<div />}
						primaryToolbarComponents={[() => <button data-testid="custom-button">Test</button>]}
						featureFlags={{}}
					/>,
				);
				return { editorView, commentComponent };
			}
		});
	});
});
