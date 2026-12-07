import { WikiMarkupTransformer } from '../../index';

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

	it('consumes an unpaired anchor without adding text', () => {
		expect(transformer.parse('Before{anchor:target} after').textContent).toBe('Before after');
	});
});
