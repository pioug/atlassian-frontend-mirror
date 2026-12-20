import { fromHTML, toHTML } from '@af/adf-test-helpers/src/adf-schema/html-helpers';
import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';
import { wasExperimentExposed } from '@atlassian/experiment-test-utils/was-experiment-exposed';

import { createSchema } from '../../../../schema/create-schema';
import type { TableAttributes, CellAttributes } from '../../../../schema/nodes/tableNodes';
import {
	table,
	tableCell,
	tableHeader,
	tableRow,
	tableWithNestedTable,
	tableCellWithNestedTable,
	tableHeaderWithNestedTable,
	tableRowWithNestedTable,
	tableCellWithNestedTableStage0,
	tableHeaderWithNestedTableStage0,
	setGlobalTheme,
} from '../../../../schema/nodes/tableNodes';
import { uuid } from '../../../../utils/uuid';
import { normalizeNodeSpec } from '../../_utils';
import {
	ATTRIBUTES_PARSE_DEFAULTS,
	ATTRIBUTES_PARSE_DEFAULT_DISPLAY_MODE,
	ATTRIBUTES_PARSE_FIXED_DISPLAY_MODE,
	ATTRIBUTES_PARSE_NUMBERED_COLUMNS,
	ATTRIBUTES_PARSE_WIDTH,
	ATTRIBUTES_PARSE_WIDE_LAYOUT,
	ATTRIBUTES_PARSE_FULLWIDTH_LAYOUT,
	ATTRIBUTES_PARSE_CENTER_LAYOUT,
	ATTRIBUTES_PARSE_ALIGN_START_LAYOUT,
	ATTRIBUTES_PARSE_ALIGN_END_LAYOUT,
	HTML_PARSE_EDITOR_2x2,
	HTML_PARSE_EDITOR_2x2_WITH_HEADER_COLUMN,
	HTML_PARSE_EDITOR_2x1_ONLY_HEADERS,
	HTML_PARSE_EDITOR_2x1_PARTIAL_CELL_SELECTION,
	HTML_PARSE_EDITOR_1x2_PARTIAL_HEADER_CELL,
	HTML_PARSE_EDITOR_P_TABLE_P_RANGE,
	HTML_PARSE_EDITOR_P_PARTIAL_TABLE,
	HTML_PARSE_RENDERER_FULL_TABLE_2x2_NO_HEADERS,
	HTML_PARSE_RENDERER_FULL_TABLE_2x2_HEADER_COLUMN,
	HTML_PARSE_RENDERER_FULL_TABLE_2x2_HEADER_ROW,
	HTML_PARSE_RENDERER_FULL_2x1_TABLE_ONLY_HEADERS,
	HTML_PARSE_RENDERER_PARTIAL_TABLE_2x1_CELL_SELECTION,
	HTML_PARSE_RENDERER_PARTIAL_TABLE_2x1_HEADER_CELL_SELECTION,
	HTML_PARSE_RENDERER_P_TABLE_P_SELECTION_RANGE,
	HTML_PARSE_RENDERER_P_PARTIAL_TABLE_SELECTION_RANGE,
	HTML_PARSE_GOOGLE_SHEETS_DATA_CELLS,
	ATTRIBUTES_PARSE_ALIGN_END_LAYOUT_NESTED_TABLE,
	ATTRIBUTES_PARSE_ALIGN_START_LAYOUT_NESTED_TABLE,
	ATTRIBUTES_PARSE_CENTER_LAYOUT_NESTED_TABLE,
	ATTRIBUTES_PARSE_DEFAULTS_NESTED_TABLE,
	ATTRIBUTES_PARSE_FULLWIDTH_LAYOUT_NESTED_TABLE,
	ATTRIBUTES_PARSE_NUMBERED_COLUMNS_NESTED_TABLE,
	ATTRIBUTES_PARSE_WIDE_LAYOUT_NESTED_TABLE,
	ATTRIBUTES_PARSE_WIDTH_NESTED_TABLE,
	HTML_PARSE_EDITOR_2x2_NESTED_TABLE,
	HTML_PARSE_EDITOR_2x2_WITH_HEADER_COLUMN_NESTED_TABLE,
	HTML_PARSE_EDITOR_2x1_ONLY_HEADERS_NESTED_TABLE,
	HTML_PARSE_EDITOR_2x1_PARTIAL_CELL_SELECTION_NESTED_TABLE,
	HTML_PARSE_EDITOR_1x2_PARTIAL_HEADER_CELL_NESTED_TABLE,
	HTML_PARSE_EDITOR_P_TABLE_P_RANGE_NESTED_TABLE,
	HTML_PARSE_EDITOR_P_PARTIAL_TABLE_NESTED_TABLE,
} from './_consts';

const makeSchema = () =>
	createSchema({
		nodes: ['doc', 'paragraph', 'text', 'table', 'tableRow', 'tableCell', 'tableHeader'],
		marks: ['fragment', 'unsupportedMark', 'unsupportedNodeAttribute'],
		customNodeSpecs: {
			table: tableWithNestedTable,
			tableRow: tableRowWithNestedTable,
			// Use the localId-generating cell specs so assertions cover localId behaviour.
			tableCell: tableCellWithNestedTableStage0,
			tableHeader: tableHeaderWithNestedTableStage0,
		},
	});

const makeSchemaWithFontSize = () =>
	createSchema({
		nodes: ['doc', 'paragraph', 'text', 'table', 'tableRow', 'tableCell', 'tableHeader'],
		marks: [
			'fontSize',
			'alignment',
			'indentation',
			'fragment',
			'unsupportedMark',
			'unsupportedNodeAttribute',
		],
		customNodeSpecs: {
			table: tableWithNestedTable,
			tableRow: tableRowWithNestedTable,
			// Use the localId-generating cell specs so assertions cover localId behaviour.
			tableCell: tableCellWithNestedTableStage0,
			tableHeader: tableHeaderWithNestedTableStage0,
		},
	});

const TABLE_LOCAL_ID = 'test-table-local-id';
const packageName = process.env.npm_package_name as string;

