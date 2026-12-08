import { WikiMarkupTransformer } from '../../index';

describe('wiki code and quote macros', () => {
	const transformer = new WikiMarkupTransformer();

	it.each([['{noformat}*literal*{noformat}', '*literal*']])(
		'preserves markup characters within %j',
		(wiki, content) => {
			const block = transformer.parse(wiki).firstChild;

			expect(block?.type.name).toBe('codeBlock');
			expect(block?.textContent).toBe(content);
		},
	);
});

it('keeps the title and follows it with an empty code block', () => {
	const doc = new WikiMarkupTransformer().parse('{noformat:title=Transcript}\n \n{noformat}');

	expect(doc.firstChild?.toJSON()).toMatchObject({
		type: 'paragraph',
		content: [{ text: 'Transcript', marks: [{ type: 'strong' }] }],
	});
	expect(doc.lastChild?.type.name).toBe('codeBlock');
	expect(doc.lastChild?.childCount).toBe(0);
});
