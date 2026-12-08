import MarkdownIt from 'markdown-it';

import { MarkdownTransformer } from '../../index';
import { markdownItMedia } from '../../media';

describe('markdownItMedia', () => {
	const tokenizer = MarkdownIt('zero').enable('emphasis').use(markdownItMedia);

	it('normalizes the image destination and preserves nearby inline marks', () => {
		const tokens = tokenizer.parse('*Before*![diagram](<image name.png> "Title")*After*', {});
		const inline = tokens.filter((token) => token.type === 'inline');
		const media = tokens.find((token) => token.type === 'media');

		expect(media?.attrGet('url')).toBe('image%20name.png');
		expect(media?.attrGet('alt')).toBe('diagram');
		expect(inline.map((token) => token.children?.map((child) => child.type))).toStrictEqual([
			['em_open', 'text', 'em_close'],
			['em_open', 'text', 'em_close'],
		]);
	});

	it('emits adjacent images without empty paragraph tokens', () => {
		const tokens = tokenizer.parse('![A](a.png)![B](b.png)', {});

		expect(tokens.map((token) => token.type)).toStrictEqual([
			'media_single_open',
			'media',
			'media_single_close',
			'media_single_open',
			'media',
			'media_single_close',
		]);
	});

	it('preserves an incomplete image expression as inline text', () => {
		const tokens = tokenizer.parse('Text ![unfinished', {});

		expect(tokens.find((token) => token.type === 'inline')?.content).toBe('Text ![unfinished');
		expect(tokens.some((token) => token.type === 'media')).toBe(false);
	});
});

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

it('does not include the destination when the tokenizer rejects an image URL', () => {
	const tokenizer = MarkdownIt('zero').use(markdownItMedia);
	tokenizer.validateLink = (url) => url.endsWith('.png');

	const allowed = tokenizer
		.parse('![diagram](diagram.png)', {})
		.find(({ type }) => type === 'media');
	const rejected = tokenizer.parse('![draft](draft.txt)', {}).find(({ type }) => type === 'media');

	expect(allowed?.attrGet('url')).toBe('diagram.png');
	expect(rejected?.attrGet('url')).toBe('');
	expect(rejected?.attrGet('alt')).toBe('draft');
});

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