describe(`${packageName}/schema table node`, () => {
	beforeAll(() => {
		uuid.setStatic(TABLE_LOCAL_ID);
	});

	afterAll(() => {
		uuid.setStatic(false);
	});

	const schema = makeSchema();

	describe('node spec', () => {
		it('should return correct table node spec', () => {
			expect(table).toStrictEqual({
				attrs: {
					__autoSize: {
						default: false,
					},
					displayMode: {
						default: null,
					},
					isNumberColumnEnabled: {
						default: false,
					},
					layout: {
						default: 'default',
					},
					localId: {
						default: '',
					},
					width: {
						default: null,
					},
				},
				content: 'tableRow+',
				group: 'block',
				isolating: true,
				marks: 'unsupportedMark unsupportedNodeAttribute',
				parseDOM: [
					{
						getAttrs: expect.anything(),
						tag: 'table',
					},
				],
				selectable: true,
				tableRole: 'table',
				toDOM: expect.anything(),
			});
		});

		it('should return correct tableCell node spec', () => {
			// @DSLCompatibilityException
			// marks is in different order comparing with original marks
			expect(normalizeNodeSpec(tableCell)).toStrictEqual(
				normalizeNodeSpec({
					attrs: {
						background: {
							default: null,
						},
						colspan: {
							default: 1,
						},
						colwidth: {
							default: null,
						},
						rowspan: {
							default: 1,
						},
						localId: {
							default: null,
						},
						valign: {
							default: null,
						},
					},
					content:
						'(paragraph | panel | blockquote | orderedList | bulletList | rule | bodiedRule | heading | codeBlock | mediaSingle | mediaGroup | decisionList | taskList | blockCard | embedCard | extension | nestedExpand | unsupportedBlock)+',
					isolating: true,
					marks:
						'alignment fontSize dataConsumer fragment unsupportedMark unsupportedNodeAttribute annotation',
					parseDOM: [
						{
							ignore: true,
							tag: '.ak-renderer-table-number-column',
						},
						{
							getAttrs: expect.anything(),
							tag: 'td',
						},
					],
					selectable: false,
					tableRole: 'cell',
					toDOM: expect.anything(),
				}),
			);
		});

		it('should return correct tableHeader node spec', () => {
			// @DSLCompatibilityException
			// marks is in different order comparing with original marks
			expect(normalizeNodeSpec(tableHeader)).toStrictEqual(
				normalizeNodeSpec({
					attrs: {
						background: {
							default: null,
						},
						colspan: {
							default: 1,
						},
						colwidth: {
							default: null,
						},
						rowspan: {
							default: 1,
						},
						localId: {
							default: null,
						},
						valign: {
							default: null,
						},
					},
					content:
						'(paragraph | panel | blockquote | orderedList | bulletList | rule | bodiedRule | heading | codeBlock | mediaSingle | mediaGroup | decisionList | taskList | blockCard | embedCard | extension | nestedExpand)+',
					isolating: true,
					marks:
						'alignment fontSize dataConsumer fragment unsupportedMark unsupportedNodeAttribute annotation',
					parseDOM: [
						{
							getAttrs: expect.anything(),
							tag: 'th',
						},
					],
					selectable: false,
					tableRole: 'header_cell',
					toDOM: expect.anything(),
				}),
			);
		});

		it('should return correct tableRow node spec', () => {
			expect(tableRow).toStrictEqual({
				content: '(tableCell | tableHeader)+',
				marks: 'unsupportedMark unsupportedNodeAttribute',
				parseDOM: [
					{
						tag: 'tr',
					},
				],
				selectable: false,
				tableRole: 'row',
				toDOM: expect.anything(),
				attrs: {
					localId: {
						default: null,
					},
				},
			});
		});

		it('should return correct table with_nested_table variant node spec', () => {
			expect(tableWithNestedTable).toStrictEqual({
				attrs: {
					__autoSize: {
						default: false,
					},
					displayMode: {
						default: null,
					},
					isNumberColumnEnabled: {
						default: false,
					},
					layout: {
						default: 'default',
					},
					localId: {
						default: '',
					},
					width: {
						default: null,
					},
				},
				content: 'tableRow+',
				group: 'block',
				isolating: true,
				marks: 'unsupportedMark unsupportedNodeAttribute',
				parseDOM: [
					{
						getAttrs: expect.anything(),
						tag: 'table',
					},
				],
				selectable: true,
				tableRole: 'table',
				toDOM: expect.anything(),
			});
		});

		it('should return correct tableCell with_nested_table variant node spec', () => {
			// @DSLCompatibilityException
			// marks is in different order comparing with original marks
			expect(normalizeNodeSpec(tableCellWithNestedTable)).toStrictEqual(
				normalizeNodeSpec({
					attrs: {
						background: {
							default: null,
						},
						colspan: {
							default: 1,
						},
						colwidth: {
							default: null,
						},
						rowspan: {
							default: 1,
						},
						localId: {
							default: null,
						},
						valign: {
							default: null,
						},
					},
					content:
						'(paragraph | panel | blockquote | orderedList | bulletList | rule | bodiedRule | heading | codeBlock | mediaSingle | mediaGroup | decisionList | taskList | blockCard | embedCard | extension | nestedExpand | unsupportedBlock | table)+',
					isolating: true,
					marks:
						'alignment fontSize dataConsumer fragment unsupportedMark unsupportedNodeAttribute annotation',
					parseDOM: [
						{
							ignore: true,
							tag: '.ak-renderer-table-number-column',
						},
						{
							getAttrs: expect.anything(),
							tag: 'td',
						},
					],
					selectable: false,
					tableRole: 'cell',
					toDOM: expect.anything(),
				}),
			);
		});

		it('should return correct tableHeader with_nested_table variant node spec', () => {
			// @DSLCompatibilityException
			// marks is in different order comparing with original marks
			expect(normalizeNodeSpec(tableHeaderWithNestedTable)).toStrictEqual(
				normalizeNodeSpec({
					attrs: {
						background: {
							default: null,
						},
						colspan: {
							default: 1,
						},
						colwidth: {
							default: null,
						},
						rowspan: {
							default: 1,
						},
						localId: {
							default: null,
						},
						valign: {
							default: null,
						},
					},
					content:
						'(paragraph | panel | blockquote | orderedList | bulletList | rule | bodiedRule | heading | codeBlock | mediaSingle | mediaGroup | decisionList | taskList | blockCard | embedCard | extension | nestedExpand | table)+',
					isolating: true,
					marks:
						'alignment fontSize dataConsumer fragment unsupportedMark unsupportedNodeAttribute annotation',
					parseDOM: [
						{
							getAttrs: expect.anything(),
							tag: 'th',
						},
					],
					selectable: false,
					tableRole: 'header_cell',
					toDOM: expect.anything(),
				}),
			);
		});

		it('should return correct tableRow with_nested_table variant node spec', () => {
			expect(tableRowWithNestedTable).toStrictEqual({
				content: '(tableCell | tableHeader)+',
				marks: 'unsupportedMark unsupportedNodeAttribute',
				parseDOM: [
					{
						tag: 'tr',
					},
				],
				selectable: false,
				tableRole: 'row',
				toDOM: expect.anything(),
				attrs: {
					localId: {
						default: null,
					},
				},
			});
		});
	});

	it('should have isolating property to be true', () => {
		expect(schema.nodes.table.spec.isolating).toEqual(true);
	});
	it('should have selectable property to be true', () => {
		expect(schema.nodes.table.spec.selectable).toEqual(true);
	});

	describe('parse attributes', () => {
		it('should parse with defaults if missing', () => {
			const doc = fromHTML(ATTRIBUTES_PARSE_DEFAULTS, schema);

			const parsedTable = doc.firstChild!;
			expect(parsedTable.type.spec).toEqual(table);
			expect(parsedTable.attrs).toEqual({
				__autoSize: false,
				isNumberColumnEnabled: false,
				layout: 'default',
				localId: TABLE_LOCAL_ID,
				width: null,
				displayMode: null,
			});
		});

		it('should parse numbered columns', () => {
			const doc = fromHTML(ATTRIBUTES_PARSE_NUMBERED_COLUMNS, schema);

			const parsedTable = doc.firstChild!;
			expect(parsedTable.type.spec).toEqual(table);
			expect(parsedTable.attrs).toEqual({
				__autoSize: false,
				isNumberColumnEnabled: true,
				layout: 'default',
				localId: TABLE_LOCAL_ID,
				width: null,
				displayMode: null,
			});
		});

		it('should parse table with width', () => {
			const doc = fromHTML(ATTRIBUTES_PARSE_WIDTH, schema);

			const parsedTable = doc.firstChild!;
			expect(parsedTable.type.spec).toEqual(table);
			expect(parsedTable.attrs).toEqual({
				__autoSize: false,
				isNumberColumnEnabled: false,
				layout: 'default',
				localId: TABLE_LOCAL_ID,
				width: 900,
				displayMode: null,
			});
		});

		it('should parse wide layout', () => {
			const doc = fromHTML(ATTRIBUTES_PARSE_WIDE_LAYOUT, schema);

			const parsedTable = doc.firstChild!;
			expect(parsedTable.type.spec).toEqual(table);
			expect(parsedTable.attrs).toEqual({
				__autoSize: false,
				isNumberColumnEnabled: false,
				layout: 'wide',
				localId: TABLE_LOCAL_ID,
				width: null,
				displayMode: null,
			});
		});

		it('should parse full-width layout', () => {
			const doc = fromHTML(ATTRIBUTES_PARSE_FULLWIDTH_LAYOUT, schema);

			const parsedTable = doc.firstChild!;
			expect(parsedTable.type.spec).toEqual(table);
			expect(parsedTable.attrs).toEqual({
				__autoSize: false,
				isNumberColumnEnabled: false,
				layout: 'full-width',
				localId: TABLE_LOCAL_ID,
				width: null,
				displayMode: null,
			});
		});
		it('should parse center layout', () => {
			const doc = fromHTML(ATTRIBUTES_PARSE_CENTER_LAYOUT, schema);

			const parsedTable = doc.firstChild!;
			expect(parsedTable.type.spec).toEqual(table);
			expect(parsedTable.attrs).toEqual({
				__autoSize: false,
				isNumberColumnEnabled: false,
				layout: 'center',
				localId: TABLE_LOCAL_ID,
				width: null,
				displayMode: null,
			});
		});
		it('should parse align-start layout', () => {
			const doc = fromHTML(ATTRIBUTES_PARSE_ALIGN_START_LAYOUT, schema);

			const parsedTable = doc.firstChild!;
			expect(parsedTable.type.spec).toEqual(table);
			expect(parsedTable.attrs).toEqual({
				__autoSize: false,
				isNumberColumnEnabled: false,
				layout: 'align-start',
				localId: TABLE_LOCAL_ID,
				width: null,
				displayMode: null,
			});
		});
		it('should parse align-end layout', () => {
			const doc = fromHTML(ATTRIBUTES_PARSE_ALIGN_END_LAYOUT, schema);

			const parsedTable = doc.firstChild!;
			expect(parsedTable.type.spec).toEqual(table);
			expect(parsedTable.attrs).toEqual({
				__autoSize: false,
				isNumberColumnEnabled: false,
				layout: 'align-end',
				localId: TABLE_LOCAL_ID,
				width: null,
				displayMode: null,
			});
		});
	});

	describe('parse attributes - with nested tables', () => {
		it('should parse with defaults if missing', () => {
			const doc = fromHTML(ATTRIBUTES_PARSE_DEFAULTS_NESTED_TABLE, schema);

			const parsedNestedTable = doc.firstChild!.firstChild!.firstChild!.firstChild!;
			expect(parsedNestedTable.type.spec).toEqual(table);
			expect(parsedNestedTable.attrs).toEqual({
				__autoSize: false,
				isNumberColumnEnabled: false,
				layout: 'default',
				localId: TABLE_LOCAL_ID,
				width: null,
				displayMode: null,
			});
		});

		it('should parse numbered columns', () => {
			const doc = fromHTML(ATTRIBUTES_PARSE_NUMBERED_COLUMNS_NESTED_TABLE, schema);

			const parsedNestedTable = doc.firstChild!.firstChild!.firstChild!.firstChild!;
			expect(parsedNestedTable.type.spec).toEqual(table);
			expect(parsedNestedTable.attrs).toEqual({
				__autoSize: false,
				isNumberColumnEnabled: true,
				layout: 'default',
				localId: TABLE_LOCAL_ID,
				width: null,
				displayMode: null,
			});
		});

		it('should parse table with width', () => {
			const doc = fromHTML(ATTRIBUTES_PARSE_WIDTH_NESTED_TABLE, schema);

			const parsedNestedTable = doc.firstChild!.firstChild!.firstChild!.firstChild!;
			expect(parsedNestedTable.type.spec).toEqual(table);
			expect(parsedNestedTable.attrs).toEqual({
				__autoSize: false,
				isNumberColumnEnabled: false,
				layout: 'default',
				localId: TABLE_LOCAL_ID,
				width: 900,
				displayMode: null,
			});
		});

		it('should parse wide layout', () => {
			const doc = fromHTML(ATTRIBUTES_PARSE_WIDE_LAYOUT_NESTED_TABLE, schema);

			const nestedParsedTable = doc.firstChild!.firstChild!.firstChild!.firstChild!;
			expect(nestedParsedTable.type.spec).toEqual(table);
			expect(nestedParsedTable.attrs).toEqual({
				__autoSize: false,
				isNumberColumnEnabled: false,
				layout: 'wide',
				localId: TABLE_LOCAL_ID,
				width: null,
				displayMode: null,
			});
		});

		it('should parse full-width layout', () => {
			const doc = fromHTML(ATTRIBUTES_PARSE_FULLWIDTH_LAYOUT_NESTED_TABLE, schema);

			const nestedParsedTable = doc.firstChild!.firstChild!.firstChild!.firstChild!;
			expect(nestedParsedTable.type.spec).toEqual(table);
			expect(nestedParsedTable.attrs).toEqual({
				__autoSize: false,
				isNumberColumnEnabled: false,
				layout: 'full-width',
				localId: TABLE_LOCAL_ID,
				width: null,
				displayMode: null,
			});
		});

		it('should parse center layout', () => {
			const doc = fromHTML(ATTRIBUTES_PARSE_CENTER_LAYOUT_NESTED_TABLE, schema);

			const nestedParsedTable = doc.firstChild!.firstChild!.firstChild!.firstChild!;
			expect(nestedParsedTable.type.spec).toEqual(table);
			expect(nestedParsedTable.attrs).toEqual({
				__autoSize: false,
				isNumberColumnEnabled: false,
				layout: 'center',
				localId: TABLE_LOCAL_ID,
				width: null,
				displayMode: null,
			});
		});

		it('should parse align-start layout', () => {
			const doc = fromHTML(ATTRIBUTES_PARSE_ALIGN_START_LAYOUT_NESTED_TABLE, schema);

			const nestedParsedTable = doc.firstChild!.firstChild!.firstChild!.firstChild!;

			expect(nestedParsedTable.type.spec).toEqual(table);
			expect(nestedParsedTable.attrs).toEqual({
				__autoSize: false,
				isNumberColumnEnabled: false,
				layout: 'align-start',
				localId: TABLE_LOCAL_ID,
				width: null,
				displayMode: null,
			});
		});

		it('should parse align-end layout', () => {
			const doc = fromHTML(ATTRIBUTES_PARSE_ALIGN_END_LAYOUT_NESTED_TABLE, schema);

			const nestedParsedTable = doc.firstChild!.firstChild!.firstChild!.firstChild!;

			expect(nestedParsedTable.type.spec).toEqual(table);
			expect(nestedParsedTable.attrs).toEqual({
				__autoSize: false,
				isNumberColumnEnabled: false,
				layout: 'align-end',
				localId: TABLE_LOCAL_ID,
				width: null,
				displayMode: null,
			});
		});
	});

	it('should parse default displayMode', () => {
		const doc = fromHTML(ATTRIBUTES_PARSE_DEFAULT_DISPLAY_MODE, schema);

		const parsedTable = doc.firstChild!;
		expect(parsedTable.type.spec).toEqual(table);
		expect(parsedTable.attrs).toEqual({
			__autoSize: false,
			isNumberColumnEnabled: false,
			layout: 'default',
			localId: TABLE_LOCAL_ID,
			width: null,
			displayMode: 'default',
		});
	});

	it('should parse fixed displayMode', () => {
		const doc = fromHTML(ATTRIBUTES_PARSE_FIXED_DISPLAY_MODE, schema);

		const parsedTable = doc.firstChild!;
		expect(parsedTable.type.spec).toEqual(table);
		expect(parsedTable.attrs).toEqual({
			__autoSize: false,
			isNumberColumnEnabled: false,
			layout: 'default',
			localId: TABLE_LOCAL_ID,
			width: null,
			displayMode: 'fixed',
		});
	});

	describe('parse from HTML/clipboard', () => {
		describe('parse from editor encoded HTML', () => {
			it('should parse from 2x2 table selection', () => {
				const doc = fromHTML(HTML_PARSE_EDITOR_2x2, schema);

				const parsedTable = doc.firstChild!;
				// type
				expect(parsedTable.type.spec).toEqual(table);
				// structure
				expect(parsedTable.toString()).toEqual(
					'table(tableRow(tableHeader(paragraph("A")), tableHeader(paragraph("B"))), tableRow(tableCell(paragraph("1")), tableCell(paragraph("2"))))',
				);
				// attributes
				expect(parsedTable.attrs).toEqual({
					__autoSize: false,
					isNumberColumnEnabled: false,
					layout: 'default',
					localId: TABLE_LOCAL_ID,
					width: null,
					displayMode: null,
				});
			});

			it('should parse from 2x2 table selection with header column', () => {
				const doc = fromHTML(HTML_PARSE_EDITOR_2x2_WITH_HEADER_COLUMN, schema);

				const parsedTable = doc.firstChild!;
				expect(parsedTable.type.spec).toEqual(table);
				expect(parsedTable.toString()).toEqual(
					'table(tableRow(tableHeader(paragraph("A")), tableCell(paragraph("B"))), tableRow(tableHeader(paragraph("1")), tableCell(paragraph("2"))))',
				);
			});

			it('should parse partial selection from 2x1 table header selection', () => {
				const doc = fromHTML(HTML_PARSE_EDITOR_2x1_ONLY_HEADERS, schema);

				const parsedTable = doc.firstChild!;
				expect(parsedTable.type.spec).toEqual(table);
				expect(parsedTable.toString()).toEqual(
					'table(tableRow(tableHeader(paragraph("A")), tableHeader(paragraph("B"))))',
				);
			});

			it('should parse partial selection from 2x1 table cell selection', () => {
				const doc = fromHTML(HTML_PARSE_EDITOR_2x1_PARTIAL_CELL_SELECTION, schema);

				const parsedTable = doc.firstChild!;
				expect(parsedTable.type.spec).toEqual(table);
				expect(parsedTable.toString()).toEqual(
					'table(tableRow(tableCell(paragraph("1")), tableCell(paragraph("2"))))',
				);
			});

			it('should parse partial selection from 1x2 table header/cell selection', () => {
				const doc = fromHTML(HTML_PARSE_EDITOR_1x2_PARTIAL_HEADER_CELL, schema);

				const parsedTable = doc.firstChild!;
				expect(parsedTable.type.spec).toEqual(table);
				expect(parsedTable.toString()).toEqual(
					'table(tableRow(tableHeader(paragraph("B"))), tableRow(tableCell(paragraph("2"))))',
				);
			});

			it('should parse paragraph/table/paragraph from range selection', () => {
				const doc = fromHTML(HTML_PARSE_EDITOR_P_TABLE_P_RANGE, schema);

				const parsedTable = doc.child(1)!;
				expect(parsedTable.type.spec).toEqual(table);
				expect(parsedTable.toString()).toEqual(
					'table(tableRow(tableHeader(paragraph("A")), tableHeader(paragraph("B"))), tableRow(tableCell(paragraph("1")), tableCell(paragraph("2"))))',
				);
			});

			it('should parse paragraph and partial table selection from range selection', () => {
				const doc = fromHTML(HTML_PARSE_EDITOR_P_PARTIAL_TABLE, schema);

				const parsedTable = doc.child(1)!;
				expect(parsedTable.type.spec).toEqual(table);
				expect(parsedTable.toString()).toEqual(
					'table(tableRow(tableHeader(paragraph("A")), tableHeader(paragraph("B"))), tableRow(tableCell(paragraph("1"))))',
				);
				expect(parsedTable.attrs).toEqual({
					__autoSize: false,
					isNumberColumnEnabled: false,
					layout: 'full-width',
					localId: TABLE_LOCAL_ID,
					width: null,
					displayMode: null,
				});
			});
		});

		describe('parse from editor encoded HTML - with nested tables', () => {
			it('should parse from 2x2 table selection', () => {
				const doc = fromHTML(HTML_PARSE_EDITOR_2x2_NESTED_TABLE, schema);

				const nestedParsedTable = doc.firstChild!.firstChild!.firstChild!.firstChild!;
				// type
				expect(nestedParsedTable.type.spec).toEqual(table);
				// structure
				expect(nestedParsedTable.toString()).toEqual(
					'table(tableRow(tableHeader(paragraph("A")), tableHeader(paragraph("B"))), tableRow(tableCell(paragraph("1")), tableCell(paragraph("2"))))',
				);
				// attributes
				expect(nestedParsedTable.attrs).toEqual({
					__autoSize: false,
					isNumberColumnEnabled: false,
					layout: 'default',
					localId: TABLE_LOCAL_ID,
					width: null,
					displayMode: null,
				});
			});

			it('should parse from 2x2 table selection with header column', () => {
				const doc = fromHTML(HTML_PARSE_EDITOR_2x2_WITH_HEADER_COLUMN_NESTED_TABLE, schema);

				const nestedParsedTable = doc.firstChild!.firstChild!.firstChild!.firstChild!;
				expect(nestedParsedTable.type.spec).toEqual(table);
				expect(nestedParsedTable.toString()).toEqual(
					'table(tableRow(tableHeader(paragraph("A")), tableCell(paragraph("B"))), tableRow(tableHeader(paragraph("1")), tableCell(paragraph("2"))))',
				);
			});

			it('should parse partial selection from 2x1 table header selection', () => {
				const doc = fromHTML(HTML_PARSE_EDITOR_2x1_ONLY_HEADERS_NESTED_TABLE, schema);

				const nestedParsedTable = doc.firstChild!.firstChild!.firstChild!.firstChild!;
				expect(nestedParsedTable.type.spec).toEqual(table);
				expect(nestedParsedTable.toString()).toEqual(
					'table(tableRow(tableHeader(paragraph("A")), tableHeader(paragraph("B"))))',
				);
			});

			it('should parse partial selection from 2x1 table cell selection', () => {
				const doc = fromHTML(HTML_PARSE_EDITOR_2x1_PARTIAL_CELL_SELECTION_NESTED_TABLE, schema);

				const parsedNestedTable = doc.firstChild!.firstChild!.firstChild!.firstChild!;
				expect(parsedNestedTable.type.spec).toEqual(table);
				expect(parsedNestedTable.toString()).toEqual(
					'table(tableRow(tableCell(paragraph("1")), tableCell(paragraph("2"))))',
				);
			});

			it('should parse partial selection from 1x2 table header/cell selection', () => {
				const doc = fromHTML(HTML_PARSE_EDITOR_1x2_PARTIAL_HEADER_CELL_NESTED_TABLE, schema);

				const parsedNestedTable = doc.firstChild!.firstChild!.firstChild!.firstChild!;
				expect(parsedNestedTable.type.spec).toEqual(table);
				expect(parsedNestedTable.toString()).toEqual(
					'table(tableRow(tableHeader(paragraph("B"))), tableRow(tableCell(paragraph("2"))))',
				);
			});

			it('should parse paragraph/table/paragraph from range selection', () => {
				const doc = fromHTML(HTML_PARSE_EDITOR_P_TABLE_P_RANGE_NESTED_TABLE, schema);

				const parsedNestedTable = doc.child(1).firstChild!.firstChild!.firstChild!;
				expect(parsedNestedTable.type.spec).toEqual(table);
				expect(parsedNestedTable.toString()).toEqual(
					'table(tableRow(tableHeader(paragraph("A")), tableHeader(paragraph("B"))), tableRow(tableCell(paragraph("1")), tableCell(paragraph("2"))))',
				);
			});

			it('should parse paragraph and partial table selection from range selection', () => {
				const doc = fromHTML(HTML_PARSE_EDITOR_P_PARTIAL_TABLE_NESTED_TABLE, schema);

				const parsedNestedTable = doc.child(1).firstChild!.firstChild!.firstChild!;
				expect(parsedNestedTable.type.spec).toEqual(table);
				expect(parsedNestedTable.toString()).toEqual(
					'table(tableRow(tableHeader(paragraph("A")), tableHeader(paragraph("B"))), tableRow(tableCell(paragraph("1"))))',
				);
				expect(parsedNestedTable.attrs).toEqual({
					__autoSize: false,
					isNumberColumnEnabled: false,
					layout: 'full-width',
					localId: TABLE_LOCAL_ID,
					width: null,
					displayMode: null,
				});
			});
		});

		/*
		 * Scenarios
		 * - a full 2x2 table selection (no headers)
		 * - a full 2x2 table selection (with column headers)
		 * - a full 2x2 table selection (with row headers)
		 * - a full 2x1 table selection (only headers)
		 * - a partial 2x1 cell selection
		 * - a partial 2x1 header/cell selection
		 * - a paragraph/full table/p selection range
		 * - a paragraph/partial table selection range
		 */
		describe('parse from renderer encoded HTML', () => {
			it('should parse a full 2x2 table selection (no headers)', () => {
				const doc = fromHTML(HTML_PARSE_RENDERER_FULL_TABLE_2x2_NO_HEADERS, schema);

				const parsedTable = doc.firstChild!;
				// type
				expect(parsedTable.type.spec).toEqual(table);
				// structure
				expect(parsedTable.toString()).toEqual(
					'table(tableRow(tableCell(paragraph("A")), tableCell(paragraph("B"))), tableRow(tableCell(paragraph("C")), tableCell(paragraph("D"))))',
				);
				// attributes
				expect(parsedTable.attrs).toEqual({
					__autoSize: false,
					isNumberColumnEnabled: false,
					layout: 'default',
					localId: TABLE_LOCAL_ID,
					width: null,
					displayMode: null,
				});
			});

			it('should parse a full 2x2 table selection (with header column)', () => {
				const doc = fromHTML(HTML_PARSE_RENDERER_FULL_TABLE_2x2_HEADER_COLUMN, schema);

				const parsedTable = doc.firstChild!;
				// type
				expect(parsedTable.type.spec).toEqual(table);
				// structure
				expect(parsedTable.toString()).toEqual(
					'table(tableRow(tableHeader(paragraph("A")), tableCell(paragraph("B"))), tableRow(tableHeader(paragraph("C")), tableCell(paragraph("D"))))',
				);
				// attributes
				expect(parsedTable.attrs).toEqual({
					__autoSize: false,
					isNumberColumnEnabled: false,
					layout: 'default',
					localId: TABLE_LOCAL_ID,
					width: null,
					displayMode: null,
				});
			});

			it('should parse a full 2x2 table selection (with header row)', () => {
				const doc = fromHTML(HTML_PARSE_RENDERER_FULL_TABLE_2x2_HEADER_ROW, schema);

				const parsedTable = doc.firstChild!;
				// type
				expect(parsedTable.type.spec).toEqual(table);
				// structure
				expect(parsedTable.toString()).toEqual(
					'table(tableRow(tableHeader(paragraph("A")), tableHeader(paragraph("B"))), tableRow(tableCell(paragraph("C")), tableCell(paragraph("D"))))',
				);
				// attributes
				expect(parsedTable.attrs).toEqual({
					__autoSize: false,
					isNumberColumnEnabled: false,
					layout: 'default',
					localId: TABLE_LOCAL_ID,
					width: null,
					displayMode: null,
				});
			});
			it('should parse a full 2x1 table selection (only headers)', () => {
				const doc = fromHTML(HTML_PARSE_RENDERER_FULL_2x1_TABLE_ONLY_HEADERS, schema);

				const parsedTable = doc.firstChild!;
				// type
				expect(parsedTable.type.spec).toEqual(table);
				// structure
				expect(parsedTable.toString()).toEqual(
					'table(tableRow(tableHeader(paragraph("A")), tableHeader(paragraph("B"))), tableRow(tableHeader(paragraph("C")), tableHeader(paragraph("D"))))',
				);
				// attributes
				expect(parsedTable.attrs).toEqual({
					__autoSize: false,
					isNumberColumnEnabled: false,
					layout: 'default',
					localId: TABLE_LOCAL_ID,
					width: null,
					displayMode: null,
				});
			});
			it('should parse a partial 2x1 cell selection', () => {
				const doc = fromHTML(HTML_PARSE_RENDERER_PARTIAL_TABLE_2x1_CELL_SELECTION, schema);

				const parsedTable = doc.firstChild!;
				// type
				expect(parsedTable.type.spec).toEqual(table);
				// structure
				expect(parsedTable.toString()).toEqual(
					'table(tableRow(tableCell(paragraph("A")), tableCell(paragraph("B"))))',
				);
				// attributes
				expect(parsedTable.attrs).toEqual({
					__autoSize: false,
					isNumberColumnEnabled: false,
					layout: 'default',
					localId: TABLE_LOCAL_ID,
					width: null,
					displayMode: null,
				});
			});
			it('should parse a partial 2x1 header/cell selection', () => {
				const doc = fromHTML(HTML_PARSE_RENDERER_PARTIAL_TABLE_2x1_HEADER_CELL_SELECTION, schema);

				const parsedTable = doc.firstChild!;
				// type
				expect(parsedTable.type.spec).toEqual(table);
				// structure
				expect(parsedTable.toString()).toEqual(
					'table(tableRow(tableHeader(paragraph("A")), tableCell(paragraph("B"))))',
				);
				// attributes
				expect(parsedTable.attrs).toEqual({
					__autoSize: false,
					isNumberColumnEnabled: false,
					layout: 'default',
					localId: TABLE_LOCAL_ID,
					width: null,
					displayMode: null,
				});
			});
			it('should parse a paragraph/full table/p selection range', () => {
				const doc = fromHTML(HTML_PARSE_RENDERER_P_TABLE_P_SELECTION_RANGE, schema);

				const parsedTable = doc.child(1)!;
				// type
				expect(parsedTable.type.spec).toEqual(table);
				// structure
				expect(parsedTable.toString()).toEqual(
					'table(tableRow(tableHeader(paragraph("A")), tableHeader(paragraph("B"))), tableRow(tableCell(paragraph("C")), tableCell(paragraph("D"))))',
				);
				// attributes
				expect(parsedTable.attrs).toEqual({
					__autoSize: false,
					isNumberColumnEnabled: false,
					layout: 'default',
					localId: TABLE_LOCAL_ID,
					width: null,
					displayMode: null,
				});
			});
			it('should parse a paragraph/partial table selection range', () => {
				const doc = fromHTML(HTML_PARSE_RENDERER_P_PARTIAL_TABLE_SELECTION_RANGE, schema);

				const parsedTable = doc.child(1)!;
				// type
				expect(parsedTable.type.spec).toEqual(table);
				// structure
				expect(parsedTable.toString()).toEqual(
					'table(tableRow(tableHeader(paragraph("A")), tableHeader(paragraph("B"))), tableRow(tableCell(paragraph("C"))))',
				);
				// attributes
				expect(parsedTable.attrs).toEqual({
					__autoSize: false,
					isNumberColumnEnabled: false,
					layout: 'default',
					localId: TABLE_LOCAL_ID,
					width: null,
					displayMode: null,
				});
			});
		});

		describe('parse from Google sheets encoded HTML', () => {
			it('should parse selected cells', () => {
				const doc = fromHTML(HTML_PARSE_GOOGLE_SHEETS_DATA_CELLS, schema);

				const parsedTable = doc.firstChild!;
				// type
				expect(parsedTable.type.spec).toEqual(table);
				// structure
				expect(parsedTable.toString()).toEqual(
					'table(tableRow(tableCell(paragraph), tableCell(paragraph("Team members"))), tableRow(tableCell(paragraph("1")), tableCell(paragraph("Han"))), tableRow(tableCell(paragraph("2")), tableCell(paragraph("Kristina"))), tableRow(tableCell(paragraph("3")), tableCell(paragraph("Lucy"))), tableRow(tableCell(paragraph("4")), tableCell(paragraph("Mario"))), tableRow(tableCell(paragraph("5")), tableCell(paragraph("Pavlo"))), tableRow(tableCell(paragraph("6")), tableCell(paragraph("Sam"))), tableRow(tableCell(paragraph("7")), tableCell(paragraph("Twig"))), tableRow(tableCell(paragraph("8")), tableCell(paragraph("Wing"))))',
				);
				// attributes
				expect(parsedTable.attrs).toEqual({
					__autoSize: false,
					isNumberColumnEnabled: false,
					layout: 'default',
					localId: TABLE_LOCAL_ID,
					width: null,
					displayMode: null,
				});
			});
		});
	});

	/*
	 * scenarios
	 * - table - default attributes
	 * - table - change each individual attribute (number col, layout, autosize)
	 * - cells - default attributes
	 * - cells - change each individual attribute (colspan, rowspan, style, colorname, colwidth, class
	 * - header - default attributes
	 * - header - change each individual attribute colspan, rowspan, style, colorname, colwidth, class)
	 */
	describe('convert to HTML', () => {
		const schema = makeSchema();

		describe('table node', () => {
			it('should convert default table', () => {
				const table = schema.nodes.table.create();
				expect(toHTML(table, schema)).toEqual(
					'<table data-number-column="false" data-layout="default" data-autosize="false" data-table-local-id=""><tbody></tbody></table>',
				);
			});

			it('should convert table with display attribute', () => {
				const attrs = { displayMode: 'fixed' } as TableAttributes;
				const table = schema.nodes.table.create(attrs);
				expect(toHTML(table, schema)).toEqual(
					'<table data-number-column="false" data-layout="default" data-autosize="false" data-table-local-id="" data-table-display-mode="fixed"><tbody></tbody></table>',
				);
			});

			it('should convert table with layout attribute', () => {
				const attrs = { layout: 'full-width' } as TableAttributes;
				const table = schema.nodes.table.create(attrs);
				expect(toHTML(table, schema)).toEqual(
					'<table data-number-column="false" data-layout="full-width" data-autosize="false" data-table-local-id=""><tbody></tbody></table>',
				);
			});

			it('should convert table with isNumberColumnEnabled attribute', () => {
				const attrs = { isNumberColumnEnabled: true } as TableAttributes;
				const table = schema.nodes.table.create(attrs);
				expect(toHTML(table, schema)).toEqual(
					'<table data-number-column="true" data-layout="default" data-autosize="false" data-table-local-id=""><tbody></tbody></table>',
				);
			});

			it('should convert table with __autoSize attribute', () => {
				const attrs = { __autoSize: true } as TableAttributes;
				const table = schema.nodes.table.create(attrs);
				expect(toHTML(table, schema)).toEqual(
					'<table data-number-column="false" data-layout="default" data-autosize="true" data-table-local-id=""><tbody></tbody></table>',
				);
			});
		});

		describe('cell node', () => {
			it('generates localId in stage-0 schema', () => {
				const doc = fromHTML(
					'<table><tbody><tr><td data-valign="middle"></td></tr></tbody></table>',
					schema,
				);
				const cell = doc.firstChild!.firstChild!.firstChild!;
				expect(cell.attrs.valign).toBe('middle');
				expect(cell.attrs.localId).toEqual(TABLE_LOCAL_ID);
			});

			it('should convert default cell', () => {
				const cell = schema.nodes.tableCell.create();
				expect(toHTML(cell, schema)).toEqual('<td class="pm-table-cell-content-wrap"></td>');
			});
			it('should convert default cell with colspan attribute', () => {
				const attrs = { colspan: 2 } as CellAttributes;
				const cell = schema.nodes.tableCell.create(attrs);
				expect(toHTML(cell, schema)).toEqual(
					'<td colspan="2" class="pm-table-cell-content-wrap"></td>',
				);
			});
			it('should convert default cell with rowspan attribute', () => {
				const attrs = { rowspan: 2 } as CellAttributes;
				const cell = schema.nodes.tableCell.create(attrs);
				expect(toHTML(cell, schema)).toEqual(
					'<td rowspan="2" class="pm-table-cell-content-wrap"></td>',
				);
			});
			it('should convert default cell with colwidth attribute', () => {
				const attrs = { colwidth: [200, 300] } as CellAttributes;
				const cell = schema.nodes.tableCell.create(attrs);
				expect(toHTML(cell, schema)).toEqual(
					'<td data-colwidth="200,300" class="pm-table-cell-content-wrap"></td>',
				);
			});
			it('should convert default cell with background attribute', () => {
				const attrs = { background: '#ff0000' } as CellAttributes;
				const cell = schema.nodes.tableCell.create(attrs);
				expect(toHTML(cell, schema)).toEqual(
					'<td style="background-color: rgb(255, 0, 0);" data-cell-background="#ff0000" class="pm-table-cell-content-wrap"></td>',
				);
			});

			describe('custom background colors inversion in dark mode', () => {
				beforeAll(() => {
					setGlobalTheme('dark');
				});
				afterAll(() => {
					setGlobalTheme('');
				});
				it('attempts to invert unknown color value', () => {
					const attrs = { background: '#ff00cc' } as CellAttributes;
					const cell = schema.nodes.tableCell.create(attrs);
					expect(toHTML(cell, schema)).toEqual(
						'<td style="background-color: rgb(206, 0, 161);" data-cell-background="#ff00cc" class="pm-table-cell-content-wrap"></td>',
					);
				});

				it('attempts to invert unknown color value regardless of case used', () => {
					const attrs = { background: '#Ff00cC' } as CellAttributes;
					const cell = schema.nodes.tableCell.create(attrs);
					expect(toHTML(cell, schema)).toEqual(
						'<td style="background-color: rgb(206, 0, 161);" data-cell-background="#Ff00cC" class="pm-table-cell-content-wrap"></td>',
					);
				});

				it('sets colorname atribute correctly when known hex is used', () => {
					const attrs = { background: '#ffebe6' } as CellAttributes;
					const cell = schema.nodes.tableCell.create(attrs);
					expect(toHTML(cell, schema)).toEqual(
						'<td style="background-color: rgb(255, 235, 230);" data-cell-background="#ffebe6" colorname="Light red" class="pm-table-cell-content-wrap"></td>',
					);
				});

				it('sets colorname atribute correctly regardless of hex case when known hex value is used ', () => {
					const attrs = { background: '#FfEbE6' } as CellAttributes;
					const cell = schema.nodes.tableCell.create(attrs);
					expect(toHTML(cell, schema)).toEqual(
						'<td style="background-color: rgb(255, 235, 230);" data-cell-background="#FfEbE6" colorname="Light red" class="pm-table-cell-content-wrap"></td>',
					);
				});

				it('does not attempt to invert for tokens', () => {
					const attrs = {
						background: 'var(--ds-background-accent-gray-subtlest, #F4F5F7)',
					} as CellAttributes;
					const cell = schema.nodes.tableCell.create(attrs);
					expect(toHTML(cell, schema)).toEqual(
						'<td style="background-color: var(--ds-background-accent-gray-subtlest, #F4F5F7);" data-cell-background="var(--ds-background-accent-gray-subtlest, #F4F5F7)" class="pm-table-cell-content-wrap"></td>',
					);
				});

				it('does not attempt to invert for tokens with no fallback', () => {
					const attrs = {
						background: 'var(--ds-background-accent-gray)',
					} as CellAttributes;
					const cell = schema.nodes.tableCell.create(attrs);
					expect(toHTML(cell, schema)).toEqual(
						'<td style="background-color: var(--ds-background-accent-gray);" data-cell-background="var(--ds-background-accent-gray)" class="pm-table-cell-content-wrap"></td>',
					);
				});
			});

			it('should convert cell with valign attribute', () => {
				const attrs = { valign: 'middle' } as CellAttributes;
				const cell = schema.nodes.tableCell.create(attrs);
				expect(toHTML(cell, schema)).toEqual(
					'<td class="pm-table-cell-content-wrap" data-valign="middle"></td>',
				);
			});
		});

		describe('header node', () => {
			it('generates localId in stage-0 schema', () => {
				const doc = fromHTML(
					'<table><tbody><tr><th data-valign="bottom"></th></tr></tbody></table>',
					schema,
				);
				const header = doc.firstChild!.firstChild!.firstChild!;
				expect(header.attrs.valign).toBe('bottom');
				expect(header.attrs.localId).toEqual(TABLE_LOCAL_ID);
			});

			it('should convert default header', () => {
				const header = schema.nodes.tableHeader.create();
				expect(toHTML(header, schema)).toEqual('<th class="pm-table-header-content-wrap"></th>');
			});
			it('should convert default header with colspan attribute', () => {
				const attrs = { colspan: 2 } as CellAttributes;
				const cell = schema.nodes.tableHeader.create(attrs);
				expect(toHTML(cell, schema)).toEqual(
					'<th colspan="2" class="pm-table-header-content-wrap"></th>',
				);
			});
			it('should convert default header with rowspan attribute', () => {
				const attrs = { rowspan: 2 } as CellAttributes;
				const cell = schema.nodes.tableHeader.create(attrs);
				expect(toHTML(cell, schema)).toEqual(
					'<th rowspan="2" class="pm-table-header-content-wrap"></th>',
				);
			});
			it('should convert default header with colwidth attribute', () => {
				const attrs = { colwidth: [200, 300] } as CellAttributes;
				const cell = schema.nodes.tableHeader.create(attrs);
				expect(toHTML(cell, schema)).toEqual(
					'<th data-colwidth="200,300" class="pm-table-header-content-wrap"></th>',
				);
			});
			it('should convert default header with background attribute', () => {
				const attrs = { background: '#ff0000' } as CellAttributes;
				const cell = schema.nodes.tableHeader.create(attrs);
				expect(toHTML(cell, schema)).toEqual(
					'<th style="background-color: rgb(255, 0, 0);" data-cell-background="#ff0000" class="pm-table-header-content-wrap"></th>',
				);
			});

			it('should not modify background tokens', () => {
				const attrs = {
					background: 'var(--ds-background-accent-gray-subtlest, #F4F5F7)',
				} as CellAttributes;
				const cell = schema.nodes.tableHeader.create(attrs);
				expect(toHTML(cell, schema)).toEqual(
					'<th style="background-color: var(--ds-background-accent-gray-subtlest, #F4F5F7);" data-cell-background="var(--ds-background-accent-gray-subtlest, #F4F5F7)" class="pm-table-header-content-wrap"></th>',
				);
			});

			it('should strip out background style with var(--ds-background-neutral)', () => {
				const attrs = {
					background: 'var(--ds-background-neutral, #F4F5F7)',
				} as CellAttributes;
				const cell = schema.nodes.tableHeader.create(attrs);
				expect(toHTML(cell, schema)).toEqual(
					'<th style="" class="pm-table-header-content-wrap"></th>',
				);
			});

			it('should convert header with valign attribute', () => {
				const attrs = { valign: 'bottom' } as CellAttributes;
				const header = schema.nodes.tableHeader.create(attrs);
				expect(toHTML(header, schema)).toEqual(
					'<th class="pm-table-header-content-wrap" data-valign="bottom"></th>',
				);
			});
		});

		describe('row node', () => {
			it('should convert table row', () => {
				const row = schema.nodes.tableRow.create();
				expect(toHTML(row, schema)).toEqual('<tr></tr>');
			});
		});
	});

	describe('paragraph with fontSize mark', () => {
		const schemaWithFontSize = makeSchemaWithFontSize();

		it('paragraph with fontSize is valid inside tableCell', () => {
			const paragraph = schemaWithFontSize.nodes.paragraph.create(
				null,
				schemaWithFontSize.text('Small text'),
				[schemaWithFontSize.marks.fontSize.create({ fontSize: 'small' })],
			);
			const cell = schemaWithFontSize.nodes.tableCell.create(null, [paragraph]);

			expect(cell).toBeDefined();
			expect(cell.firstChild).toBe(paragraph);
			// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
			expect(cell.firstChild?.marks[0].type.name).toBe('fontSize');
			// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
			expect(cell.firstChild?.marks[0].attrs.fontSize).toBe('small');
		});

		it('paragraph with fontSize is valid inside tableHeader', () => {
			const paragraph = schemaWithFontSize.nodes.paragraph.create(
				null,
				schemaWithFontSize.text('Small header'),
				[schemaWithFontSize.marks.fontSize.create({ fontSize: 'small' })],
			);
			const header = schemaWithFontSize.nodes.tableHeader.create(null, [paragraph]);

			expect(header).toBeDefined();
			expect(header.firstChild).toBe(paragraph);
			// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
			expect(header.firstChild?.marks[0].type.name).toBe('fontSize');
			// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
			expect(header.firstChild?.marks[0].attrs.fontSize).toBe('small');
		});

		it('table cells with fontSize paragraph validate correctly', () => {
			const paragraphWithFontSize = schemaWithFontSize.nodes.paragraph.create(
				null,
				schemaWithFontSize.text('Small text'),
				[schemaWithFontSize.marks.fontSize.create({ fontSize: 'small' })],
			);
			const paragraphNormal = schemaWithFontSize.nodes.paragraph.create(
				null,
				schemaWithFontSize.text('Normal text'),
			);

			const cell1 = schemaWithFontSize.nodes.tableCell.create(null, [paragraphWithFontSize]);
			const cell2 = schemaWithFontSize.nodes.tableCell.create(null, [paragraphNormal]);
			const row = schemaWithFontSize.nodes.tableRow.create(null, [cell1, cell2]);
			const table = schemaWithFontSize.nodes.table.create(null, [row]);

			expect(table).toBeDefined();
			expect(table.firstChild?.firstChild?.firstChild?.marks[0]?.type.name).toBe('fontSize');
			expect(table.firstChild?.lastChild?.firstChild?.marks.length).toBe(0);
		});

		it('tableCell with fontSize paragraph serializes correctly', () => {
			const paragraph = schemaWithFontSize.nodes.paragraph.create(
				null,
				schemaWithFontSize.text('Small text'),
				[schemaWithFontSize.marks.fontSize.create({ fontSize: 'small' })],
			);
			const cell = schemaWithFontSize.nodes.tableCell.create(null, [paragraph]);
			const html = toHTML(cell, schemaWithFontSize);

			expect(html).toContain('data-font-size="small"');
			expect(html).toContain('Small text');
		});

		it('tableHeader with fontSize paragraph serializes correctly', () => {
			const paragraph = schemaWithFontSize.nodes.paragraph.create(
				null,
				schemaWithFontSize.text('Small header'),
				[schemaWithFontSize.marks.fontSize.create({ fontSize: 'small' })],
			);
			const header = schemaWithFontSize.nodes.tableHeader.create(null, [paragraph]);
			const html = toHTML(header, schemaWithFontSize);

			expect(html).toContain('data-font-size="small"');
			expect(html).toContain('Small header');
		});
	});

	describe('valign in full schema', () => {
		const fullSchema = createSchema({
			nodes: ['doc', 'paragraph', 'text', 'table', 'tableRow', 'tableCell', 'tableHeader'],
			marks: ['fragment', 'unsupportedMark', 'unsupportedNodeAttribute'],
			customNodeSpecs: {
				table,
				tableRow,
				tableCell,
				tableHeader,
			},
		});

		it('exposes valign as a tableCell attribute', () => {
			expect(fullSchema.nodes.tableCell.spec.attrs).toHaveProperty('valign');
		});

		it('exposes valign as a tableHeader attribute', () => {
			expect(fullSchema.nodes.tableHeader.spec.attrs).toHaveProperty('valign');
		});

		it('serializes tableCell valign', () => {
			const cell = fullSchema.nodes.tableCell.create({ valign: 'middle' });
			expect(toHTML(cell, fullSchema)).toContain('data-valign="middle"');
		});

		it('serializes tableHeader valign', () => {
			const header = fullSchema.nodes.tableHeader.create({ valign: 'bottom' });
			expect(toHTML(header, fullSchema)).toContain('data-valign="bottom"');
		});

		it('parses tableCell valign from data-valign', () => {
			const doc = fromHTML(
				'<table><tbody><tr><td data-valign="middle"></td></tr></tbody></table>',
				fullSchema,
			);
			const cell = doc.firstChild!.firstChild!.firstChild!;
			expect(cell.attrs.valign).toBe('middle');
		});

		it('parses tableHeader valign from data-valign', () => {
			const doc = fromHTML(
				'<table><tbody><tr><th data-valign="bottom"></th></tr></tbody></table>',
				fullSchema,
			);
			const header = doc.firstChild!.firstChild!.firstChild!;
			expect(header.attrs.valign).toBe('bottom');
		});

		it('omits data-valign when valign is not set', () => {
			const cell = fullSchema.nodes.tableCell.create();
			expect(toHTML(cell, fullSchema)).not.toContain('data-valign');
		});
	});

	describe('serializing a cell with a malformed width', () => {
		const experiment = 'platform_editor_fix_invalid_colwidth';

		it.each([
			['tableCell', '200', 1, 'data-colwidth="200"', true],
			['tableCell', '200,150', 2, 'data-colwidth="200,150"', true],
			['tableHeader', 'unreadable', 1, null, true],
			['tableHeader', [200], 1, 'data-colwidth="200"', false],
		] as const)(
			'serializes %s colwidth %p (colspan %p)',
			(type, colwidth, colspan, attr, exposed) => {
				mockExpEnabled(experiment);
				const html = toHTML(schema.nodes[type].create({ colwidth, colspan }), schema);

				if (attr) {
					expect(html).toContain(attr);
				} else {
					expect(html).not.toContain('data-colwidth');
				}
				expect(wasExperimentExposed(experiment)).toBe(exposed);
			},
		);

		it('reproduces the serializer error in control', () => {
			mockExpDisabled(experiment);
			const cell = schema.nodes.tableCell.create({ colwidth: '200' });

			expect(() => toHTML(cell, schema)).toThrow(TypeError);
		});
	});
});
