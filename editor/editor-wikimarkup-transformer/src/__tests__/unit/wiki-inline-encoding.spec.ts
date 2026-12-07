import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { inlines } from '../../encoder/nodes/inlines';

describe('wiki inline node encoding', () => {
	it.each([
		{ id: 'accountid:ada', expected: '[~accountid:ada]' },
		{ id: 'ada', expected: '[~accountid:ada]' },
		{ id: 'UNKNOWN_USER', expected: '[~UNKNOWN_USER]' },
	])('emits a wiki mention for $id', ({ id, expected }) => {
		expect(inlines(schema.node('mention', { id }))).toBe(expected);
	});

	it('uses the supplied mention mapping for the account', () => {
		const context = { conversion: { mentionConversion: { ada: 'legacy-ada' } } };

		expect(inlines(schema.node('mention', { id: 'Ada' }), { context })).toBe('[~legacy-ada]');
	});

	it('formats the date using UTC and two-digit month and day', () => {
		const timestamp = String(Date.UTC(2026, 0, 5, 23));

		expect(inlines(schema.node('date', { timestamp }))).toBe('{{2026-01-05}}');
	});

	it('converts an unmapped emoji to its short name', () => {
		expect(inlines(schema.node('emoji', { id: 'custom-emoji', shortName: ':wave-local:' }))).toBe(
			':wave-local:',
		);
	});

	it('encodes a known emoji id using its standard Unicode sequence', () => {
		expect(inlines(schema.node('emoji', { id: '1f600', shortName: ':grinning:' }))).toBe('😀');
	});

	it('preserves an unrecognized inline node as ADF', () => {
		const node = schema.node('inlineCard', { data: { title: 'Card' } });

		expect(inlines(node)).toBe(
			'{adf:display=inline}{"type":"inlineCard","attrs":{"data":{"title":"Card"}}}{adf}',
		);
	});
});
