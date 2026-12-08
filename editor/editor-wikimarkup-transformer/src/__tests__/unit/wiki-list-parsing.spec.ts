import { WikiMarkupTransformer } from '../../index';

describe('wiki list parsing', () => {
	it('preserves parent, nested ordered item, and next sibling', () => {
		const list = new WikiMarkupTransformer().parse('* Parent\n*# Child\n* Sibling').firstChild;

		expect(list?.type.name).toBe('bulletList');
		expect(list?.childCount).toBe(2);
		expect(list?.firstChild?.lastChild?.type.name).toBe('orderedList');
		expect(list?.firstChild?.lastChild?.textContent).toBe('Child');
		expect(list?.lastChild?.textContent).toBe('Sibling');
	});
});

it('starts a new list each time a top-level marker changes type', () => {
	const doc = new WikiMarkupTransformer().parse('* First\n# Second\n* Third');

	expect(doc.toJSON().content).toMatchObject([
		{ type: 'bulletList', content: [{ content: [{ content: [{ text: 'First' }] }] }] },
		{ type: 'orderedList', content: [{ content: [{ content: [{ text: 'Second' }] }] }] },
		{ type: 'bulletList', content: [{ content: [{ content: [{ text: 'Third' }] }] }] },
	]);
});

it('keeps different nested list types under the same parent item', () => {
	const item = new WikiMarkupTransformer().parse('* Parent\n*# Numbered\n** Bulleted').firstChild
		?.firstChild;

	expect(item?.childCount).toBe(3);
	expect(item?.child(1).type.name).toBe('orderedList');
	expect(item?.child(1).textContent).toBe('Numbered');
	expect(item?.child(2).type.name).toBe('bulletList');
	expect(item?.child(2).textContent).toBe('Bulleted');
});

it('ends the list before later prose and starts a new list after it', () => {
	const doc = new WikiMarkupTransformer().parse('# First\n \t\nBetween\n\n# Second');

	expect(doc.childCount).toBe(3);
	expect(doc.child(0).type.name).toBe('orderedList');
	expect(doc.child(0).textContent).toBe('First');
	expect(doc.child(1).type.name).toBe('paragraph');
	expect(doc.child(1).textContent.trim()).toBe('Between');
	expect(doc.child(2).type.name).toBe('orderedList');
	expect(doc.child(2).textContent).toBe('Second');
});

it('makes a heading within the item a strong paragraph', () => {
	const list = new WikiMarkupTransformer().parse('* h3. Section\n* Next').firstChild;
	const paragraph = list?.firstChild?.firstChild;

	expect(paragraph?.type.name).toBe('paragraph');
	expect(paragraph?.firstChild?.text).toBe('SECTION');
	expect(paragraph?.firstChild?.marks.map((mark) => mark.type.name)).toStrictEqual(['strong']);
	expect(list?.lastChild?.textContent).toBe('Next');
});

it('uses the quote paragraphs as the list item content', () => {
	const list = new WikiMarkupTransformer().parse('* {quote}*Quoted*{quote}\n* Next').firstChild;
	const paragraph = list?.firstChild?.firstChild;

	expect(paragraph?.type.name).toBe('paragraph');
	expect(paragraph?.firstChild?.text).toBe('Quoted');
	expect(paragraph?.firstChild?.marks.map((mark) => mark.type.name)).toStrictEqual(['strong']);
	expect(list?.lastChild?.textContent).toBe('Next');
});
