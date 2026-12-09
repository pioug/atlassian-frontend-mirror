import { doc } from '@atlaskit/adf-utils/doc';
import { emoji } from '@atlaskit/adf-utils/emoji';
import { hardBreak as br } from '@atlaskit/adf-utils/hard-break';
import { paragraph as p } from '@atlaskit/adf-utils/paragraph';
import { strong } from '@atlaskit/adf-utils/strong';

import { sanitizeNode } from '../../../sanitize/sanitize-node';
import type { JSONDocNode, JSONNode } from '../../../types';

describe('@atlaskit/editor-json-transformer', () => {
	describe('Utils -> filter -> node-filter', () => {
		describe('sanitizeNode()', () => {
			it('should filter out empty status from json document', () => {
				const jsonDoc = {
					version: 1,
					type: 'doc',
					content: [
						{
							type: 'paragraph',
							content: [
								{
									type: 'status',
									attrs: {
										text: '',
										color: 'neutral',
										localId: 'aec51b7e-48e2-4686-8902-d312401ce281',
									},
								},
								{
									type: 'text',
									text: ' Boo',
								},
							],
						},
					],
				} as JSONDocNode;

				const sanitizedJSON = sanitizeNode(jsonDoc);

				expect(sanitizedJSON).toEqual({
					version: 1,
					type: 'doc',
					content: [
						{
							type: 'paragraph',
							content: [
								{
									type: 'text',
									text: ' Boo',
								},
							],
						},
					],
				});
			});

			it('should filter out empty caption nodes from json document', () => {
				const jsonDoc = {
					version: 1,
					type: 'doc',
					content: [
						{
							type: 'mediaSingle',
							attrs: {
								width: 33.33333333333333,
								layout: 'center',
							},
							content: [
								{
									type: 'media',
									attrs: {
										id: 'a559980d-cd47-43e2-8377-27359fcb905f',
										type: 'file',
										collection: 'MediaServicesSample',
										width: 1604,
										height: 1868,
									},
								},
								{
									type: 'caption',
								},
							],
						},
						{
							type: 'paragraph',
							content: [],
						},
					],
				} as JSONDocNode;

				const sanitizedJSON = sanitizeNode(jsonDoc);

				expect(sanitizedJSON).toEqual({
					version: 1,
					type: 'doc',
					content: [
						{
							type: 'mediaSingle',
							attrs: {
								width: 33.33333333333333,
								layout: 'center',
							},
							content: [
								{
									type: 'media',
									attrs: {
										id: 'a559980d-cd47-43e2-8377-27359fcb905f',
										type: 'file',
										collection: 'MediaServicesSample',
										width: 1604,
										height: 1868,
									},
								},
							],
						},
						{
							type: 'paragraph',
							content: [],
						},
					],
				});
			});

			it('should filter out typeAheadQuery marks from json document', () => {
				const jsonDoc = {
					version: 1,
					type: 'doc',
					content: [
						{
							type: 'paragraph',
							content: [
								{
									type: 'text',
									text: '/',
									marks: [
										{
											type: 'typeAheadQuery',
										},
									],
								},
							],
						},
					],
				} as JSONDocNode;

				const sanitizedJSON = sanitizeNode(jsonDoc);

				expect(sanitizedJSON).toEqual({
					version: 1,
					type: 'doc',
					content: [
						{
							type: 'paragraph',
							content: [
								{
									type: 'text',
									text: '/',
									marks: [],
								},
							],
						},
					],
				});
			});

			it('should filter out marks from inline nodes on json document', () => {
				// This is to guard situations where marks are applied to inline nodes.
				// While this no longer happens with emojis, when applying the mark via a range selection
				// it could still happen due to bugs. Having this guard prevents the bug from becoming an
				// incident.
				// https://product-fabric.atlassian.net/browse/ED-5964
				const jsonDoc = {
					version: 1,
					type: 'doc',
					content: [
						{
							type: 'paragraph',
							content: [
								{
									type: 'emoji',
									attrs: {
										shortName: ':exploding_head:',
										id: '1f92f',
										text: '🤯',
									},
									marks: [
										{
											type: 'strike',
										},
									],
								},
							],
						},
					],
				} as JSONDocNode;

				const sanitizedJSON = sanitizeNode(jsonDoc);

				expect(sanitizedJSON).toEqual({
					version: 1,
					type: 'doc',
					content: [
						{
							type: 'paragraph',
							content: [
								{
									type: 'emoji',
									attrs: {
										shortName: ':exploding_head:',
										id: '1f92f',
										text: '🤯',
									},
									marks: [],
								},
							],
						},
					],
				});
			});

			it('should preserve other marks', () => {
				const jsonDoc = {
					version: 1,
					type: 'doc',
					content: [
						{
							type: 'paragraph',
							content: [
								{
									type: 'text',
									text: 'this',
									marks: [
										{
											type: 'em',
										},
									],
								},
								{
									type: 'text',
									text: ' ',
								},
								{
									type: 'text',
									text: 'is',
									marks: [
										{
											type: 'strong',
										},
									],
								},
								{
									type: 'text',
									text: ' a ',
								},
								{
									type: 'text',
									text: 'text',
									marks: [
										{
											type: 'strike',
										},
									],
								},
								{
									type: 'inlineCard',
									attrs: {
										url: 'https://google.com',
									},
									marks: [
										{
											type: 'annotation',
											attrs: {
												id: 'inline-comment-9001',
												annotationType: 'inlineComment',
											},
										},
									],
								},
							],
						},
					],
				} as JSONDocNode;

				const sanitizedJSON = sanitizeNode(jsonDoc);
				expect(sanitizedJSON).toEqual(jsonDoc);
			});

			it('should remove marks from emoji', () => {
				const adf = doc(p(strong(emoji({ shortName: 'grin' }))));
				expect(sanitizeNode(adf)).toEqual(doc(p(emoji({ shortName: 'grin' }, { marks: [] }))));
			});

			it('should remove marks hardBreak', () => {
				const adf = doc(p(strong(br())));
				expect(sanitizeNode(adf)).toEqual(doc(p(br())));
			});

			it('should transform nested tables to nested-table extension', () => {
				const jsonDoc = {
					version: 1,
					type: 'doc',
					content: [
						{
							type: 'table',
							attrs: {
								isNumberColumnEnabled: false,
								layout: 'default',
								localId: 'testId',
								width: 760,
							},
							content: [
								{
									type: 'tableRow',
									content: [
										{
											type: 'tableHeader',
											attrs: {},
											content: [
												{
													type: 'table',
													attrs: {
														isNumberColumnEnabled: false,
														layout: 'default',
														localId: 'testId',
														width: 300,
													},
													content: [
														{
															type: 'tableRow',
															content: [
																{
																	type: 'tableHeader',
																	attrs: {},
																	content: [
																		{
																			type: 'paragraph',
																			content: [],
																		},
																	],
																},
																{
																	type: 'tableHeader',
																	attrs: {},
																	content: [
																		{
																			type: 'paragraph',
																			content: [],
																		},
																	],
																},
															],
														},
														{
															type: 'tableRow',
															content: [
																{
																	type: 'tableCell',
																	attrs: {},
																	content: [
																		{
																			type: 'paragraph',
																			content: [],
																		},
																	],
																},
																{
																	type: 'tableCell',
																	attrs: {},
																	content: [
																		{
																			type: 'paragraph',
																			content: [],
																		},
																	],
																},
															],
														},
													],
												},
											],
										},
										{
											type: 'tableHeader',
											attrs: {},
											content: [
												{
													type: 'paragraph',
													content: [],
												},
											],
										},
									],
								},
								{
									type: 'tableRow',
									content: [
										{
											type: 'tableCell',
											attrs: {},
											content: [
												{
													type: 'paragraph',
													content: [],
												},
											],
										},
										{
											type: 'tableCell',
											attrs: {},
											content: [
												{
													type: 'paragraph',
													content: [],
												},
											],
										},
									],
								},
							],
						},
					],
				} as JSONDocNode;

				const sanitizedJSON = sanitizeNode(jsonDoc);

				expect(sanitizedJSON).toEqual({
					version: 1,
					type: 'doc',
					content: [
						{
							type: 'table',
							attrs: {
								isNumberColumnEnabled: false,
								layout: 'default',
								localId: 'testId',
								width: 760,
							},
							content: [
								{
									type: 'tableRow',
									content: [
										{
											type: 'tableHeader',
											attrs: {},
											content: [
												{
													type: 'extension',
													attrs: {
														extensionType: 'com.atlassian.confluence.migration',
														extensionKey: 'nested-table',
														parameters: {
															adf: '{"type":"doc","version":1,"content":[{"type":"table","attrs":{"isNumberColumnEnabled":false,"layout":"default","localId":"testId","width":300},"content":[{"type":"tableRow","content":[{"type":"tableHeader","attrs":{},"content":[{"type":"paragraph","content":[]}]},{"type":"tableHeader","attrs":{},"content":[{"type":"paragraph","content":[]}]}]},{"type":"tableRow","content":[{"type":"tableCell","attrs":{},"content":[{"type":"paragraph","content":[]}]},{"type":"tableCell","attrs":{},"content":[{"type":"paragraph","content":[]}]}]}]}]}',
														},
													},
												},
											],
										},
										{
											type: 'tableHeader',
											attrs: {},
											content: [
												{
													type: 'paragraph',
													content: [],
												},
											],
										},
									],
								},
								{
									type: 'tableRow',
									content: [
										{
											type: 'tableCell',
											attrs: {},
											content: [
												{
													type: 'paragraph',
													content: [],
												},
											],
										},
										{
											type: 'tableCell',
											attrs: {},
											content: [
												{
													type: 'paragraph',
													content: [],
												},
											],
										},
									],
								},
							],
						},
					],
				});
			});

			it('should convert panel_c1 nodes to panel nodes', () => {
				const jsonDoc = {
					version: 1,
					type: 'doc',
					content: [
						{
							type: 'panel_c1',
							attrs: {
								panelType: 'info',
								panelIcon: null,
								panelIconId: null,
								panelIconText: null,
								panelColor: null,
							},
							content: [
								{
									type: 'paragraph',
									content: [
										{
											type: 'text',
											text: 'Hello panel',
										},
									],
								},
							],
						},
					],
				} as JSONDocNode;

				const sanitizedJSON = sanitizeNode(jsonDoc);

				expect(sanitizedJSON).toEqual({
					version: 1,
					type: 'doc',
					content: [
						{
							type: 'panel',
							attrs: {
								panelType: 'info',
								panelIcon: null,
								panelIconId: null,
								panelIconText: null,
								panelColor: null,
							},
							content: [
								{
									type: 'paragraph',
									content: [
										{
											type: 'text',
											text: 'Hello panel',
										},
									],
								},
							],
						},
					],
				});
			});

			it('should convert panel_c1 nodes nested inside layoutColumn to panel nodes', () => {
				const jsonDoc = {
					version: 1,
					type: 'doc',
					content: [
						{
							type: 'layoutSection',
							content: [
								{
									type: 'layoutColumn',
									attrs: { width: 50 },
									content: [
										{
											type: 'panel_c1',
											attrs: {
												panelType: 'warning',
												panelIcon: null,
												panelIconId: null,
												panelIconText: null,
												panelColor: null,
											},
											content: [
												{
													type: 'paragraph',
													content: [{ type: 'text', text: 'In layout' }],
												},
											],
										},
									],
								},
								{
									type: 'layoutColumn',
									attrs: { width: 50 },
									content: [{ type: 'paragraph', content: [] }],
								},
							],
						},
					],
				} as JSONDocNode;

				const sanitizedJSON = sanitizeNode(jsonDoc);

				expect(sanitizedJSON).toEqual({
					version: 1,
					type: 'doc',
					content: [
						{
							type: 'layoutSection',
							content: [
								{
									type: 'layoutColumn',
									attrs: { width: 50 },
									content: [
										{
											type: 'panel',
											attrs: {
												panelType: 'warning',
												panelIcon: null,
												panelIconId: null,
												panelIconText: null,
												panelColor: null,
											},
											content: [
												{
													type: 'paragraph',
													content: [{ type: 'text', text: 'In layout' }],
												},
											],
										},
									],
								},
								{
									type: 'layoutColumn',
									attrs: { width: 50 },
									content: [{ type: 'paragraph', content: [] }],
								},
							],
						},
					],
				});
			});

			it('should convert panel_c1 nodes nested inside bodiedSyncBlock to panel nodes', () => {
				const jsonDoc = {
					version: 1,
					type: 'doc',
					content: [
						{
							type: 'bodiedSyncBlock',
							attrs: {
								localId: 'sync-local-id',
								resourceId: 'sync-resource-id',
							},
							content: [
								{
									type: 'panel_c1',
									attrs: {
										panelType: 'warning',
										panelIcon: null,
										panelIconId: null,
										panelIconText: null,
										panelColor: null,
									},
									content: [
										{
											type: 'paragraph',
											content: [{ type: 'text', text: 'In sync block' }],
										},
									],
								},
							],
						},
					],
				} as JSONDocNode;

				const sanitizedJSON = sanitizeNode(jsonDoc);

				expect(sanitizedJSON).toEqual({
					version: 1,
					type: 'doc',
					content: [
						{
							type: 'bodiedSyncBlock',
							attrs: {
								localId: 'sync-local-id',
								resourceId: 'sync-resource-id',
							},
							content: [
								{
									type: 'panel',
									attrs: {
										panelType: 'warning',
										panelIcon: null,
										panelIconId: null,
										panelIconText: null,
										panelColor: null,
									},
									content: [
										{
											type: 'paragraph',
											content: [{ type: 'text', text: 'In sync block' }],
										},
									],
								},
							],
						},
					],
				});
			});
		});
	});
});

describe('sanitizeNode', () => {
	it.each(['tableCell', 'tableHeader'])('retains a nested table in a %s on request', (type) => {
		const cell: JSONNode = {
			type,
			content: [
				{
					type: 'table',
					content: [
						{
							type: 'tableRow',
							content: [{ type: 'tableCell', content: [{ type: 'paragraph' }] }],
						},
					],
				},
			],
		};

		expect(sanitizeNode(cell, { keepNestedTables: true })).toStrictEqual(cell);
		expect(cell.content?.[0]?.type).toBe('table');
	});

	it('preserves annotation marks on populated statuses', () => {
		const annotation = {
			type: 'annotation',
			attrs: { id: 'thread', annotationType: 'inlineComment' },
		};

		expect(
			sanitizeNode({
				type: 'status',
				attrs: { text: 'In progress', color: 'blue' },
				marks: [annotation, { type: 'em' }],
			}),
		).toStrictEqual({
			type: 'status',
			attrs: { text: 'In progress', color: 'blue' },
			marks: [annotation],
		});
	});
});
