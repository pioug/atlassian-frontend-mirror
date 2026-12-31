import { defaultSchema } from '@atlaskit/adf-schema/schema-default';

import { BitbucketTransformer } from '../..';

const transformer = new BitbucketTransformer(defaultSchema, { parseExpandMarkdown: true });

function parseTable(body: string) {
	const code = document.createElement('code');
	code.textContent = 'Title\n' + body;
	const doc = transformer.parse('<div class="language-expand">' + code.outerHTML + '</div>', {
		shouldParseCaptions: true,
		shouldParseImageResizingAttributes: true,
	});
	doc.check();
	return doc;
}

it('restores a table with inline formatting and an image inside an expand', () => {
	const doc = parseTable(
		"| **Name** | Image |\n| --- | --- |\n| one | ![](https://example.org/a.png){: data-layout='center' data-caption='Photo' } |",
	);
	const table = doc.child(0).child(0);
	expect(table.type.name).toBe('table');
	expect(table.child(0).child(0).type.name).toBe('tableHeader');
	expect(table.child(0).child(0).child(0).child(0).marks[0]?.type.name).toBe('strong');
	const media = table.child(1).child(1).child(0);
	expect(media.type.name).toBe('mediaSingle');
	expect(media.child(0).attrs.url).toBe('https://example.org/a.png');
	expect(media.child(1).textContent).toBe('Photo');
	const markdown = transformer.encode(doc);
	expect(transformer.encode(parseTable(markdown.split('\n').slice(2, -1).join('\n')))).toBe(
		markdown,
	);
});

it('preserves empty cells and plain text containing pipes', () => {
	const doc = parseTable('| one | two |\n| --- | --- |\n| a\\|b |  |');
	const row = doc.child(0).child(0).child(1);
	expect(row.child(0).textContent).toBe('a|b');
	expect(row.child(1).textContent).toBe('');
});

it.each([
	['| header |\n| --- |\n| a \\| b |', [['header'], ['a | b']]],
	[
		'| A \\| B | C |\n| --- | --- |\n| a \\| b \\| c | d \\| e |',
		[
			['A | B', 'C'],
			['a | b | c', 'd | e'],
		],
	],
] as const)('keeps escaped pipes inside cells through repeated edits: %s', (body, rows) => {
	let doc = parseTable(body);
	for (let pass = 0; pass < 3; pass++) {
		const table = doc.child(0).child(0);
		expect(table.type.name).toBe('table');
		expect(table.childCount).toBe(rows.length);
		rows.forEach((expected, index) => {
			const row = table.child(index);
			expect(row.childCount).toBe(expected.length);
			expected.forEach((text, column) => expect(row.child(column).textContent).toBe(text));
		});
		const markdown = transformer.encode(doc);
		expect(markdown).toContain(body);
		doc = parseTable(markdown.split('\n').slice(2, -1).join('\n'));
	}
});

it('keeps HTML-looking cell content as text', () => {
	const table = parseTable('| header |\n| --- |\n| <img src=x onerror=alert(1)> |')
		.child(0)
		.child(0);
	expect(table.child(1).child(0).textContent).toBe('<img src=x onerror=alert(1)>');
});

it.each([
	'| one | two |\n| --- |\n| missing column |',
	'| header |\n| --- |\nnot a row',
	'| header |  \n\\| --- |',
	'| header |\n| **---** |',
])('keeps malformed tables and hard breaks as paragraphs: %s', (body) => {
	expect(parseTable(body).child(0).child(0).type.name).toBe('paragraph');
});

it('keeps the table between the surrounding paragraphs when an expand is reopened', () => {
	const value = parseTable('Before\n\n| A | B |\n| --- | --- |\n| x | y |\n\nAfter');
	const raw = transformer.encode(value);
	const reopened = parseTable(raw.split('\n').slice(2, -1).join('\n'));
	const outer = reopened.child(0);
	expect(reopened.childCount).toBe(1);
	expect(outer.child(0).textContent).toBe('Before');
	expect(outer.child(1).type.name).toBe('table');
	expect(outer.child(1).child(1).child(1).textContent).toBe('y');
	expect(outer.child(2).textContent).toBe('After');
	expect(transformer.encode(reopened)).toBe(raw);
});

it('keeps rows inside a nestedExpand where ADF does not support table nodes', () => {
	const doc = parseTable('~~~expand\nInner\n| Field |\n| --- |\n| value |\n~~~');
	const raw = transformer.encode(doc);
	for (const value of [doc, parseTable(raw.split('\n').slice(2, -1).join('\n'))]) {
		const parent = value.child(0);
		expect(parent.childCount).toBe(1);
		const nested = parent.child(0);
		expect(nested.type.name).toBe('nestedExpand');
		expect(nested.textContent).toContain('| value |');
		expect(nested.child(0).child(1).type.name).toBe('hardBreak');
	}
});
