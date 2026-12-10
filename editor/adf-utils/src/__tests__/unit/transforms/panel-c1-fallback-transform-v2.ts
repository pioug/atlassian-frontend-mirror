import { createSchema, getNodesAndMarksMap } from '@atlaskit/adf-schema/create-schema';
import { Node } from '@atlaskit/editor-prosemirror/model';
import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';

import { transformContainerNodes } from '../../../transforms/depth-limited-nesting-container-nodes-transform';
import { panelC1FallbackTransformV2 } from '../../../transforms/panel-c1-fallback-transform-v2';
import type { ADFEntity } from '../../../types';

const LEGACY_CONTENT_MACRO_EXTENSION_TYPE = 'com.atlassian.confluence.migration';
const LEGACY_CONTENT_MACRO_EXTENSION_KEY = 'legacy-content';
const PANEL_C1_FALLBACK_MARKER = '__platformEditorPanelC1Fallback';

const tableNode: ADFEntity = {
	type: 'table',
	attrs: { localId: 'table-1' },
	content: [
		{
			type: 'tableRow',
			content: [
				{
					type: 'tableCell',
					attrs: {},
					content: [{ type: 'paragraph', content: [{ type: 'text', text: 'cell' }] }],
				},
			],
		},
	],
};

const expandNode: ADFEntity = {
	type: 'expand',
	attrs: { title: 'expand-1' },
	content: [{ type: 'paragraph', content: [{ type: 'text', text: 'inside expand' }] }],
};

const isLcmExtension = (node?: ADFEntity): boolean =>
	node?.type === 'extension' &&
	node?.attrs?.extensionType === LEGACY_CONTENT_MACRO_EXTENSION_TYPE &&
	node?.attrs?.extensionKey === LEGACY_CONTENT_MACRO_EXTENSION_KEY;

const getLcmWrappedNode = (node?: ADFEntity): ADFEntity | undefined =>
	node?.attrs?.parameters?.nestedContent?.content?.[0];

const panelC1WithTable: ADFEntity = {
	type: 'panel_c1',
	attrs: { panelType: 'info' },
	content: [
		{ type: 'paragraph', content: [{ type: 'text', text: 'before' }] },
		tableNode,
		{ type: 'paragraph', content: [{ type: 'text', text: 'after' }] },
	],
};

const panelC1WithoutTable: ADFEntity = {
	type: 'panel_c1',
	attrs: { panelType: 'info' },
	content: [{ type: 'paragraph', content: [{ type: 'text', text: 'just text' }] }],
};

const docWithPanelC1WithTable: ADFEntity = {
	type: 'doc',
	content: [panelC1WithTable],
};

const docWithPanelC1WithoutTable: ADFEntity = {
	type: 'doc',
	content: [panelC1WithoutTable],
};

// A plain panel containing a table wrapped in an LCM extension (the downgraded shape).
const docWithLcmWrappedTableInPanel: ADFEntity = {
	type: 'doc',
	content: [
		{
			type: 'panel',
			attrs: { panelType: 'info' },
			content: [
				{ type: 'paragraph', content: [{ type: 'text', text: 'before' }] },
				{
					type: 'extension',
					attrs: {
						extensionType: LEGACY_CONTENT_MACRO_EXTENSION_TYPE,
						extensionKey: LEGACY_CONTENT_MACRO_EXTENSION_KEY,
						layout: 'default',
						parameters: {
							nestedContent: { version: 1, type: 'doc', content: [tableNode] },
							adf: JSON.stringify({ version: 1, type: 'doc', content: [tableNode] }),
							[PANEL_C1_FALLBACK_MARKER]: true,
						},
					},
				},
				{ type: 'paragraph', content: [{ type: 'text', text: 'after' }] },
			],
		},
	],
};

