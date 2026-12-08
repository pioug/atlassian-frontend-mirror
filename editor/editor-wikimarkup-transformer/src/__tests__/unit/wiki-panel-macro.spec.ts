import { WikiMarkupTransformer } from '../../index';

describe('wiki color attributes', () => {
	it('creates a typed panel through the public parser', () => {
		const node = new WikiMarkupTransformer().parse(
			'{panel:bgColor=rgb(255, 250, 230)}Details{panel}',
		).firstChild;

		expect(node?.type.name).toBe('panel');
		expect(node?.attrs.panelType).toBe('warning');
		expect(node?.textContent).toBe('Details');
	});
});

it.each(['{panel}{panel}', '{panel}\n\n{panel}'])(
	'creates an editable paragraph for %s',
	(wiki) => {
		const panel = new WikiMarkupTransformer().parse(wiki).firstChild;

		expect(panel?.type.name).toBe('panel');
		expect(panel?.childCount).toBe(1);
		expect(panel?.firstChild?.type.name).toBe('paragraph');
		expect(panel?.firstChild?.childCount).toBe(0);
	},
);

it('splits a panel around a code block and preserves both panel sections', () => {
	const wiki = '{panel:bgColor=#ffebe6}\nBefore\n{code:java}value{code}\nAfter\n{panel}';
	const doc = new WikiMarkupTransformer().parse(wiki);

	expect(doc.childCount).toBe(3);
	expect(doc.child(0).attrs.panelType).toBe('error');
	expect(doc.child(0).textContent).toBe('Before');
	expect(doc.child(1).type.name).toBe('codeBlock');
	expect(doc.child(1).textContent).toBe('value');
	expect(doc.child(2).attrs.panelType).toBe('error');
	expect(doc.child(2).textContent).toBe('After');
});

it('keeps the title and the body in a panel styled with unprefixed hex', () => {
	const panel = new WikiMarkupTransformer().parse(
		'{panel:bgColor=ffebe6|title=Notes}Body{panel}',
	).firstChild;

	expect(panel?.attrs.panelType).toBe('error');
	expect(panel?.firstChild?.toJSON()).toMatchObject({
		type: 'paragraph',
		content: [{ text: 'Notes', marks: [{ type: 'strong' }] }],
	});
	expect(panel?.lastChild?.textContent).toBe('Body');
});
