import MarkdownIt from 'markdown-it';

import { Schema } from '@atlaskit/editor-prosemirror/model';
import {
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
