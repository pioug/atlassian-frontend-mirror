import { MarkdownTransformer } from '../../index';

it('keeps an image in its own cell and preserves the adjacent cell', () => {
	const table = new MarkdownTransformer().parse(
		'| Diagram | Notes |\n| --- | --- |\n| ![Preview](preview.png) | Draft |',
	).firstChild;

	expect(table?.type.name).toBe('table');
	expect(table?.lastChild?.firstChild?.firstChild?.toJSON()).toMatchObject({
		type: 'mediaSingle',
		content: [{ type: 'media', attrs: { alt: 'Preview', url: 'preview.png' } }],
	});
	expect(table?.lastChild?.lastChild?.textContent).toBe('Draft');
});
