import { defaultSchema as schema, defaultSchema } from '@atlaskit/adf-schema/schema-default';

import { encode } from '../../encoder';
import { WikiMarkupTransformer } from '../../index';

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

it('keeps the rowspan and subsequent rows in the ADF fallback', () => {
	const p = (text: string) => defaultSchema.node('paragraph', null, defaultSchema.text(text));
	const cell = (text: string, rowspan: number = 1) =>
		defaultSchema.node('tableCell', { rowspan }, p(text));
	const table = defaultSchema.node('table', null, [
		defaultSchema.node('tableRow', null, [cell('Across rows', 2), cell('First')]),
		defaultSchema.node('tableRow', null, cell('Second')),
	]);
	const transformer = new WikiMarkupTransformer();

	const encoded = transformer.encode(defaultSchema.node('doc', null, table));

	expect(encoded.startsWith('{adf:display=block}')).toBe(true);
	const decoded = transformer.parse(encoded).firstChild;
	expect(decoded?.firstChild?.firstChild?.attrs.rowspan).toBe(2);
	expect(decoded?.lastChild?.textContent).toBe('Second');
});
