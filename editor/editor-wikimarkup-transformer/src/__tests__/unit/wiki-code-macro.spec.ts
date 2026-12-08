import { WikiMarkupTransformer } from '../../index';

describe('wiki code and quote macros', () => {
	const transformer = new WikiMarkupTransformer();

	it.each([['{code:java}*literal*{code}', '*literal*']])(
		'preserves markup characters within %j',
		(wiki, content) => {
			const block = transformer.parse(wiki).firstChild;

			expect(block?.type.name).toBe('codeBlock');
			expect(block?.textContent).toBe(content);
		},
	);

	it('retains the language supplied to the code macro', () => {
		expect(transformer.parse('{code:java}int n = 0;{code}').firstChild?.attrs.language).toBe(
			'java',
		);
	});
});

it('turns a code macro title into a separate strong paragraph', () => {
	const doc = new WikiMarkupTransformer().parse('{code:python|title=Example}\nprint(1)\n{code}');

	expect(doc.firstChild?.toJSON()).toMatchObject({
		type: 'paragraph',
		content: [{ type: 'text', text: 'Example', marks: [{ type: 'strong' }] }],
	});
	expect(doc.lastChild?.toJSON()).toMatchObject({
		type: 'codeBlock',
		attrs: { language: 'python' },
		content: [{ text: 'print(1)' }],
	});
});

it.each(['objc', 'OBJC'])('normalizes the %s language alias', (language) => {
	const code = new WikiMarkupTransformer().parse(`{code:${language}}int count;{code}`).firstChild;

	expect(code?.type.name).toBe('codeBlock');
	expect(code?.attrs.language).toBe('objective-c');
	expect(code?.textContent).toBe('int count;');
});

it('creates an empty Java block when the legacy language is unknown', () => {
	const block = new WikiMarkupTransformer().parse('{code:unlisted}\n \n{code}').firstChild;

	expect(block?.type.name).toBe('codeBlock');
	expect(block?.attrs.language).toBe('java');
	expect(block?.childCount).toBe(0);
});
