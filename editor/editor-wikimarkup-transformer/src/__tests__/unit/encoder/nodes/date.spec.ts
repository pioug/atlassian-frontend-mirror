import { defaultSchema as schema, defaultSchema } from '@atlaskit/adf-schema/schema-default';

import { date } from '../../../../encoder/nodes/date';
import { inlines } from '../../../../encoder/nodes/inlines';

describe('wiki inline node encoding', () => {
	it('formats the date using UTC and two-digit month and day', () => {
		const timestamp = String(Date.UTC(2026, 0, 5, 23));

		expect(inlines(schema.node('date', { timestamp }))).toBe('{{2026-01-05}}');
	});
});

it.each([
	['2025-12-31T23:59:59.999Z', '{{2025-12-31}}'],
	['2026-01-01T00:00:00.000Z', '{{2026-01-01}}'],
])('encodes the UTC date for %s', (iso, expected) => {
	const node = defaultSchema.node('date', { timestamp: String(Date.parse(iso)) });

	expect(date(node)).toBe(expected);
});
