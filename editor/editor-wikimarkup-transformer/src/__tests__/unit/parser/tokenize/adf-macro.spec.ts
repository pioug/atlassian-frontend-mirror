import { WikiMarkupTransformer } from '../../../../index';

describe('wiki ADF and anchor macros', () => {
	const transformer = new WikiMarkupTransformer();

	it('builds the node serialized in a valid ADF macro', () => {
		const doc = transformer.parse(
			'{adf:display=block}{"type":"paragraph","content":[{"type":"text","text":"From ADF"}]}{adf}',
		);

		expect(doc.firstChild?.type.name).toBe('paragraph');
		expect(doc.firstChild?.textContent).toBe('From ADF');
	});

	it('returns a code block for a malformed payload', () => {
		const doc = transformer.parse('{adf:display=block}bad payload{adf}');

		expect(doc.firstChild?.type.name).toBe('codeBlock');
		expect(doc.firstChild?.textContent).toBe('Invalid ADF Macro: bad payload');
	});
});

it('creates an empty code block for an empty ADF macro between paragraphs', () => {
	const doc = new WikiMarkupTransformer().parse('Before\n{adf}{adf}\nAfter');

	expect(doc.childCount).toBe(3);
	expect(doc.firstChild?.textContent).toBe('Before');
	expect(doc.child(1).type.name).toBe('codeBlock');
	expect(doc.child(1).childCount).toBe(0);
	expect(doc.lastChild?.textContent).toBe('After');
});
