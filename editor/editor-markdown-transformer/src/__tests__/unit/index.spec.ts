import MarkdownIt from 'markdown-it';

import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { JSONTransformer } from '@atlaskit/editor-json-transformer/JSONTransformer-2';
import type { JSONDocNode } from '@atlaskit/editor-json-transformer/types';
import { Schema } from '@atlaskit/editor-prosemirror/model';
import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';
// eslint-disable-next-line import/no-extraneous-dependencies -- Removed import for fixing circular dependencies
import {
	backgroundColor,
	code_block,
	doc,
	h2,
	hardBreak,
	hr,
	p,
	code,
	em,
	strike,
	strong,
	blockquote,
	ul,
	li,
	ol,
} from '@atlaskit/editor-test-helpers/doc-builder';

import { MarkdownTransformer } from '../../index';

describe('Markdown block parsing', () => {
	const transformer = new MarkdownTransformer();

	it.each(['## Build notes', 'Build notes\n-----------'])('parses the heading in %j', (input) => {
		expect(transformer.parse(input)).toEqualDocument(doc(h2('Build notes')));
	});

	it('produces a hard break inside a paragraph and a separate horizontal rule', () => {
		expect(transformer.parse('First\\\nsecond\n\n---')).toEqualDocument(
			doc(p('First', hardBreak(), 'second'), hr()),
		);
	});

	it('keeps Markdown syntax literal in an indented code block', () => {
		expect(transformer.parse('    **literal**')).toEqualDocument(doc(code_block()('**literal**')));
	});
});

describe('Markdown inline parsing', () => {
	const transformer = new MarkdownTransformer();

	it('keeps formatting on the corresponding text segment', () => {
		expect(transformer.parse('*one* **two** ~~three~~ `four`')).toEqualDocument(
			doc(p(em('one'), ' ', strong('two'), ' ', strike('three'), ' ', code('four'))),
		);
	});

	it('decodes entities and escapes while leaving raw HTML as text', () => {
		expect(transformer.parse('&amp; \\* <em>text</em>')).toEqualDocument(
			doc(p('& * <em>text</em>')),
		);
	});

	it('keeps the label and destination from an explicit link', () => {
		const link = transformer.parse('[Read](https://example.com/docs)').firstChild?.firstChild;

		expect(link?.text).toBe('Read');
		expect(link?.marks[0]?.type.name).toBe('link');
		expect(link?.marks[0]?.attrs.href).toBe('https://example.com/docs');
	});
});

describe('MarkdownTransformer schema boundaries', () => {
	it('keeps disabled syntax as text in a paragraphs-only schema', () => {
		const schema = new Schema({
			nodes: {
				doc: { content: 'paragraph+' },
				paragraph: { content: 'text*' },
				text: {},
			},
		});
		const transformer = new MarkdownTransformer(schema, MarkdownIt('zero'));

		expect(transformer.parse('## Title\n\n*Text* ![photo](photo.png)').toJSON()).toStrictEqual({
			type: 'doc',
			content: [
				{ type: 'paragraph', content: [{ type: 'text', text: '## Title' }] },
				{ type: 'paragraph', content: [{ type: 'text', text: '*Text* ![photo](photo.png)' }] },
			],
		});
	});

	it('reports that encoding is unavailable', () => {
		const transformer = new MarkdownTransformer();

		expect(() => transformer.encode(transformer.parse('text'))).toThrow(
			'This is not implemented yet',
		);
	});
});

it('uses a reference definition for a link while keeping an unresolved reference literal', () => {
	const schema = new Schema({
		nodes: {
			doc: { content: 'paragraph+' },
			paragraph: { content: 'text*' },
			text: {},
		},
		marks: { link: { attrs: { href: {}, title: { default: null } } } },
	});
	const transformer = new MarkdownTransformer(schema, MarkdownIt('zero'));
	const input =
		'[Guide][help] and [missing][none]\n\n[help]: https://example.com/docs "Help center"';
	const paragraph = transformer.parse(input).firstChild;

	expect(paragraph?.firstChild?.marks[0]?.attrs).toMatchObject({
		href: 'https://example.com/docs',
		title: 'Help center',
	});
	expect(paragraph?.lastChild?.text).toBe(' and [missing][none]');
});

