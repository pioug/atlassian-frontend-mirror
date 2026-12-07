import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { encode } from '../../encoder';
import { inlines } from '../../encoder/nodes/inlines';

describe('wiki smart card encoding', () => {
	const url = 'https://example.com/guide';

	it.each([
		['blockCard', 'smart-card'],
		['embedCard', 'smart-embed'],
	])('preserves the display mode for %s', (type, mode) => {
		expect(encode(schema.node(type, { url }))).toBe(`[${url}|${url}|${mode}]`);
	});

	it('restores issue-key text from a stamped inline card', () => {
		expect(inlines(schema.node('inlineCard', { url: `${url}#icft=DOC-123` }))).toBe('[DOC-123]');
	});

	it('keeps an ordinary inline card URL in smart-link format', () => {
		expect(inlines(schema.node('inlineCard', { url }))).toBe(`[${url}|${url}|smart-link]`);
	});

	it('keeps a data-only block card in an ADF macro', () => {
		const data = { title: 'Preview' };
		const block = schema.node('blockCard', { data });

		expect(encode(block)).toBe(
			`{adf:display=block}\n${JSON.stringify({ type: 'blockCard', attrs: { data } })}\n{adf}`,
		);
	});

	it('retains layout and width when an embed has an empty URL', () => {
		const attrs = { url: '', layout: 'center', width: 72 };
		const block = schema.node('embedCard', attrs);

		expect(encode(block)).toBe(
			`{adf:display=block}\n${JSON.stringify({ type: 'embedCard', attrs })}\n{adf}`,
		);
	});
});