// A plain panel containing a table wrapped in an unsupportedBlock (the safety-net shape).
const docWithUnsupportedBlockWrappedTableInPanel: ADFEntity = {
	type: 'doc',
	content: [
		{
			type: 'panel',
			attrs: { panelType: 'info' },
			content: [
				{ type: 'paragraph', content: [{ type: 'text', text: 'before' }] },
				{ type: 'unsupportedBlock', attrs: { originalValue: tableNode } },
				{ type: 'paragraph', content: [{ type: 'text', text: 'after' }] },
			],
		},
	],
};

// Expand-in-panel fixtures (mirrors the table-in-panel fixtures above).
const panelC1WithExpand: ADFEntity = {
	type: 'panel_c1',
	attrs: { panelType: 'info' },
	content: [
		{ type: 'paragraph', content: [{ type: 'text', text: 'before' }] },
		expandNode,
		{ type: 'paragraph', content: [{ type: 'text', text: 'after' }] },
	],
};

const docWithPanelC1WithExpand: ADFEntity = {
	type: 'doc',
	content: [panelC1WithExpand],
};

// A plain panel containing an expand wrapped in an LCM extension (the downgraded shape).
const docWithLcmWrappedExpandInPanel: ADFEntity = {
	type: 'doc',
	content: [
		{
			type: 'panel',
			attrs: { panelType: 'info' },
			content: [
				{ type: 'paragraph', content: [{ type: 'text', text: 'before' }] },
				{
					type: 'extension',
					attrs: {
						extensionType: LEGACY_CONTENT_MACRO_EXTENSION_TYPE,
						extensionKey: LEGACY_CONTENT_MACRO_EXTENSION_KEY,
						layout: 'default',
						parameters: {
							nestedContent: { version: 1, type: 'doc', content: [expandNode] },
							adf: JSON.stringify({ version: 1, type: 'doc', content: [expandNode] }),
							[PANEL_C1_FALLBACK_MARKER]: true,
						},
					},
				},
				{ type: 'paragraph', content: [{ type: 'text', text: 'after' }] },
			],
		},
	],
};

// A plain panel containing an expand wrapped in an unsupportedBlock (the safety-net shape).
const docWithUnsupportedBlockWrappedExpandInPanel: ADFEntity = {
	type: 'doc',
	content: [
		{
			type: 'panel',
			attrs: { panelType: 'info' },
			content: [
				{ type: 'paragraph', content: [{ type: 'text', text: 'before' }] },
				{ type: 'unsupportedBlock', attrs: { originalValue: expandNode } },
				{ type: 'paragraph', content: [{ type: 'text', text: 'after' }] },
			],
		},
	],
};

const paragraphOnlyDoc: ADFEntity = {
	type: 'doc',
	content: [{ type: 'paragraph', content: [{ type: 'text', text: 'plain' }] }],
};

const docWithPanelWithParagraph: ADFEntity = {
	type: 'doc',
	content: [
		{
			type: 'panel',
			attrs: { panelType: 'info' },
			content: [{ type: 'paragraph', content: [{ type: 'text', text: 'hello' }] }],
		},
	],
};

// Helper to create schemas with different node configurations.
const createSchemaWithNodes = (
	options: {
		includeExpand?: boolean;
		includeExtension?: boolean;
		includeLayout?: boolean;
		includePanelC1?: boolean;
		includeTable?: boolean;
		includeUnsupportedBlock?: boolean;
	} = {},
) => {
	const {
		includePanelC1 = false,
		includeTable = false,
		includeExpand = false,
		includeExtension = false,
		includeLayout = false,
		includeUnsupportedBlock = false,
	} = options;

	const baseNodes = ['doc', 'paragraph', 'text', 'panel'];
	const nodes = [...baseNodes];

	if (includePanelC1) {
		nodes.push('panel_c1');
	}
	if (includeTable) {
		nodes.push('table', 'tableRow', 'tableCell', 'tableHeader');
	}
	if (includeExpand) {
		nodes.push('expand', 'nestedExpand');
	}
	if (includeExtension) {
		nodes.push('extension');
	}
	if (includeLayout) {
		nodes.push('layoutSection', 'layoutColumn');
	}
	if (includeUnsupportedBlock) {
		nodes.push('unsupportedBlock');
	}

	return createSchema({ nodes });
};