describe('MarkdownTransformer highlights', () => {
	const transformer = new MarkdownTransformer();

	const highlight = backgroundColor({ color: '#f8e6a0' });
	const optedInTransformer = new MarkdownTransformer(undefined, undefined, {
		enableHighlights: true,
	});

	it('keeps highlight syntax literal by default', () => {
		const markdown = 'Before ==highlighted== after';
		expect(transformer.parse(markdown)).toEqualDocument(doc(p(markdown)));
	});

	it('converts ==highlighted== to a yellow background mark when opted in', () => {
		expect(optedInTransformer.parse('Before ==highlighted== after')).toEqualDocument(
			doc(p('Before ', highlight('highlighted'), ' after')),
		);
	});

	it('follows markdown-it-mark for triple equals delimiters', () => {
		expect(optedInTransformer.parse('===long fence===')).toEqualDocument(
			doc(p('=', highlight('long fence'), '=')),
		);
	});

	it('preserves inline Markdown within a highlight', () => {
		expect(optedInTransformer.parse('==**bold** and *italic*==')).toEqualDocument(
			doc(p(highlight(strong('bold'), ' and ', em('italic')))),
		);
	});

	it('keeps text highlighted on both sides of inline code', () => {
		expect(optedInTransformer.parse('==before `code` after==')).toEqualDocument(
			doc(p(highlight('before '), code('code'), highlight(' after'))),
		);
	});

	it('keeps the outer highlight active after a nested highlight', () => {
		expect(optedInTransformer.parse('==outer ==inner== tail==')).toEqualDocument(
			doc(p(highlight('outer inner tail'))),
		);
	});

	it.each([
		['\\==escaped==', '==escaped=='],
		['\\<mark>escaped</mark>', '<mark>escaped</mark>'],
		['==unmatched', '==unmatched'],
		['<mark>unmatched', '<mark>unmatched'],
		['<mark>plain</mark>', '<mark>plain</mark>'],
		['<mark class="note">plain</mark>', '<mark class="note">plain</mark>'],
		['<span>plain</span>', '<span>plain</span>'],
	])('keeps %s as literal text', (markdown, text) => {
		expect(optedInTransformer.parse(markdown)).toEqualDocument(doc(p(text)));
	});

	it('preserves highlight syntax in inline and fenced code', () => {
		const markdown = '`==inline== <mark>code</mark>`\n\n~~~\n==block== <mark>code</mark>\n~~~';
		const parsed = optedInTransformer.parse(markdown);

		expect(parsed.firstChild?.firstChild?.toJSON()).toMatchObject({
			text: '==inline== <mark>code</mark>',
			marks: [{ type: 'code' }],
		});
		expect(parsed.lastChild?.textContent).toBe('==block== <mark>code</mark>');
	});

	it('still supports equals-style headings', () => {
		expect(optedInTransformer.parse('Heading\n=======').firstChild?.toJSON()).toMatchObject({
			type: 'heading',
			attrs: { level: 1 },
		});
	});

	it('scopes the highlight option to each transformer sharing a tokenizer', () => {
		const markdown = '==one== and <mark>two</mark>';
		const tokenizer = MarkdownIt('zero');
		const optedIn = new MarkdownTransformer(undefined, tokenizer, { enableHighlights: true });
		const optedOut = new MarkdownTransformer(undefined, tokenizer, { enableHighlights: false });

		expect(optedIn.parse(markdown)).toEqualDocument(
			doc(p(highlight('one'), ' and <mark>two</mark>')),
		);

		expect(optedOut.parse(markdown)).toEqualDocument(doc(p(markdown)));
		expect(tokenizer.render(markdown)).toBe('<p>==one== and &lt;mark&gt;two&lt;/mark&gt;</p>\n');
	});

	it('keeps syntax literal for schemas without a background color mark on a shared tokenizer', () => {
		const schema = new Schema({
			nodes: { doc: { content: 'paragraph+' }, paragraph: { content: 'text*' }, text: {} },
		});
		const markdown = '==one== and <mark>two</mark>';
		const tokenizer = MarkdownIt('zero');
		const supportedTransformer = new MarkdownTransformer(undefined, tokenizer, {
			enableHighlights: true,
		});
		const unsupportedTransformer = new MarkdownTransformer(schema, tokenizer, {
			enableHighlights: true,
		});

		expect(supportedTransformer.parse(markdown)).toEqualDocument(
			doc(p(highlight('one'), ' and <mark>two</mark>')),
		);
		expect(unsupportedTransformer.parse(markdown).textContent).toBe(markdown);
	});
});

