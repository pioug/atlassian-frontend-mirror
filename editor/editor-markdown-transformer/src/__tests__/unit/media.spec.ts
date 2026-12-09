import MarkdownIt from 'markdown-it';

// eslint-disable-next-line import/no-extraneous-dependencies -- Removed import for fixing circular dependencies
import {
	doc,
	blockquote,
	code_block,
	p,
	strong,
	ul,
	li,
	media,
	mediaSingle,
	table,
	tr,
	th,
	td,
	ol,
} from '@atlaskit/editor-test-helpers/doc-builder';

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

describe('MarkdownTransformer', () => {
	const transformer = new MarkdownTransformer();

	const mediaNode = ({ url = 'image.jpg', alt = undefined }: { alt?: string; url?: string } = {}) =>
		mediaSingle()(media({ url, type: 'external', alt })());

	describe('media', () => {
		it('should preserve text and image order across separate paragraphs', () => {
			const md = 'First ![](a.png) here.\n\nSecond.\n\nThird ![](b.png) end.';

			expect(transformer.parse(md)).toEqualDocument(
				doc(
					p('First '),
					mediaNode({ url: 'a.png' }),
					p(' here.'),
					p('Second.'),
					p('Third '),
					mediaNode({ url: 'b.png' }),
					p(' end.'),
				),
			);
		});

		it('should preserve paragraphs between image-only paragraphs', () => {
			const md = '![](a.png)\n\nMiddle.\n\n![](b.png)\n\nAfter.';

			expect(transformer.parse(md)).toEqualDocument(
				doc(mediaNode({ url: 'a.png' }), p('Middle.'), mediaNode({ url: 'b.png' }), p('After.')),
			);
		});

		it('should preserve multiple images and formatting across paragraphs', () => {
			const md =
				'**First** ![a](a.png) between ![b](b.png) **tail**\n\n**Next** ![c](c.png) **end**';

			expect(transformer.parse(md)).toEqualDocument(
				doc(
					p(strong('First'), ' '),
					mediaNode({ url: 'a.png', alt: 'a' }),
					p(' between '),
					mediaNode({ url: 'b.png', alt: 'b' }),
					p(' ', strong('tail')),
					p(strong('Next'), ' '),
					mediaNode({ url: 'c.png', alt: 'c' }),
					p(' ', strong('end')),
				),
			);
		});

		it('should preserve separate list items containing images', () => {
			const md = '* First ![](a.png) tail\n* Middle\n* Last ![](b.png) end';

			expect(transformer.parse(md)).toEqualDocument(
				doc(
					ul(
						li(p('First '), mediaNode({ url: 'a.png' }), p(' tail')),
						li(p('Middle')),
						li(p('Last '), mediaNode({ url: 'b.png' }), p(' end')),
					),
				),
			);
		});

		it('should preserve nested ordered lists and following paragraphs', () => {
			const md = '1. Outer\n   1. First ![](a.png) tail\n   2. Last ![](b.png) end\n\nAfter.';

			expect(transformer.parse(md)).toEqualDocument(
				doc(
					ol({ order: 1 })(
						li(
							p('Outer'),
							ol({ order: 1 })(
								li(p('First '), mediaNode({ url: 'a.png' }), p(' tail')),
								li(p('Last '), mediaNode({ url: 'b.png' }), p(' end')),
							),
						),
					),
					p('After.'),
				),
			);
		});

		it('should preserve images and text across table cells and rows', () => {
			const md = '|One|Two|\n|---|---|\n|First ![](a.png) tail|Middle|\n|Text|Last ![](b.png) end|';

			expect(transformer.parse(md)).toEqualDocument(
				doc(
					table()(
						tr(th()(p('One')), th()(p('Two'))),
						tr(td()(p('First '), mediaNode({ url: 'a.png' }), p(' tail')), td()(p('Middle'))),
						tr(td()(p('Text')), td()(p('Last '), mediaNode({ url: 'b.png' }), p(' end'))),
					),
				),
			);
		});

		it('should allow for empty alt character', () => {
			const md = `![](image.jpg)`;
			expect(transformer.parse(md)).toEqualDocument(doc(mediaNode()));
		});

		it('should support alt text characters', () => {
			const md = `![Some crazy ! alt text %^&*"{}](image.jpg)`;
			expect(transformer.parse(md)).toEqualDocument(
				doc(mediaNode({ alt: 'Some crazy ! alt text %^&*"{}' })),
			);
		});

		it('should split paragraphs with images', () => {
			const md = `Hello ![image](image.jpg) **World**`;
			expect(transformer.parse(md)).toEqualDocument(
				doc(p('Hello '), mediaNode({ alt: 'image' }), p(' ', strong('World'))),
			);
		});

		it('should support multiple images', () => {
			const md = `Hello ![](image.jpg) **World** ![](image2.jpg)`;

			expect(transformer.parse(md)).toEqualDocument(
				doc(
					p('Hello '),
					mediaNode(),
					p(' ', strong('World'), ' '),
					mediaNode({ url: 'image2.jpg' }),
				),
			);
		});

		it('should support images in lists', () => {
			const md = `* Hello ![my alt text](image.jpg)`;

			expect(transformer.parse(md)).toEqualDocument(
				doc(ul(li(p('Hello '), mediaNode({ alt: 'my alt text' })))),
			);
		});

		it('should support images in blockquotes', () => {
			const md = `> Hello ![my alt text](image.jpg) **World**`;

			expect(transformer.parse(md)).toEqualDocument(
				doc(blockquote(p('Hello '), mediaNode({ alt: 'my alt text' }), p(' ', strong('World')))),
			);
		});

		it('should support images in tables', () => {
			const md = `|One|Two|Three|
|----|----|----|
|One|Hello![](image.jpg)World|Three|`;

			expect(transformer.parse(md)).toEqualDocument(
				doc(
					table()(
						tr(th()(p('One')), th()(p('Two')), th()(p('Three'))),
						tr(td()(p('One')), td()(p('Hello'), mediaNode(), p('World')), td()(p('Three'))),
					),
				),
			);
		});
	});

	describe('Blockquote', () => {
		describe('List within a blockquote', () => {
			it('should support media inside an orderedlist within a quote', () => {
				const md = `> * ![](image.jpg)`;
				expect(transformer.parse(md)).toEqualDocument(doc(blockquote(ul(li(mediaNode())))));
			});
			it('should support media inside an orderedlist within a blockquote', () => {
				const md = `> 1. ![](image.jpg)`;
				expect(transformer.parse(md)).toEqualDocument(
					doc(blockquote(ol({ order: 1 })(li(mediaNode())))),
				);
			});
			it('should support codeblock & media inside an orderedlist within a same blockquote', () => {
				const CODE_FENCE = '```';
				const md = `> 1. ${CODE_FENCE}\n> 2. ![](image.jpg)\n> 3. https://example.com`;
				expect(transformer.parse(md)).toEqualDocument(
					doc(
						blockquote(
							ol({ order: 1 })(li(code_block()()), li(mediaNode()), li(p('https://example.com'))),
						),
					),
				);
			});
		});

		it('should parse a media single nested in a blockquote', () => {
			const md = '> ![Some alt text](image.jpg)';
			expect(transformer.parse(md)).toEqualDocument(
				doc(
					blockquote(
						mediaSingle()(media({ url: 'image.jpg', type: 'external', alt: 'Some alt text' })()),
					),
				),
			);
		});

		// Media group isn't supported, parses as multiple media singles
		it('should parse a media group nested in a blockquote', () => {
			const md = '> ![This is image 1](image1.jpg)![This is image 2](image2.jpg)';
			expect(transformer.parse(md)).toEqualDocument(
				doc(
					blockquote(
						mediaSingle()(media({ url: 'image1.jpg', type: 'external', alt: 'This is image 1' })()),
						mediaSingle()(media({ url: 'image2.jpg', type: 'external', alt: 'This is image 2' })()),
					),
				),
			);
		});
	});
});
