import { code, doc, em, p, strike, strong } from '@atlaskit/editor-test-helpers/doc-builder';

import { MarkdownTransformer } from '../../index';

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
