import React from 'react';

import { render } from '@testing-library/react';

import { NodeNestingTransformError } from '@atlaskit/adf-utils/errors';
import type {
	MacroAttributes,
	MacroProvider,
} from '@atlaskit/editor-common/provider-factory/macro-provider';
import type { Transformer } from '@atlaskit/editor-common/types/next-editor-plugin';
import { JSONTransformer } from '@atlaskit/editor-json-transformer/JSONTransformer-2';
import { Node } from '@atlaskit/editor-prosemirror/model';
import { Transaction } from '@atlaskit/editor-prosemirror/state';
import { createEditorFactory } from '@atlaskit/editor-test-helpers/create-editor';
import {
	bodiedExtension,
	doc,
	expand,
	extension,
	fragmentMark,
	p,
	table,
	taskItem,
	taskList,
	td,
	tr,
} from '@atlaskit/editor-test-helpers/doc-builder';
import { getTestEmojiResource } from '@atlaskit/util-data-test/get-test-emoji-resource';

import Editor from '../../../editor';
import { EditorActions } from '../../../index';

describe('Editor Actions', () => {
	const transformer = new JSONTransformer();
	const mock: Transformer<any> = {
		encode: (node: any) => {
			return transformer.encode(node);
		},
		parse: (content: any) => {
			return transformer.parse(content);
		},
	};

	describe('registration ownership', () => {
		const createEditor = createEditorFactory();

		it('updates dependencies without notifying subscribers again when the same view registers', async () => {
			const owner = createEditor({ doc: doc(p('Owner')) });
			const updated = createEditor({ doc: doc(p('Updated')) });
			const editorActions = EditorActions.from(owner.editorView, owner.eventDispatcher);
			const onRegistration = jest.fn();
			editorActions._privateSubscribe(onRegistration);

			expect(() =>
				editorActions._privateRegisterEditor(owner.editorView, updated.eventDispatcher, {
					encode: () => 'Updated',
					parse: jest.fn(),
				}),
			).not.toThrow();

			expect(editorActions._privateGetEditorView()).toBe(owner.editorView);
			expect(editorActions._privateGetEventDispatcher()).toBe(updated.eventDispatcher);
			await expect(editorActions.getValue()).resolves.toBe('Updated');
			expect(onRegistration).toHaveBeenCalledTimes(1);
			expect(onRegistration).toHaveBeenCalledWith(owner.editorView, owner.eventDispatcher);
		});

		it('allows no-view cleanup and registering a new editor afterwards', async () => {
			const owner = createEditor({ doc: doc(p('Owner')) });
			const next = createEditor({ doc: doc(p('Next')) });
			const editorActions = EditorActions.from(owner.editorView, owner.eventDispatcher, {
				encode: () => 'Owner',
				parse: jest.fn(),
			});

			editorActions._privateUnregisterEditor();

			expect(editorActions._privateGetEditorView()).toBeUndefined();
			expect(editorActions._privateGetEventDispatcher()).toBeUndefined();
			await expect(editorActions.getValue()).resolves.toBeUndefined();

			editorActions._privateRegisterEditor(next.editorView, next.eventDispatcher);
			expect(editorActions._privateGetEditorView()).toBe(next.editorView);
			expect(editorActions._privateGetEventDispatcher()).toBe(next.eventDispatcher);
			await expect(editorActions.getValue()).resolves.toEqual({
				type: 'doc',
				version: 1,
				content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Next' }] }],
			});
		});

		it('preserves the registered editor when a rejected editor unregisters', async () => {
			const owner = createEditor({ doc: doc(p('Owner')) });
			const rejected = createEditor({ doc: doc(p('Rejected')) });
			const ownerTransformer = { encode: jest.fn(() => 'Owner'), parse: jest.fn() };
			const rejectedTransformer = { encode: jest.fn(() => 'Rejected'), parse: jest.fn() };
			const editorActions = EditorActions.from(
				owner.editorView,
				owner.eventDispatcher,
				ownerTransformer,
			);

			expect(() =>
				editorActions._privateRegisterEditor(
					rejected.editorView,
					rejected.eventDispatcher,
					rejectedTransformer,
					() => ({ useNativeCollabPlugin: true }),
				),
			).toThrow('Editor has already been registered!');
			editorActions._privateUnregisterEditor(rejected.editorView);

			expect(editorActions._privateGetEditorView()).toBe(owner.editorView);
			expect(editorActions._privateGetEventDispatcher()).toBe(owner.eventDispatcher);
			await expect(editorActions.getResolvedEditorState('get-content')).resolves.toEqual({
				content: 'Owner',
				title: null,
				stepVersion: -1,
			});

			editorActions._privateUnregisterEditor(owner.editorView);
			expect(editorActions._privateGetEditorView()).toBeUndefined();
			expect(editorActions._privateGetEventDispatcher()).toBeUndefined();
			editorActions._privateRegisterEditor(rejected.editorView, rejected.eventDispatcher);
			expect(editorActions._privateGetEditorView()).toBe(rejected.editorView);
		});
	});

	describe('focus', () => {
		afterEach(() => {
			jest.clearAllMocks();
		});
		it('scrolls into view when scroll into view is not disabled', async () => {
			const { editorView, eventDispatcher } = createEditorFactory()({
				doc: doc(p('Hello World!')),
			});

			const editorActions = EditorActions.from(editorView, eventDispatcher);

			const scrollIntoViewSpy = jest.spyOn(Transaction.prototype, 'scrollIntoView');

			editorActions.focus();
			expect(scrollIntoViewSpy).toHaveBeenCalled();

			await expect(document.body).toBeAccessible();
		});

		it('does not scroll into view when scroll into view is disabled', async () => {
			const { editorView, eventDispatcher } = createEditorFactory()({
				doc: doc(p('Hello World!')),
			});

			const editorActions = EditorActions.from(editorView, eventDispatcher);

			const scrollIntoViewSpy = jest.spyOn(Transaction.prototype, 'scrollIntoView');

			editorActions.focus({ scrollIntoView: false });
			expect(scrollIntoViewSpy).not.toHaveBeenCalled();

			await expect(document.body).toBeAccessible();
		});
	});

	describe('getValue', () => {
		it('filters out invalid marks when a contentTransformer is present', async () => {
			let editorActions: EditorActions | undefined;

			const getEditorInstance = (editorInstance: EditorActions) => {
				editorActions = editorInstance;
			};

			render(
				<Editor
					emojiProvider={getTestEmojiResource()}
					contentTransformerProvider={() => mock}
					onEditorReady={getEditorInstance}
				/>,
			);

			expect(editorActions).toBeDefined();
			const view = editorActions?._privateGetEditorView();
			if (view) {
				// populate the document with content that isnt valid ADF without sanitization.
				const content = view.state.schema.nodeFromJSON({
					type: 'paragraph',
					content: [
						{
							type: 'text',
							marks: [{ type: 'typeAheadQuery' }],
							text: ':smile',
						},
					],
				});

				view.dispatch(view.state.tr.replaceWith(0, view.state.doc.nodeSize - 2, content));
			}
			const value = await editorActions?.getValue();

			expect(value).toEqual({
				type: 'doc',
				version: 1,
				content: [
					{
						type: 'paragraph',
						content: [
							{
								type: 'text',
								text: ':smile',
							},
						],
					},
				],
			});

			await expect(document.body).toBeAccessible();
		});

		it('sends error analytics when contentEncode errors', async () => {
			const mockEncode = jest.fn();
			const createAnalyticsEvent = jest.fn();

			const transformerMock: Transformer<any> = {
				encode: mockEncode,
				parse: (content: any) => {
					return transformer.parse(content);
				},
			};

			const { editorView, eventDispatcher } = createEditorFactory()({
				doc: doc(p('Hello World!')),
				createAnalyticsEvent,
				editorProps: {
					allowAnalyticsGASV3: true,
				},
			});

			const editorActions = EditorActions.from(editorView, eventDispatcher, transformerMock);

			mockEncode.mockImplementationOnce(() => {
				throw new NodeNestingTransformError('node nesting error');
			});

			await expect(() => editorActions?.getValue()).rejects.toThrow('node nesting error');
			expect(createAnalyticsEvent).toHaveBeenCalledWith({
				action: 'documentProcessingErrorV2',
				actionSubject: 'editor',
				attributes: {
					errorMessage: expect.any(String),
				},
				eventType: 'operational',
			});

			await expect(document.body).toBeAccessible();
		});
	});

	describe('getNodesByLocalIds()', () => {
		const { editorView, eventDispatcher } = createEditorFactory()({
			doc: doc(
				taskList({ localId: 'a56abded-2572-4cef-9734-f4fc99aabd87' })(
					taskItem({ localId: '0c71a160-36e8-455d-8ace-7f4e19e2eebb' })('1'),
					taskItem({ localId: 'de2b0dc1-f1f2-46a9-9ea5-4f3871751e13' })('2'),
				),
			),

			editorProps: {
				allowTasksAndDecisions: true,
			},
		});

		const editorAction = EditorActions.from(editorView, eventDispatcher);

		const item1 = {
			attrs: {
				localId: '0c71a160-36e8-455d-8ace-7f4e19e2eebb',
				state: 'TODO',
			},
			content: [{ text: '1', type: 'text' }],
			type: 'taskItem',
		};

		const item2 = {
			attrs: {
				localId: 'de2b0dc1-f1f2-46a9-9ea5-4f3871751e13',
				state: 'TODO',
			},
			content: [
				{
					text: '2',
					type: 'text',
				},
			],
			type: 'taskItem',
		};

		it.each([
			['query 1 item', '0c71a160-36e8-455d-8ace-7f4e19e2eebb', item1],
			['query 2 items', 'de2b0dc1-f1f2-46a9-9ea5-4f3871751e13', item2],
			['invalid id', 'invalid id', undefined],
		])('%s', (_, id, expected) => {
			const result = editorAction.getNodeByLocalId(id);
			expect(result && result.toJSON()).toEqual(expected);
		});
	});

	describe('getNodesByFragmentLocalId()', () => {
		const { editorView, eventDispatcher } = createEditorFactory()({
			doc: doc(
				fragmentMark({ localId: 'fragment-local-id-1' })(
					table({ localId: 'table-local-id' })(tr(td()(p('11')))),
				),
				fragmentMark({ localId: 'fragment-local-id-2' })(
					extension({
						localId: 'extension-local-id',
						extensionKey: 'key-1',
						extensionType: 'type-1',
					})(),
				),
			),

			editorProps: {
				allowFragmentMark: true,
				allowTables: true,
				allowExtension: true,
			},
		});

		const editorAction = EditorActions.from(editorView, eventDispatcher);

		const item1 = {
			type: 'table',
			attrs: {
				isNumberColumnEnabled: false,
				layout: 'default',
				__autoSize: false,
				displayMode: null,
				localId: 'table-local-id',
				width: null,
			},
			content: [
				{
					type: 'tableRow',
					attrs: {
						localId: null,
					},
					content: [
						{
							type: 'tableCell',
							attrs: {
								colspan: 1,
								rowspan: 1,
								colwidth: null,
								background: null,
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
											text: '11',
										},
									],
								},
							],
						},
					],
				},
			],
			marks: [
				{
					type: 'fragment',
					attrs: {
						localId: 'fragment-local-id-1',
						name: null,
					},
				},
			],
		};

		const item2 = {
			type: 'extension',
			attrs: {
				extensionType: 'type-1',
				extensionKey: 'key-1',
				parameters: null,
				text: null,
				layout: 'default',
				localId: 'extension-local-id',
			},
			marks: [
				{
					type: 'fragment',
					attrs: {
						localId: 'fragment-local-id-2',
						name: null,
					},
				},
			],
		};

		it.each([
			['query 1 item', 'fragment-local-id-1', item1],
			['query 2 items', 'fragment-local-id-2', item2],
			['invalid id', 'invalid id', undefined],
		])('%s', (_, id, expected) => {
			const result = editorAction.getNodeByFragmentLocalId(id);
			expect(result && result.toJSON()).toEqual(expected);
		});
	});

	describe('getSelectedNode', () => {
		const macroProvider: MacroProvider = {
			config: {},
			openMacroBrowser: () => {
				const attrs: MacroAttributes = {
					type: 'extension',
					attrs: {
						extensionKey: 'com.fake',
						extensionType: 'com.fake',
						layout: 'full-width',
					},
				};

				return Promise.resolve(attrs);
			},
			autoConvert: () => null,
		};
		it('resolves a node selection', async () => {
			const { editorView, eventDispatcher } = createEditorFactory()({
				doc: doc(expand()(p('Line {<>} one'))),
				editorProps: {
					allowExpand: true,
				},
			});
			const editorAction = EditorActions.from(editorView, eventDispatcher);

			const node = editorAction.getSelectedNode() as Node;
			expect(node).toBeInstanceOf(Node);
			expect(node?.type?.name).toEqual('expand');

			await expect(document.body).toBeAccessible();
		});
		it('resolves a text selection to the parent node', async () => {
			const { editorView, eventDispatcher } = createEditorFactory()({
				doc: doc(
					bodiedExtension({
						extensionKey: 'com.fake',
						extensionType: 'com.fake',
						layout: 'full-width',
					})(p('Line {<>} one')),
				),
				editorProps: {
					allowExtension: true,
					macroProvider: Promise.resolve(macroProvider),
				},
			});
			const editorAction = EditorActions.from(editorView, eventDispatcher);

			const node = editorAction.getSelectedNode();
			expect(node).toBeInstanceOf(Node);
			expect(node?.type?.name).toEqual('bodiedExtension');

			await expect(document.body).toBeAccessible();
		});
		it('returns undefined for no selectable nodes', async () => {
			const { editorView, eventDispatcher } = createEditorFactory()({
				doc: doc(p('123', '456')),
			});
			const editorAction = EditorActions.from(editorView, eventDispatcher);

			const node = editorAction.getSelectedNode();
			expect(node).toBeUndefined();

			await expect(document.body).toBeAccessible();
		});
	});

	describe('replaceSelection', () => {
		it('replaces the selection with a node', async () => {
			const { editorView, eventDispatcher } = createEditorFactory()({
				doc: doc(p('')),
			});

			const editorActions = EditorActions.from(editorView, eventDispatcher);

			editorActions.replaceSelection({
				type: 'paragraph',
				content: [
					{
						type: 'text',
						text: 'Hello World!',
					},
				],
			});

			expect(editorView.state.doc).toEqualDocument(doc(p('Hello World!')));

			await expect(document.body).toBeAccessible();
		});

		it('replaces the selection with a fragment', async () => {
			const { editorView, eventDispatcher } = createEditorFactory()({
				doc: doc(p('')),
			});

			const editorActions = EditorActions.from(editorView, eventDispatcher);

			editorActions.replaceSelection([
				{
					type: 'paragraph',
					content: [
						{
							type: 'text',
							text: 'Hello',
						},
					],
				},
				{
					type: 'paragraph',
					content: [
						{
							type: 'text',
							text: 'World!',
						},
					],
				},
			]);

			expect(editorView.state.doc).toEqualDocument(doc(p('Hello'), p('World!')));

			await expect(document.body).toBeAccessible();
		});
	});
});
