import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { encode } from '../../encoder';

describe('wiki table encoding', () => {
	const cell = (type: string, value: string, attrs: object | null = null) =>
		schema.node(type, attrs, [
			schema.node('paragraph', null, value ? [schema.text(value)] : undefined),
		]);

	it('uses header delimiters and retains empty body cells', () => {
		const table = schema.node('table', null, [
			schema.node('tableRow', null, [cell('tableHeader', 'A'), cell('tableHeader', 'B')]),
			schema.node('tableRow', null, [cell('tableCell', ''), cell('tableCell', 'B1')]),
		]);

		expect(encode(table)).toBe('||A||B||\n| |B1|');
	});

	it.each([{ colspan: 2 }, { rowspan: 2 }])('uses an ADF macro for a merged cell %j', (attrs) => {
		const table = schema.node('table', null, [
			schema.node('tableRow', null, [cell('tableCell', 'Merged', attrs)]),
		]);
		const wiki = encode(table);

		expect(wiki).toMatch(/^\{adf:display=block\}/u);
		expect(wiki).toContain('"text":"Merged"');
	});
});