describe('MarkdownTransformer', () => {
	const transformer = new MarkdownTransformer();

	describe('media', () => {
		it('should not parse images in code blocks', () => {
			const CODE_FENCE = '```';
			const md = `${CODE_FENCE}
Hello
![my alt text](image.jpg)
${CODE_FENCE}`;

			expect(transformer.parse(md)).toEqualDocument(
				doc(code_block()('Hello\n![my alt text](image.jpg)')),
			);
		});
	});

	describe('Code block', () => {
		it('should trim whitespaces around language definition', () => {
			const CODE_FENCE = '```';
			const md = `${CODE_FENCE}   java
int a = 3;
${CODE_FENCE}`;

			expect(transformer.parse(md)).toEqualDocument(
				doc(code_block({ language: 'java' })('int a = 3;')),
			);
		});

		it('should work without language definition', () => {
			const CODE_FENCE = '```';
			const md = `${CODE_FENCE}
int a = 3;
${CODE_FENCE}`;

			expect(transformer.parse(md)).toEqualDocument(doc(code_block()('int a = 3;')));
		});
	});

	describe('Link', () => {
		it('should not linkify urls and email addresses', () => {
			const md = `Does not link url https://example.com, hostname test.example.com and email address example@example.com`;

			expect(transformer.parse(md)).toEqualDocument(
				doc(
					p(
						'Does not link url https://example.com, hostname test.example.com and email address example@example.com',
					),
				),
			);
		});
	});

	describe('Lists', () => {
		it('should convert lists starting at 0 to an ordered list with an order attribute', () => {
			const md = `0. One\n1. Two\n2. Three`;

			expect(transformer.parse(md)).toEqualDocument(
				doc(ol({ order: 0 })(li(p('One')), li(p('Two')), li(p('Three')))),
			);
		});
		it('should convert lists starting at 1 to an ordered list with an order attribute', () => {
			const md = `1. One\n2. Two\n3. Three`;

			expect(transformer.parse(md)).toEqualDocument(
				doc(ol({ order: 1 })(li(p('One')), li(p('Two')), li(p('Three')))),
			);
		});
		it('should convert lists starting at a number > 1 to an ordered list with an order attribute', () => {
			const md = `6. One\n7. Two\n8. Three`;

			expect(transformer.parse(md)).toEqualDocument(
				doc(ol({ order: 6 })(li(p('One')), li(p('Two')), li(p('Three')))),
			);
		});
		it('should NOT convert lists starting at a decimal number (1.999) to an ordered list', () => {
			const md = `1.999 One\n2. Two\n3. Three`;

			expect(transformer.parse(md)).toEqualDocument(doc(p(`1.999 One\n2. Two\n3. Three`)));
		});
		it('should NOT convert lists starting at a negative number to an ordered list', () => {
			const md = `-3. One\n-2. Two\n-1. Three`;

			expect(transformer.parse(md)).toEqualDocument(doc(p(`-3. One\n-2. Two\n-1. Three`)));
		});
	});

	describe('Blockquote', () => {
		describe('List within a blockquote', () => {
			it('should nest an unordered list inside a blockquote', () => {
				const md = `> - item 1\n> - item 2`;
				expect(transformer.parse(md)).toEqualDocument(
					doc(blockquote(ul(li(p('item 1')), li(p('item 2'))))),
				);
			});
			it('should support complex nested unordered list inside a blockquote', () => {
				const md = `> * level 1\n>\n>     * level 1.1\n>     * level 1.2`;
				expect(transformer.parse(md)).toEqualDocument(
					doc(blockquote(ul(li(p('level 1'), ul(li(p('level 1.1')), li(p('level 1.2'))))))),
				);
			});
			it('should nest an ordered list inside a blockquote', () => {
				const md = `> 0. item 1\n> 1. item 2`;
				expect(transformer.parse(md)).toEqualDocument(
					doc(blockquote(ol({ order: 0 })(li(p('item 1')), li(p('item 2'))))),
				);
			});
			it('should support complex nested ordered list inside a blockquote', () => {
				const md = `> 1. level 1\n>\n>     1. level 1.1\n>     2. level 1.2`;
				expect(transformer.parse(md)).toEqualDocument(
					doc(
						blockquote(
							ol({ order: 1 })(
								li(p('level 1'), ol({ order: 1 })(li(p('level 1.1')), li(p('level 1.2')))),
							),
						),
					),
				);
			});
			it('should support custom ordered list inside a blockquote', () => {
				const md = `> 6. One\n> 7. Two\n> 8. Three`;
				expect(transformer.parse(md)).toEqualDocument(
					doc(blockquote(ol({ order: 6 })(li(p('One')), li(p('Two')), li(p('Three'))))),
				);
			});
			it('should support codeblock inside an orderedlist within a blockquote', () => {
				const CODE_FENCE = '```';
				const md = `> 1. ${CODE_FENCE}`;
				expect(transformer.parse(md)).toEqualDocument(
					doc(blockquote(ol({ order: 1 })(li(code_block()())))),
				);
			});
		});

		it('should parse a codeblock nested in a blockquote', () => {
			const md = '> ```esperanto\n> Mia kusenveturilo estas plena je angiloj\n> ```';
			expect(transformer.parse(md)).toEqualDocument(
				doc(
					blockquote(
						code_block({ language: 'esperanto' })('Mia kusenveturilo estas plena je angiloj'),
					),
				),
			);
		});
	});

	describe('Transforming', () => {
		const transformer = new JSONTransformer();
		const toJSON = (node: PMNode) => transformer.encode(node);

		it('should create a standard empty adf for empty Markdown', () => {
			const standardEmptyAdf: JSONDocNode = {
				type: 'doc',
				version: 1,
				content: [],
			};

			const markdownTransformer = new MarkdownTransformer();

			expect(toJSON(markdownTransformer.parse(''))).toEqual(standardEmptyAdf);
		});
	});
});

it('maps a custom tokenizer’s task state and emoji metadata to ADF', () => {
	const tokenizer = MarkdownIt('zero');
	tokenizer.core.ruler.push('editor_tokens', (state) => {
		const taskItem = new state.Token('task_item_open', '', 1);
		taskItem.meta = 'DONE';
		const emoji = new state.Token('emoji', '', 0);
		emoji.markup = 'smile';
		emoji.content = '\u{1F604}';

		state.tokens = [
			new state.Token('task_list_open', '', 1),
			taskItem,
			emoji,
			new state.Token('task_item_close', '', -1),
			new state.Token('task_list_close', '', -1),
		];
	});

	const doc = new MarkdownTransformer(defaultSchema, tokenizer).parse('Review');
	expect(doc.toJSON().content).toMatchObject([
		{
			type: 'taskList',
			content: [
				{
					type: 'taskItem',
					attrs: { state: 'DONE' },
					content: [{ type: 'emoji', attrs: { shortName: ':smile:', text: '\u{1F604}' } }],
				},
			],
		},
	]);
});
