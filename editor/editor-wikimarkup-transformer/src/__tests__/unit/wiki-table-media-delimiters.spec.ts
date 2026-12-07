import { WikiMarkupTransformer } from '../../index';

it('keeps a wiki image with attributes in a single table cell', () => {
	const row = new WikiMarkupTransformer().parse('|!preview.png|width=70,alt="Preview"!|Next|')
		.firstChild?.firstChild;

	expect(row?.childCount).toBe(2);
	expect(row?.firstChild?.firstChild?.toJSON()).toMatchObject({
		type: 'mediaSingle',
		content: [{ type: 'media', attrs: { id: 'preview.png', width: 70, alt: 'Preview' } }],
	});
	expect(row?.lastChild?.textContent).toBe('Next');
});
