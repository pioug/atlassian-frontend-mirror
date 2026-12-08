import { WikiMarkupTransformer } from '../../index';

describe('wiki table parsing', () => {
	it('preserves header and body cells and formats the headers in wiki markup', () => {
		const transformer = new WikiMarkupTransformer();
		const wiki = '||Key||Value||\n|K| |';
		const doc = transformer.parse(wiki);
		const table = doc.firstChild;

		expect(table?.type.name).toBe('table');
		expect(table?.firstChild?.firstChild?.type.name).toBe('tableHeader');
		expect(table?.lastChild?.lastChild?.type.name).toBe('tableCell');
		expect(transformer.encode(doc)).toBe('||*Key*||*Value*||\n|K| |');
	});
});

it('keeps the final cell when the trailing pipe is absent at end of input', () => {
	const row = new WikiMarkupTransformer().parse('| first | second | third').firstChild?.firstChild;

	expect(row?.type.name).toBe('tableRow');
	expect(row?.childCount).toBe(3);
	expect(row?.lastChild?.textContent).toBe('third');
});

it('keeps a continued line in the same cell before parsing the second cell', () => {
	const row = new WikiMarkupTransformer().parse('|First\ncontinued|Second|').firstChild?.firstChild;

	expect(row?.childCount).toBe(2);
	expect(row?.firstChild?.firstChild?.toJSON()).toMatchObject({
		type: 'paragraph',
		content: [{ text: 'First' }, { type: 'hardBreak' }, { text: 'continued' }],
	});
	expect(row?.lastChild?.textContent).toBe('Second');
});

it('ends an unclosed row before the blank line and keeps the following paragraph', () => {
	const doc = new WikiMarkupTransformer().parse('| First | Last\n\nAfter');
	const table = doc.firstChild;

	expect(table?.type.name).toBe('table');
	expect(table?.firstChild?.lastChild?.textContent).toBe('Last');
	expect(doc.lastChild?.type.name).toBe('paragraph');
	expect(doc.lastChild?.textContent).toBe('After');
});

it('keeps a labeled link in a single cell', () => {
	const row = new WikiMarkupTransformer().parse('|[Guide|https://example.com/docs]|Next|')
		.firstChild?.firstChild;
	const text = row?.firstChild?.firstChild?.firstChild;

	expect(row?.childCount).toBe(2);
	expect(text?.text).toBe('Guide');
	expect(text?.marks[0]?.attrs.href).toBe('https://example.com/docs');
	expect(row?.lastChild?.textContent).toBe('Next');
});

it('keeps a wiki image with attributes in a single table cell', () => {
	const row = new WikiMarkupTransformer().parse('|!preview.png|width=70,alt="Preview"!|Next|')
		.firstChild?.firstChild;

	expect(row?.childCount).toBe(2);
	expect(row?.firstChild?.firstChild?.toJSON()).toMatchObject({
		type: 'mediaSingle',
		content: [{ type: 'media', attrs: { id: 'preview.png', width: 70, alt: 'Preview' } }],
	});
	expect(row?.lastChild?.textContent).toBe('Next');
});

it('keeps a smiley before a separator and starts the next cell normally', () => {
	const row = new WikiMarkupTransformer().parse('| :) |Next|').firstChild?.firstChild;
	const paragraph = row?.firstChild?.firstChild;

	expect(row?.childCount).toBe(2);
	expect(paragraph?.toJSON().content).toEqual(
		expect.arrayContaining([expect.objectContaining({ type: 'emoji' })]),
	);
	expect(row?.lastChild?.textContent).toBe('Next');
});

it('keeps the pipe in the code block and leaves a second table cell', () => {
	const row = new WikiMarkupTransformer().parse('|{code:java}a | b{code}|Next|').firstChild
		?.firstChild;

	expect(row?.childCount).toBe(2);
	expect(row?.firstChild?.firstChild?.type.name).toBe('codeBlock');
	expect(row?.firstChild?.firstChild?.textContent).toBe('a | b');
	expect(row?.lastChild?.textContent).toBe('Next');
});

it('adds strong to emphasized header text but keeps code marks separate', () => {
	const cell = new WikiMarkupTransformer().parse('|| _Label_ {{value}} ||').firstChild?.firstChild
		?.firstChild;
	const paragraph = cell?.firstChild;
	const runs: Record<string, string[]> = {};
	paragraph?.forEach((node) => {
		runs[node.textContent.trim()] = node.marks.map((mark) => mark.type.name).sort();
	});

	expect(cell?.type.name).toBe('tableHeader');
	expect(runs.Label).toStrictEqual(['em', 'strong']);
	expect(runs.value).toStrictEqual(['code']);
});
