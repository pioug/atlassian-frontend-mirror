import { MarkdownTransformer } from '../../index';

it('keeps the image and styled text within the same blockquote', () => {
	const quote = new MarkdownTransformer().parse(
		'> *Before* ![Diagram](diagram.png) **After**',
	).firstChild;

	expect(quote?.toJSON()).toMatchObject({
		type: 'blockquote',
		content: [
			{ type: 'paragraph', content: [{ text: 'Before', marks: [{ type: 'em' }] }, { text: ' ' }] },
			{
				type: 'mediaSingle',
				content: [{ type: 'media', attrs: { url: 'diagram.png', alt: 'Diagram' } }],
			},
			{
				type: 'paragraph',
				content: [{ text: ' ' }, { text: 'After', marks: [{ type: 'strong' }] }],
			},
		],
	});
});
