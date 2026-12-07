import { WikiMarkupTransformer } from '../../index';

describe('wiki code and quote macros', () => {
	const transformer = new WikiMarkupTransformer();

	it.each([
		['{code:java}*literal*{code}', '*literal*'],
		['{noformat}*literal*{noformat}', '*literal*'],
	])('preserves markup characters within %j', (wiki, content) => {
		const block = transformer.parse(wiki).firstChild;

		expect(block?.type.name).toBe('codeBlock');
		expect(block?.textContent).toBe(content);
	});

	it('retains the language supplied to the code macro', () => {
		expect(transformer.parse('{code:java}int n = 0;{code}').firstChild?.attrs.language).toBe(
			'java',
		);
	});

	it('parses a quote macro as a blockquote with formatted content', () => {
		const block = transformer.parse('{quote}*Quoted*{quote}').firstChild;

		expect(block?.type.name).toBe('blockquote');
		expect(block?.firstChild?.firstChild?.text).toBe('Quoted');
		expect(block?.firstChild?.firstChild?.marks[0]?.type.name).toBe('strong');
	});
});
