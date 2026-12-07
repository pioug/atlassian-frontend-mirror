import MarkdownIt from 'markdown-it';

import { Schema } from '@atlaskit/editor-prosemirror/model';

import { MarkdownTransformer } from '../../index';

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
