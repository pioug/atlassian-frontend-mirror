import { defaultSchema as schema, defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { doc, inlineCard, p } from '@atlaskit/editor-test-helpers/doc-builder';

import { inlines } from '../../../../encoder/nodes/inlines';
import { WikiMarkupTransformer } from '../../../../index';
import type { Context } from '../../../../interfaces';

describe('wiki smart card encoding', () => {
	const url = 'https://example.com/guide';

	it('restores issue-key text from a stamped inline card', () => {
		expect(inlines(schema.node('inlineCard', { url: `${url}#icft=DOC-123` }))).toBe('[DOC-123]');
	});

	it('keeps an ordinary inline card URL in smart-link format', () => {
		expect(inlines(schema.node('inlineCard', { url }))).toBe(`[${url}|${url}|smart-link]`);
	});
});

describe('wiki inline node encoding', () => {
	it('preserves an unrecognized inline node as ADF', () => {
		const node = schema.node('inlineCard', { data: { title: 'Card' } });

		expect(inlines(node)).toBe(
			'{adf:display=inline}{"type":"inlineCard","attrs":{"data":{"title":"Card"}}}{adf}',
		);
	});
});

describe('ADF round trip / inline-card', () => {
	describe('ADF => WikiMarkup => ADF - Inline Card', () => {
		const transformer = new WikiMarkupTransformer();

		test('should convert inlineCard node', () => {
			const node = doc(
				p(
					inlineCard({
						url: 'https://product-fabric.atlassian.net/browse/EX-522#icft=EX-522',
					})(),
				),
			)(defaultSchema);
			const wiki = transformer.encode(node);
			const context: Context = {
				conversion: {
					inlineCardConversion: {
						'EX-522': 'https://product-fabric.atlassian.net/browse/EX-522',
					},
				},
			};
			const adf = transformer.parse(wiki, context).toJSON();

			expect(adf).toEqual(node.toJSON());
		});
	});
});
