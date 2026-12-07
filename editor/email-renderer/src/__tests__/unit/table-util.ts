import { transformNestedTablesIncomingDocument } from '@atlaskit/adf-utils/transforms';
import type { ADFEntity } from '@atlaskit/adf-utils/types';

import {
	createTable,
	createTableAttrs,
	styles,
	tableDataMapper,
	tableRowMapper,
	transformNestedTableExtension,
} from '../../table-util';

jest.mock('@atlaskit/adf-utils/transforms', () => ({
	transformNestedTablesIncomingDocument: jest.fn(),
}));

describe('table-util builders', () => {
	describe('createTableAttrs', () => {
		it('should return the defaults when called without arguments', () => {
			expect(createTableAttrs()).toEqual({
				cellspacing: 0,
				cellpadding: 0,
				border: 0,
				style: '',
				class: ' csg-commonTable',
			});
		});

		it('should serialize the table style', () => {
			expect(createTableAttrs({}, { color: 'red', width: 10 }).style).toBe('color: red;width: 10;');
		});

		it('should append the common class after a given class', () => {
			expect(createTableAttrs({ class: 'my-table' }).class).toBe('my-table csg-commonTable');
		});

		it('should let table attrs override the defaults', () => {
			const attrs = createTableAttrs({ border: '1', style: 'color: blue;' }, { color: 'red' });

			expect(attrs.border).toBe('1');
			expect(attrs.style).toBe('color: blue;');
		});
	});

	describe('tableDataMapper', () => {
		it('should create an empty cell with an empty style when given no data', () => {
			expect(tableDataMapper({})).toBe('<td style=""/>');
		});

		it('should wrap the text in a cell', () => {
			expect(tableDataMapper({ text: 'Hello' })).toBe('<td style="">Hello</td>');
		});

		it('should treat null text as empty', () => {
			expect(tableDataMapper({ text: null })).toBe('<td style=""/>');
		});

		it('should serialize the style', () => {
			expect(tableDataMapper({ text: 'A', style: { color: 'red' } })).toBe(
				'<td style="color: red;">A</td>',
			);
		});

		it('should add attrs to the cell', () => {
			expect(tableDataMapper({ text: 'A', attrs: { colspan: '2' } })).toBe(
				'<td style="" colspan="2">A</td>',
			);
		});

		it('should let attrs override the serialized style', () => {
			expect(
				tableDataMapper({ text: 'A', style: { color: 'red' }, attrs: { style: 'color: blue;' } }),
			).toBe('<td style="color: blue;">A</td>');
		});
	});

	describe('tableRowMapper', () => {
		it('should create an empty row for no cells', () => {
			expect(tableRowMapper([])).toBe('<tr/>');
		});

		it('should join the cells in a row', () => {
			expect(tableRowMapper([{ text: 'A' }, { text: 'B', style: { color: 'red' } }])).toBe(
				'<tr><td style="">A</td><td style="color: red;">B</td></tr>',
			);
		});
	});

	describe('createTable', () => {
		it('should create an empty table for no rows', () => {
			expect(createTable([])).toBe(
				'<table cellspacing="0" cellpadding="0" border="0" style="" class=" csg-commonTable"/>',
			);
		});

		it('should create a table with rows', () => {
			expect(createTable([[{ text: 'A' }], [{ text: 'B' }]])).toBe(
				'<table cellspacing="0" cellpadding="0" border="0" style="" class=" csg-commonTable">' +
					'<tr><td style="">A</td></tr><tr><td style="">B</td></tr></table>',
			);
		});

		it('should apply the table style and attrs', () => {
			expect(createTable([[{ text: 'A' }]], { color: 'red' }, { class: 'x', id: 't1' })).toBe(
				'<table cellspacing="0" cellpadding="0" border="0" style="color: red;" ' +
					'class="x csg-commonTable" id="t1"><tr><td style="">A</td></tr></table>',
			);
		});
	});

	describe('styles', () => {
		it('should define the common table class', () => {
			expect(styles).toContain('.csg-commonTable {');
		});

		it('should set the table layout rules', () => {
			expect(styles).toContain('display: table;');
			expect(styles).toContain('border-spacing: 0px;');
			expect(styles).toContain('width: 100%;');
			expect(styles).toContain('margin: 0px;');
			expect(styles).toContain('padding: 0px;');
		});

		it('should set the font rules', () => {
			expect(styles).toContain('font-size: 14px;');
			expect(styles).toContain('font-weight: 400;');
			expect(styles).toContain('font-family:');
		});
	});
});

describe('transformNestedTableExtension', () => {
	const transformMock = jest.mocked(transformNestedTablesIncomingDocument);
	const adf: ADFEntity = { type: 'doc', content: [] };
	const transformed: ADFEntity = { type: 'doc', content: [{ type: 'paragraph' }] };

	afterEach(() => {
		jest.restoreAllMocks();
		transformMock.mockReset();
	});

	it('should return the transformed document when it was transformed', () => {
		transformMock.mockReturnValue({
			transformedAdf: transformed,
			isTransformed: true,
		});

		expect(transformNestedTableExtension(adf)).toBe(transformed);
		expect(transformMock).toHaveBeenCalledWith(adf);
	});

	it('should return the original document when it was not transformed', () => {
		transformMock.mockReturnValue({
			transformedAdf: transformed,
			isTransformed: false,
		});

		expect(transformNestedTableExtension(adf)).toBe(adf);
	});

	it('should return the original document and log an error when the transform throws', () => {
		const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
		transformMock.mockImplementation(() => {
			throw new Error('boom');
		});

		expect(transformNestedTableExtension(adf)).toBe(adf);
		expect(consoleError).toHaveBeenCalledWith('Failed to transform nested table extension');
	});
});
