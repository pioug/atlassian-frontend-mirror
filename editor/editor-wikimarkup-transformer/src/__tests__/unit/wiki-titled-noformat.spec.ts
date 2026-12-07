import { WikiMarkupTransformer } from '../../index';

it('keeps the title and follows it with an empty code block', () => {
	const doc = new WikiMarkupTransformer().parse('{noformat:title=Transcript}\n \n{noformat}');

	expect(doc.firstChild?.toJSON()).toMatchObject({
		type: 'paragraph',
		content: [{ text: 'Transcript', marks: [{ type: 'strong' }] }],
	});
	expect(doc.lastChild?.type.name).toBe('codeBlock');
	expect(doc.lastChild?.childCount).toBe(0);
});