describe('panelC1FallbackTransformV2', () => {
	describe('when no escape-hatch node type is available', () => {
		it('should return unchanged ADF with isTransformed false', () => {
			// Neither `extension` nor `unsupportedBlock` available.
			const schema = createSchemaWithNodes({ includeTable: true });

			const result = panelC1FallbackTransformV2(schema, docWithPanelC1WithTable);

			expect(result.isTransformed).toBe(false);
			expect(result.transformedAdf).toEqual(docWithPanelC1WithTable);
		});

		it('should still downgrade a tableless panel_c1 to a plain panel', () => {
			const schema = createSchemaWithNodes();

			const result = panelC1FallbackTransformV2(schema, docWithPanelC1WithoutTable);

			expect(result.isTransformed).toBe(true);
			expect((result.transformedAdf as ADFEntity).content?.[0]?.type).toBe('panel');
		});
	});

	describe('when panel_c1 is not supported by the schema', () => {
		it('should downgrade panel_c1 to a plain panel and wrap the table in an LCM extension', () => {
			const schema = createSchemaWithNodes({ includeExtension: true });

			const result = panelC1FallbackTransformV2(schema, docWithPanelC1WithTable);

			expect(result.isTransformed).toBe(true);
			const panel = (result.transformedAdf as ADFEntity).content?.[0];
			expect(panel?.type).toBe('panel');
			// Paragraphs preserved in place; only the table is wrapped.
			expect(panel?.content?.[0]?.type).toBe('paragraph');
			expect(isLcmExtension(panel?.content?.[1])).toBe(true);
			expect(getLcmWrappedNode(panel?.content?.[1])).toEqual(tableNode);
			expect(panel?.content?.[2]?.type).toBe('paragraph');
		});

		it('should store the wrapped table in both nestedContent and the stringified adf param', () => {
			const schema = createSchemaWithNodes({ includeExtension: true });

			const result = panelC1FallbackTransformV2(schema, docWithPanelC1WithTable);

			const lcm = (result.transformedAdf as ADFEntity).content?.[0]?.content?.[1];
			const params = lcm?.attrs?.parameters;
			expect(params?.nestedContent).toEqual({ version: 1, type: 'doc', content: [tableNode] });
			expect(JSON.parse(params?.adf)).toEqual({ version: 1, type: 'doc', content: [tableNode] });
			expect(params?.[PANEL_C1_FALLBACK_MARKER]).toBe(true);
		});

		it('should wrap the table in an LCM even when table exists in the schema', () => {
			const schema = createSchemaWithNodes({
				includeTable: true,
				includeExtension: true,
			});

			const result = panelC1FallbackTransformV2(schema, docWithPanelC1WithTable);

			expect(result.isTransformed).toBe(true);
			const panel = (result.transformedAdf as ADFEntity).content?.[0];
			expect(panel?.type).toBe('panel');
			expect(isLcmExtension(panel?.content?.[1])).toBe(true);
			expect(() => Node.fromJSON(schema, result.transformedAdf as ADFEntity)).not.toThrow();
		});

		it('should fall back to unsupportedBlock when extension is unavailable', () => {
			const schema = createSchemaWithNodes({ includeUnsupportedBlock: true });

			const result = panelC1FallbackTransformV2(schema, docWithPanelC1WithTable);

			expect(result.isTransformed).toBe(true);
			const panel = (result.transformedAdf as ADFEntity).content?.[0];
			expect(panel?.type).toBe('panel');
			expect(panel?.content?.[1]?.type).toBe('unsupportedBlock');
			expect(panel?.content?.[1]?.attrs?.originalValue).toEqual(tableNode);
			expect(() => Node.fromJSON(schema, result.transformedAdf as ADFEntity)).not.toThrow();
		});

		it('should downgrade a tableless panel_c1 to a plain panel with no wrapping', () => {
			const schema = createSchemaWithNodes({ includeExtension: true });

			const result = panelC1FallbackTransformV2(schema, docWithPanelC1WithoutTable);

			expect(result.isTransformed).toBe(true);
			const panel = (result.transformedAdf as ADFEntity).content?.[0];
			expect(panel?.type).toBe('panel');
			expect(panel?.content?.[0]?.type).toBe('paragraph');
			expect(panel?.content?.some((child) => isLcmExtension(child ?? undefined))).toBe(false);
		});
	});

	describe('when panel_c1 is supported by the schema', () => {
		it('should leave panel_c1 untouched', () => {
			const schema = createSchemaWithNodes({
				includePanelC1: true,
				includeTable: true,
				includeExtension: true,
			});

			const result = panelC1FallbackTransformV2(schema, docWithPanelC1WithTable);

			expect(result.isTransformed).toBe(false);
			expect((result.transformedAdf as ADFEntity).content?.[0]?.type).toBe('panel_c1');
		});

		it('should restore an LCM-wrapped table back into the panel (round-trip)', () => {
			const schema = createSchemaWithNodes({
				includePanelC1: true,
				includeTable: true,
				includeExtension: true,
			});

			const result = panelC1FallbackTransformV2(schema, docWithLcmWrappedTableInPanel);

			expect(result.isTransformed).toBe(true);
			const panel = (result.transformedAdf as ADFEntity).content?.[0];
			expect(panel?.content?.[1]?.type).toBe('table');
			expect(panel?.content?.[1]).toEqual(tableNode);
		});

		it('should restore an unsupportedBlock-wrapped table back into the panel (round-trip)', () => {
			const schema = createSchemaWithNodes({
				includePanelC1: true,
				includeTable: true,
				includeUnsupportedBlock: true,
			});

			const result = panelC1FallbackTransformV2(schema, docWithUnsupportedBlockWrappedTableInPanel);

			expect(result.isTransformed).toBe(true);
			const panel = (result.transformedAdf as ADFEntity).content?.[0];
			expect(panel?.content?.[1]?.type).toBe('table');
			expect(panel?.content?.[1]).toEqual(tableNode);
		});

		it('should NOT restore an LCM-wrapped table whose parent is not a panel', () => {
			const schema = createSchemaWithNodes({
				includePanelC1: true,
				includeTable: true,
				includeExtension: true,
			});
			// An LCM-wrapped table sitting directly in the doc (not inside a panel) was
			// wrapped for unrelated reasons and must be left untouched.
			const lcmNode = docWithLcmWrappedTableInPanel.content?.[0]?.content?.[1] as ADFEntity;
			const docWithLcmAtRoot: ADFEntity = {
				type: 'doc',
				content: [lcmNode],
			};

			const result = panelC1FallbackTransformV2(schema, docWithLcmAtRoot);

			expect(result.isTransformed).toBe(false);
			// The LCM is left untouched (still wrapping the table, not restored).
			expect(result.transformedAdf).toEqual(docWithLcmAtRoot);
			expect((result.transformedAdf as ADFEntity).content?.[0]?.type).toBe('extension');
		});

		it('should NOT restore an unsupportedBlock-wrapped table whose parent is not a panel', () => {
			const schema = createSchemaWithNodes({
				includePanelC1: true,
				includeTable: true,
				includeUnsupportedBlock: true,
			});
			// An unsupportedBlock-wrapped table sitting directly in the doc (not inside a
			// panel) was wrapped for unrelated reasons and must be left untouched.
			const docWithUnsupportedBlockAtRoot: ADFEntity = {
				type: 'doc',
				content: [{ type: 'unsupportedBlock', attrs: { originalValue: tableNode } }],
			};

			const result = panelC1FallbackTransformV2(schema, docWithUnsupportedBlockAtRoot);

			expect(result.isTransformed).toBe(false);
			// The unsupportedBlock is left untouched (still wrapping the table).
			expect(result.transformedAdf).toEqual(docWithUnsupportedBlockAtRoot);
			expect((result.transformedAdf as ADFEntity).content?.[0]?.type).toBe('unsupportedBlock');
		});
	});

	describe('idempotency and untouched documents', () => {
		it('should leave documents without panel_c1 unchanged', () => {
			const schema = createSchemaWithNodes({ includeExtension: true });

			const result = panelC1FallbackTransformV2(schema, paragraphOnlyDoc);

			expect(result.isTransformed).toBe(false);
		});

		it('should leave non-LCM extensions unchanged when panel_c1 is supported', () => {
			const schema = createSchemaWithNodes({
				includePanelC1: true,
				includeTable: true,
				includeExtension: true,
			});
			const docWithUnrelatedExtension: ADFEntity = {
				type: 'doc',
				content: [
					{
						type: 'panel',
						attrs: { panelType: 'info' },
						content: [
							{
								type: 'extension',
								attrs: {
									extensionType: 'com.atlassian.confluence.macro.core',
									extensionKey: 'some-other-macro',
									parameters: {},
								},
							},
						],
					},
				],
			};

			const result = panelC1FallbackTransformV2(schema, docWithUnrelatedExtension);

			expect(result.isTransformed).toBe(false);
			expect(result.transformedAdf).toBe(docWithUnrelatedExtension);
		});

		it('should leave unrelated unsupportedBlock nodes unchanged when panel_c1 is supported', () => {
			const schema = createSchemaWithNodes({
				includePanelC1: true,
				includeTable: true,
				includeUnsupportedBlock: true,
			});
			const docWithNonTableUnsupportedBlock: ADFEntity = {
				type: 'doc',
				content: [
					{
						type: 'panel',
						attrs: { panelType: 'info' },
						content: [
							{
								type: 'unsupportedBlock',
								attrs: { originalValue: { type: 'extension', attrs: { extensionKey: 'x' } } },
							},
						],
					},
				],
			};

			const result = panelC1FallbackTransformV2(schema, docWithNonTableUnsupportedBlock);

			expect(result.isTransformed).toBe(false);
			expect(result.transformedAdf).toBe(docWithNonTableUnsupportedBlock);
		});

		it('LCM downgrade output should round-trip back to the original when support returns', () => {
			const offSchema = createSchemaWithNodes({ includeExtension: true });
			const onSchema = createSchemaWithNodes({
				includePanelC1: true,
				includeTable: true,
				includeExtension: true,
			});

			const off = panelC1FallbackTransformV2(offSchema, docWithPanelC1WithTable);
			expect(off.isTransformed).toBe(true);

			// The wrapped doc is a plain panel; turning support back on restores the table
			// into that plain panel. Promotion back to panel_c1 happens later via the
			// shared container transform.
			const back = panelC1FallbackTransformV2(onSchema, off.transformedAdf as ADFEntity);
			const panel = (back.transformedAdf as ADFEntity).content?.[0];
			expect(panel?.type).toBe('panel');
			expect(panel?.content?.[1]).toEqual(tableNode);
		});
	});
});

