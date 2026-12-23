import {
	doc,
	em,
	h1,
	h2,
	img,
	p,
	strong,
	media,
	mediaSingle,
	caption,
	table,
	td,
	th,
	tr,
} from '@atlaskit/editor-test-helpers/doc-builder';
import { defaultSchema } from '@atlaskit/editor-test-helpers/schema';

import { MarkdownSerializer } from '../../serializer';
import { marks, nodes } from '../../serializer-nodes';

// @ts-expect-error - Our node definitions are not compatible with prosemirror-markdown types
const markdownSerializer = new MarkdownSerializer(nodes, marks);

describe('BitbucketTransformer: serializer', () => {
	describe('image', () => {
		it('with no alt to serialize', () => {
			expect(
				markdownSerializer.serialize(
					doc(
						p(
							img({
								src: 'http://example.com',
							})(),
						),
					)(defaultSchema),
				),
			).toEqual('![](http://example.com)');
		});

		it('with alt and no title to serialize', () => {
			expect(
				markdownSerializer.serialize(
					doc(
						p(
							img({
								src: 'http://example.com',
								alt: 'an image',
							})(),
						),
					)(defaultSchema),
				),
			).toEqual('![an image](http://example.com)');
		});

		it('with alt and title to serialize', () => {
			expect(
				markdownSerializer.serialize(
					doc(
						p(
							img({
								src: 'http://example.com',
								alt: 'an image',
								title: 'a title',
							})(),
						),
					)(defaultSchema),
				),
			).toEqual("![an image](http://example.com 'a title')");
		});

		it('with title containing double-quote to serialize without escaping', () => {
			expect(
				markdownSerializer.serialize(
					doc(
						p(
							img({
								src: 'http://example.com',
								alt: 'an image',
								title: 'a " "title"',
							})(),
						),
					)(defaultSchema),
				),
			).toEqual('![an image](http://example.com \'a " "title"\')');
		});

		it('with alt containing quotes to serialize', () => {
			expect(
				markdownSerializer.serialize(
					doc(
						p(
							img({
								src: 'http://example.com',
								alt: '\'an\' "image"',
							})(),
						),
					)(defaultSchema),
				),
			).toEqual('![\'an\' "image"](http://example.com)');
		});

		it('inline with text to serialize', () => {
			expect(
				markdownSerializer.serialize(
					doc(
						p(
							'foo ',
							img({
								src: 'http://example.com',
								alt: 'an image',
								title: 'a title',
							})(),
							' bar',
						),
					)(defaultSchema),
				),
			).toEqual("foo ![an image](http://example.com 'a title') bar");
		});

		it('in heading to serialize', () => {
			expect(
				markdownSerializer.serialize(
					doc(
						h1(
							img({
								src: 'http://example.com',
								alt: 'an image',
								title: 'a title',
							})(),
							' foo',
						),
					)(defaultSchema),
				),
			).toEqual("# ![an image](http://example.com 'a title') foo");

			expect(
				markdownSerializer.serialize(
					doc(
						h2(
							img({
								src: 'http://example.com',
								alt: 'an image',
								title: 'a title',
							})(),
							' foo',
						),
					)(defaultSchema),
				),
			).toEqual("## ![an image](http://example.com 'a title') foo");
		});

		it('should escape the characters in image attributes', () => {
			expect(
				markdownSerializer.serialize(
					doc(
						p(
							img({
								src: 'http://exa()mple.com',
								alt: 'an ()example',
								title: 'An image ()example',
							})(),
						),
					)(defaultSchema),
				),
			).toEqual("![an \\(\\)example](http://exa()mple.com 'An image \\(\\)example')");
		});

		it(`shouldn't escape src`, () => {
			expect(
				markdownSerializer.serialize(
					doc(
						p(
							img({
								src: 'http://example.com/a_test_image-*+_|([]{}.png',
								alt: 'test image',
								title: 'A Test Image',
							})(),
						),
					)(defaultSchema),
				),
			).toEqual("![test image](http://example.com/a_test_image-*+_|([]{}.png 'A Test Image')");
		});
	});

	describe('external media', () => {
		it('should be serialized', () => {
			expect(
				markdownSerializer.serialize(
					doc(mediaSingle()(media({ url: 'http://path/to/image.jpg', type: 'external' })()))(
						defaultSchema,
					),
				),
			).toEqual("![](http://path/to/image.jpg){: data-layout='center' }\n");
		});

		it('should be serialized inside table', () => {
			expect(
				markdownSerializer.serialize(
					table()(
						tr(th({})(p('h1'))),
						tr(
							td({})(
								mediaSingle()(
									media({
										url: 'http://path/to/image.jpg',
										type: 'external',
									})(),
								),
							),
						),
					)(defaultSchema),
				),
			).toEqual("| h1 |\n| --- |\n| ![](http://path/to/image.jpg){: data-layout='center' } |\n");
		});

		it('should be serialized with resizing attributes', () => {
			expect(
				markdownSerializer.serialize(
					doc(
						mediaSingle({ layout: 'center', width: 30 })(
							media({ url: 'http://path/to/image.jpg', type: 'external' })(),
						),
					)(defaultSchema),
				),
			).toEqual("![](http://path/to/image.jpg){: data-width='30' data-layout='center' }\n");
		});

		it('should be serialized inside table with resizing attributes', () => {
			expect(
				markdownSerializer.serialize(
					table()(
						tr(th({})(p('h1'))),
						tr(
							td({})(
								mediaSingle({ layout: 'align-start', width: 50.5, widthType: 'percentage' })(
									media({
										url: 'http://path/to/image.jpg',
										type: 'external',
									})(),
								),
							),
						),
					)(defaultSchema),
				),
			).toEqual(
				"| h1 |\n| --- |\n| ![](http://path/to/image.jpg){: data-width='50.5' data-width-type='percentage' data-layout='align-start' } |\n",
			);
		});
	});

	describe('media with captions', () => {
		it('should serialize mediaSingle with simple caption as data attribute', () => {
			expect(
				markdownSerializer.serialize(
					doc(
						mediaSingle({ layout: 'center' })(
							media({ url: 'http://path/to/image.jpg', type: 'external' })(),
							caption('This is a simple caption'),
						),
					)(defaultSchema),
				),
			).toEqual(
				"![](http://path/to/image.jpg){: data-layout='center' data-caption='This is a simple caption' }\n",
			);
		});

		it('should serialize mediaSingle with complex caption content as data attribute', () => {
			expect(
				markdownSerializer.serialize(
					doc(
						mediaSingle({ layout: 'center' })(
							media({ url: 'http://path/to/image.jpg', type: 'external' })(),
							caption('Caption with ', strong('bold'), ' and ', em('italic'), ' text'),
						),
					)(defaultSchema),
				),
			).toEqual(
				"![](http://path/to/image.jpg){: data-layout='center' data-caption='Caption with &#42;&#42;bold&#42;&#42; and &#95;italic&#95; text' }\n",
			);
		});

		it('should serialize mediaSingle with caption and resizing attributes', () => {
			expect(
				markdownSerializer.serialize(
					doc(
						mediaSingle({ layout: 'align-start', width: 50.5, widthType: 'percentage' })(
							media({ url: 'http://path/to/image.jpg', type: 'external' })(),
							caption('Image with resizing and caption'),
						),
					)(defaultSchema),
				),
			).toEqual(
				"![](http://path/to/image.jpg){: data-width='50.5' data-width-type='percentage' data-layout='align-start' data-caption='Image with resizing and caption' }\n",
			);
		});

		it('should serialize mediaSingle without caption (backward compatibility)', () => {
			expect(
				markdownSerializer.serialize(
					doc(
						mediaSingle({ layout: 'center' })(
							media({ url: 'http://path/to/image.jpg', type: 'external' })(),
						),
					)(defaultSchema),
				),
			).toEqual("![](http://path/to/image.jpg){: data-layout='center' }\n");
		});

		it('should serialize mediaSingle with caption in table context', () => {
			expect(
				markdownSerializer.serialize(
					table()(
						tr(th({})(p('Header'))),
						tr(
							td({})(
								mediaSingle()(
									media({ url: 'http://path/to/image.jpg', type: 'external' })(),
									caption('Table caption'),
								),
							),
						),
					)(defaultSchema),
				),
			).toEqual(
				"| Header |\n| --- |\n| ![](http://path/to/image.jpg){: data-layout='center' data-caption='Table caption' } |\n",
			);
		});

		it('should serialize table cell with text and mediaSingle with proper spacing', () => {
			expect(
				markdownSerializer.serialize(
					table()(
						tr(th({})(p('Header'))),
						tr(
							td({})(
								p('Some text before image'),
								mediaSingle()(
									media({ url: 'http://path/to/image.jpg', type: 'external' })(),
									caption('Image caption'),
								),
								p('Some text after image'),
							),
						),
					)(defaultSchema),
				),
			).toEqual(
				"| Header |\n| --- |\n| Some text before image ![](http://path/to/image.jpg){: data-layout='center' data-caption='Image caption' } Some text after image |\n",
			);
		});

		it('should serialize mediaSingle with empty caption', () => {
			expect(
				markdownSerializer.serialize(
					doc(
						mediaSingle({ layout: 'center' })(
							media({ url: 'http://path/to/image.jpg', type: 'external' })(),
							caption(''),
						),
					)(defaultSchema),
				),
			).toEqual("![](http://path/to/image.jpg){: data-layout='center' }\n");
		});

		it('should serialize multiple mediaSingle with captions', () => {
			expect(
				markdownSerializer.serialize(
					doc(
						mediaSingle()(
							media({ url: 'http://path/to/image1.jpg', type: 'external' })(),
							caption('First image caption'),
						),
						p('Some text between images'),
						mediaSingle()(
							media({ url: 'http://path/to/image2.jpg', type: 'external' })(),
							caption('Second image caption'),
						),
					)(defaultSchema),
				),
			).toEqual(
				"![](http://path/to/image1.jpg){: data-layout='center' data-caption='First image caption' }\nSome text between images\n\n![](http://path/to/image2.jpg){: data-layout='center' data-caption='Second image caption' }\n",
			);
		});

		it('should escape single quotes in caption data attributes', () => {
			expect(
				markdownSerializer.serialize(
					doc(
						mediaSingle({ layout: 'center' })(
							media({ url: 'http://path/to/image.jpg', type: 'external' })(),
							caption("Caption with 'single quotes'"),
						),
					)(defaultSchema),
				),
			).toEqual(
				"![](http://path/to/image.jpg){: data-layout='center' data-caption='Caption with &#39;single quotes&#39;' }\n",
			);
		});
	});
});
