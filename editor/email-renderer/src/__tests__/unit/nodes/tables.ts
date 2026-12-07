import { N20 } from '@atlaskit/adf-schema/colors';
import { defaultSchema } from '@atlaskit/adf-schema/schema-default';

import table, { numberedColumnWidth, styles as tableStyles } from '../../../nodes/table';
import tableCell, { styles as tableCellStyles } from '../../../nodes/table-cell';
import tableHeader, { styles as tableHeaderStyles } from '../../../nodes/table-header';
import tableRow, { styles as tableRowStyles } from '../../../nodes/table-row';

describe('table node serializer', () => {
	const render = (attrs: Record<string, boolean>, text = '<tr/>'): string => {
		const node = defaultSchema.nodeFromJSON({ type: 'table', attrs });
		return table({ node, attrs: node.attrs, marks: node.marks, text });
	};

	it('should render a table in a wrapper div without a colgroup', () => {
		expect(render({})).toBe(
			'<div class="csg-tableNode-wrapper"><table class="csg-tableNode"><tr/></table></div>',
		);
	});

	it('should add a colgroup with the numbered column width when enabled', () => {
		const html = render({ isNumberColumnEnabled: true });
		expect(html).toContain(
			`<colgroup><col style="width: ${numberedColumnWidth}px"/></colgroup><tr/>`,
		);
	});

	it('should not add a colgroup when isNumberColumnEnabled is false', () => {
		expect(render({ isNumberColumnEnabled: false })).not.toContain('colgroup');
	});

	it('should export the numbered column width of 42', () => {
		expect(numberedColumnWidth).toBe(42);
	});

	it('should export styles containing the table and wrapper classes', () => {
		expect(tableStyles).toContain('.csg-tableNode {');
		expect(tableStyles).toContain('.csg-tableNode-wrapper');
	});
});

describe('tableRow node serializer', () => {
	const node = defaultSchema.nodeFromJSON({ type: 'tableRow' });

	it('should render a tr with the inner text and no number column', () => {
		expect(tableRow({ node, attrs: node.attrs, marks: node.marks, text: '<td/>' })).toBe(
			'<tr><td/></tr>',
		);
	});

	it('should not render a number column when the flag is false', () => {
		const attrs = { isNumberColumnEnabled: false, index: 1 };
		expect(tableRow({ node, attrs, marks: node.marks, text: '<td/>' })).toBe('<tr><td/></tr>');
	});

	it('should prepend a numbered cell with the index when the flag is true', () => {
		const attrs = { isNumberColumnEnabled: true, index: 3 };
		expect(tableRow({ node, attrs, marks: node.marks, text: '<td/>' })).toBe(
			'<tr><td class="csg-tableRow-numCol"><p class="csg-tableRow-numCol-p">3</p></td><td/></tr>',
		);
	});

	it('should render an empty paragraph for index 0 because 0 is falsy', () => {
		const attrs = { isNumberColumnEnabled: true, index: 0 };
		const html = tableRow({ node, attrs, marks: node.marks, text: 'x' });
		expect(html).toContain('<p class="csg-tableRow-numCol-p"/>');
	});

	it('should render a self-closing tr when text is empty', () => {
		expect(tableRow({ node, attrs: node.attrs, marks: node.marks, text: '' })).toBe('<tr/>');
	});

	it('should export styles containing the number column classes', () => {
		expect(tableRowStyles).toContain('.csg-tableRow-numCol {');
		expect(tableRowStyles).toContain('.csg-tableRow-numCol-p');
	});
});

describe('tableHeader node serializer', () => {
	const render = (attrs: Record<string, unknown>, text = 'x'): string => {
		const node = defaultSchema.nodeFromJSON({ type: 'tableHeader', attrs });
		return tableHeader({ node, attrs: node.attrs, marks: node.marks, text });
	};

	it('should render a th with the class and text', () => {
		expect(render({})).toMatch(/^<th [^>]*class="csg-tableHeader"/u);
	});

	it('should render colspan and rowspan attributes', () => {
		const html = render({ colspan: 2, rowspan: 3 });
		expect(html).toContain('colspan="2"');
		expect(html).toContain('rowspan="3"');
	});

	it('should default the background-color to N20', () => {
		expect(render({})).toContain(`style="background-color: ${N20};"`);
	});

	it('should use the background attribute for the background-color style', () => {
		expect(render({ background: '#ff0000' })).toContain('style="background-color: #ff0000;"');
	});

	it('should ignore colwidth', () => {
		expect(render({ colwidth: [100] })).toBe(render({}));
	});

	it('should render the inner text', () => {
		expect(render({}, 'hello')).toContain('>hello</th>');
	});

	it('should render a self-closing tag when text is empty', () => {
		expect(render({}, '')).toMatch(/\/>$/u);
	});

	it('should export styles containing the class', () => {
		expect(tableHeaderStyles).toContain('.csg-tableHeader');
	});
});

describe('tableCell node serializer', () => {
	const render = (attrs: Record<string, unknown>, text = 'x'): string => {
		const node = defaultSchema.nodeFromJSON({ type: 'tableCell', attrs });
		return tableCell({ node, attrs: node.attrs, marks: node.marks, text });
	};

	it('should render a td with the class and text', () => {
		expect(render({})).toMatch(/^<td [^>]*class="csg-tableCell"/u);
	});

	it('should render colspan and rowspan attributes', () => {
		const html = render({ colspan: 2, rowspan: 3 });
		expect(html).toContain('colspan="2"');
		expect(html).toContain('rowspan="3"');
	});

	it('should default the background-color to white', () => {
		expect(render({})).toContain('style="background-color: white;"');
	});

	it('should use the background attribute for the background-color style', () => {
		expect(render({ background: '#ff0000' })).toContain('style="background-color: #ff0000;"');
	});

	it('should ignore colwidth', () => {
		expect(render({ colwidth: [100] })).toBe(render({}));
	});

	it('should render the inner text', () => {
		expect(render({}, 'hello')).toContain('>hello</td>');
	});

	it('should render a self-closing tag when text is empty', () => {
		expect(render({}, '')).toMatch(/\/>$/u);
	});

	it('should export styles containing the class', () => {
		expect(tableCellStyles).toContain('.csg-tableCell');
	});
});
