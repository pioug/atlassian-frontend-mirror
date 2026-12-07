import { WikiMarkupTransformer } from '../../index';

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