describe('panelC1FallbackTransformV2 - expand in panel', () => {
	describe('when panel_c1 is unsupported by the schema', () => {
		it('should wrap the expand in an LCM extension when downgrading', () => {
			const schema = createSchemaWithNodes({
				includeExpand: true,
				includeExtension: true,
			});

			const result = panelC1FallbackTransformV2(schema, docWithPanelC1WithExpand);

			expect(result.isTransformed).toBe(true);
			const panel = (result.transformedAdf as ADFEntity).content?.[0];
			expect(panel?.type).toBe('panel');
			expect(isLcmExtension(panel?.content?.[1])).toBe(true);
			expect(getLcmWrappedNode(panel?.content?.[1])).toEqual(expandNode);
			expect(() => Node.fromJSON(schema, result.transformedAdf as ADFEntity)).not.toThrow();
		});

		it('should fall back to unsupportedBlock when extension is unavailable', () => {
			const schema = createSchemaWithNodes({ includeUnsupportedBlock: true });

			const result = panelC1FallbackTransformV2(schema, docWithPanelC1WithExpand);

			expect(result.isTransformed).toBe(true);
			const panel = (result.transformedAdf as ADFEntity).content?.[0];
			expect(panel?.type).toBe('panel');
			expect(panel?.content?.[1]?.type).toBe('unsupportedBlock');
			expect(panel?.content?.[1]?.attrs?.originalValue).toEqual(expandNode);
			expect(() => Node.fromJSON(schema, result.transformedAdf as ADFEntity)).not.toThrow();
		});
	});

	describe('when panel_c1 is supported by the schema', () => {
		it('should leave a panel_c1 containing an expand untouched', () => {
			const schema = createSchemaWithNodes({
				includePanelC1: true,
				includeExpand: true,
				includeExtension: true,
			});

			const result = panelC1FallbackTransformV2(schema, docWithPanelC1WithExpand);

			expect(result.isTransformed).toBe(false);
			expect((result.transformedAdf as ADFEntity).content?.[0]?.type).toBe('panel_c1');
		});

		it('should restore an LCM-wrapped expand back into the panel (round-trip)', () => {
			const schema = createSchemaWithNodes({
				includePanelC1: true,
				includeExpand: true,
				includeExtension: true,
			});

			const result = panelC1FallbackTransformV2(schema, docWithLcmWrappedExpandInPanel);

			expect(result.isTransformed).toBe(true);
			const panel = (result.transformedAdf as ADFEntity).content?.[0];
			expect(panel?.content?.[1]?.type).toBe('expand');
			expect(panel?.content?.[1]).toEqual(expandNode);
		});

		it('should restore an unsupportedBlock-wrapped expand back into the panel (round-trip)', () => {
			const schema = createSchemaWithNodes({
				includePanelC1: true,
				includeExpand: true,
				includeUnsupportedBlock: true,
			});

			const result = panelC1FallbackTransformV2(
				schema,
				docWithUnsupportedBlockWrappedExpandInPanel,
			);

			expect(result.isTransformed).toBe(true);
			const panel = (result.transformedAdf as ADFEntity).content?.[0];
			expect(panel?.content?.[1]?.type).toBe('expand');
			expect(panel?.content?.[1]).toEqual(expandNode);
		});

		it('LCM downgrade output should round-trip back to the original when support returns', () => {
			const offSchema = createSchemaWithNodes({ includeExpand: true, includeExtension: true });
			const onSchema = createSchemaWithNodes({
				includePanelC1: true,
				includeExpand: true,
				includeExtension: true,
			});

			const off = panelC1FallbackTransformV2(offSchema, docWithPanelC1WithExpand);
			expect(off.isTransformed).toBe(true);

			const back = panelC1FallbackTransformV2(onSchema, off.transformedAdf as ADFEntity);
			const panel = (back.transformedAdf as ADFEntity).content?.[0];
			expect(panel?.type).toBe('panel');
			expect(panel?.content?.[1]).toEqual(expandNode);
		});
	});
});

