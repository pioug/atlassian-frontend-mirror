import { WikiMarkupTransformer } from '../../index';

it('starts a new list each time a top-level marker changes type', () => {
	const doc = new WikiMarkupTransformer().parse('* First\n# Second\n* Third');

	expect(doc.toJSON().content).toMatchObject([
		{ type: 'bulletList', content: [{ content: [{ content: [{ text: 'First' }] }] }] },
		{ type: 'orderedList', content: [{ content: [{ content: [{ text: 'Second' }] }] }] },
		{ type: 'bulletList', content: [{ content: [{ content: [{ text: 'Third' }] }] }] },
	]);
});
