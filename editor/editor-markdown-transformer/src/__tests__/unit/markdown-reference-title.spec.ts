import MarkdownIt from 'markdown-it';

import { Schema } from '@atlaskit/editor-prosemirror/model';

import { MarkdownTransformer } from '../../index';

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
