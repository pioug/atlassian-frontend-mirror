import { MarkdownTransformer } from '../../index';

it('keeps an image in the first item and preserves the following item', () => {
	const list = new MarkdownTransformer().parse(
		'- Before ![Diagram](diagram.png) after\n- Next item',
	).firstChild;

	expect(list?.toJSON()).toMatchObject({
		type: 'bulletList',
		content: [
			{
				type: 'listItem',
				content: [
					{ type: 'paragraph', content: [{ type: 'text', text: 'Before ' }] },
					{ type: 'mediaSingle', content: [{ type: 'media', attrs: { alt: 'Diagram' } }] },
					{ type: 'paragraph', content: [{ type: 'text', text: ' after' }] },
				],
			},
			{ type: 'listItem', content: [{ type: 'paragraph', content: [{ text: 'Next item' }] }] },
		],
	});
});