describe('transformContainerNodes', () => {
	const recoveryExperiment = 'platform_editor_invalid_content_recovery';
	const containerExperiment = 'platform_editor_nest_container_in_panel';
	const legacyMacroSchema = createSchema({
		nodes: [
			'doc',
			'paragraph',
			'text',
			'panel',
			'panel_c1',
			'expand',
			'nestedExpand',
			'blockquote',
			'unsupportedBlock',
		],
		customNodeSpecs: {
			panel: {
				...getNodesAndMarksMap().nodes.panel,
				content: '(block | unsupportedBlock | nestedExpand)+',
			},
		},
	});
	const legacyMacroDoc = (child: ADFEntity): ADFEntity => ({
		type: 'doc',
		content: [
			{
				type: 'panel',
				attrs: { panelType: 'info' },
				content: [
					{ type: 'paragraph', content: [{ type: 'text', text: 'before' }] },
					child,
					{ type: 'paragraph', content: [{ type: 'text', text: 'after' }] },
				],
			},
		],
	});
	const incompatibleChildren: ADFEntity[] = [
		expandNode,
		{ ...expandNode, type: 'nestedExpand' },
		{ type: 'blockquote', content: [{ type: 'paragraph' }] },
	];

	describe.each([
		{ fallback: 'table-only', mockContainerExperiment: mockExpDisabled },
		{ fallback: 'extended', mockContainerExperiment: mockExpEnabled },
	])('with the $fallback fallback transform', ({ mockContainerExperiment }) => {
		it.each(incompatibleChildren)('preserves a Legacy Content Macro panel with $type', (child) => {
			mockContainerExperiment(containerExperiment);
			mockExpEnabled(recoveryExperiment);
			const input = legacyMacroDoc(child);

			const result = transformContainerNodes(input, legacyMacroSchema);

			expect(result.isTransformed).toBe(false);
			expect(result.transformedNodeTypes).toEqual([]);
			expect(result.transformedAdf).toEqual(input);
			Node.fromJSON(legacyMacroSchema, result.transformedAdf).check();
		});
	});

	it('preserves a panel containing an unknown child for later ADF validation', () => {
		mockExpEnabled(recoveryExperiment);
		const input = legacyMacroDoc({ type: 'unknownLegacyBlock' });

		const result = transformContainerNodes(input, legacyMacroSchema);

		expect(result.isTransformed).toBe(false);
		expect(result.transformedNodeTypes).toEqual([]);
		expect(result.transformedAdf).toEqual(input);
	});

	it('keeps the existing promotion behavior in the recovery experiment control', () => {
		mockExpDisabled(recoveryExperiment);

		const result = transformContainerNodes(legacyMacroDoc(expandNode), legacyMacroSchema);

		expect(result.isTransformed).toBe(true);
		expect((result.transformedAdf as ADFEntity).content?.[0]?.type).toBe('panel_c1');
	});

	it('promotes panel nodes when the schema allows panel_c1', () => {
		mockExpEnabled(recoveryExperiment);
		const schema = createSchemaWithNodes({ includePanelC1: true, includeTable: true });

		const result = transformContainerNodes(docWithPanelWithParagraph, schema);

		expect(result.isTransformed).toBe(true);
		expect(result.transformedNodeTypes).toEqual(['panel_c1']);
		expect((result.transformedAdf as ADFEntity).content?.[0]?.type).toBe('panel_c1');
	});

	it('restores wrapped table content and re-promotes it through the shared transform', () => {
		mockExpEnabled(recoveryExperiment);
		const schema = createSchemaWithNodes({
			includeExtension: true,
			includePanelC1: true,
			includeTable: true,
		});

		const result = transformContainerNodes(docWithLcmWrappedTableInPanel, schema);
		const panel = (result.transformedAdf as ADFEntity).content?.[0];

		expect(result.isTransformed).toBe(true);
		expect(result.transformedNodeTypes).toEqual(['panel_c1']);
		expect(panel?.type).toBe('panel_c1');
		expect(panel?.content?.[1]).toEqual(tableNode);
	});

	it('downgrades unsupported panel_c1 content through the shared transform', () => {
		const schema = createSchemaWithNodes({ includeExtension: true });

		const result = transformContainerNodes(docWithPanelC1WithTable, schema);
		const panel = (result.transformedAdf as ADFEntity).content?.[0];

		expect(result.isTransformed).toBe(true);
		expect(result.transformedNodeTypes).toEqual(['panel_c1']);
		expect(panel?.type).toBe('panel');
		expect(isLcmExtension(panel ?? undefined)).toBe(false);
		expect(isLcmExtension(panel?.content?.[1])).toBe(true);
	});

	it('leaves unrelated documents unchanged when no fallback or promotion is needed', () => {
		const schema = createSchemaWithNodes({
			includeExtension: true,
			includePanelC1: true,
			includeTable: true,
		});

		const result = transformContainerNodes(paragraphOnlyDoc, schema);

		expect(result.isTransformed).toBe(false);
		expect(result.transformedNodeTypes).toEqual([]);
		expect(result.transformedAdf).toEqual(paragraphOnlyDoc);
	});
});

