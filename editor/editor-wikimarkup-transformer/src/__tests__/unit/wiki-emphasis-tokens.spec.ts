import { WikiMarkupTransformer } from '../../index';

describe('wiki delimiter formatting', () => {
	const transformer = new WikiMarkupTransformer();

	it.each([
		['*strong*', 'strong', 'strong'],
		['_emphasis_', 'emphasis', 'em'],
		['-removed-', 'removed', 'strike'],
		['+added+', 'added', 'underline'],
	])('parses the balanced delimiters in %j', (markup, text, markType) => {
		const node = transformer.parse(markup).firstChild?.firstChild;

		expect(node?.text).toBe(text);
		expect(node?.marks.map((mark) => mark.type.name)).toStrictEqual([markType]);
	});

	it.each(['*unclosed', 'word_inner_text', 'one+two+three'])(
		'keeps unbalanced or embedded delimiters literal in %j',
		(markup) => {
			expect(transformer.parse(markup).textContent).toBe(markup);
		},
	);
});