describe('transformContainerNodes - destination parentNodes', () => {
	const schemaWithTableAndLayout = () =>
		createSchemaWithNodes({ includePanelC1: true, includeTable: true, includeLayout: true });

	const getTopLevelNodeType = (result: { transformedAdf: ADFEntity | false }) =>
		(result.transformedAdf as ADFEntity).content?.[0]?.type;

	it('promotes a top-level panel when no destination is supplied', () => {
		const result = transformContainerNodes(docWithPanelWithParagraph, schemaWithTableAndLayout());

		expect(result.isTransformed).toBe(true);
		expect(getTopLevelNodeType(result)).toBe('panel_c1');
	});

	it('promotes a top-level panel when the destination is the document root', () => {
		const result = transformContainerNodes(docWithPanelWithParagraph, schemaWithTableAndLayout(), {
			parentNodes: ['doc'],
		});

		expect(result.isTransformed).toBe(true);
		expect(getTopLevelNodeType(result)).toBe('panel_c1');
	});

	it('leaves a top-level panel alone when the destination is a table cell', () => {
		const result = transformContainerNodes(docWithPanelWithParagraph, schemaWithTableAndLayout(), {
			parentNodes: ['doc', 'table', 'tableRow', 'tableCell'],
		});

		expect(result.isTransformed).toBe(false);
		expect(result.transformedNodeTypes).toEqual([]);
		expect(getTopLevelNodeType(result)).toBe('panel');
	});

	it('ignores trailing ancestors that cannot hold a panel', () => {
		// An `insertNodeAfter` selection sits inside a paragraph; the panel still lands in
		// the table cell that paragraph belongs to.
		const result = transformContainerNodes(docWithPanelWithParagraph, schemaWithTableAndLayout(), {
			parentNodes: ['doc', 'table', 'tableRow', 'tableCell', 'paragraph'],
		});

		expect(result.isTransformed).toBe(false);
		expect(getTopLevelNodeType(result)).toBe('panel');
	});

	it('promotes a top-level panel when the destination is a layout column', () => {
		const result = transformContainerNodes(docWithPanelWithParagraph, schemaWithTableAndLayout(), {
			parentNodes: ['doc', 'layoutSection', 'layoutColumn'],
		});

		expect(result.isTransformed).toBe(true);
		expect(getTopLevelNodeType(result)).toBe('panel_c1');
	});

	it('falls back to the traversed parent when no supplied ancestor can hold a panel', () => {
		const result = transformContainerNodes(docWithPanelWithParagraph, schemaWithTableAndLayout(), {
			parentNodes: ['doc', 'nodeTypeNotInSchema'],
		});

		expect(result.isTransformed).toBe(true);
		expect(getTopLevelNodeType(result)).toBe('panel_c1');
	});

	it('only substitutes the destination for top-level nodes', () => {
		const docWithPanelInLayout: ADFEntity = {
			type: 'doc',
			content: [
				{
					type: 'layoutSection',
					content: [
						{
							type: 'layoutColumn',
							attrs: { width: 100 },
							content: [
								{
									type: 'panel',
									attrs: { panelType: 'info' },
									content: [{ type: 'paragraph', content: [{ type: 'text', text: 'hello' }] }],
								},
							],
						},
					],
				},
			],
		};

		const result = transformContainerNodes(docWithPanelInLayout, schemaWithTableAndLayout(), {
			parentNodes: ['doc', 'table', 'tableRow', 'tableCell'],
		});
		const nestedPanel = (result.transformedAdf as ADFEntity).content?.[0]?.content?.[0]
			?.content?.[0];

		expect(result.isTransformed).toBe(true);
		expect(nestedPanel?.type).toBe('panel_c1');
	});
});
