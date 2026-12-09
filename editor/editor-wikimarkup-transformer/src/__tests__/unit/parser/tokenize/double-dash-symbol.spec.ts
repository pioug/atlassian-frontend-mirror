import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { doubleDashSymbol } from '../../../../parser/tokenize/double-dash-symbol';

it('normalizes an isolated dash and keeps an embedded dash literal', () => {
	expect(doubleDashSymbol({ input: '--', position: 0, schema, context: {} })).toEqual({
		type: 'text',
		text: '\u2013',
		length: 2,
	});
	expect(doubleDashSymbol({ input: 'A--B', position: 1, schema, context: {} })).toEqual({
		type: 'text',
		text: '--',
		length: 2,
	});
});

describe('wiki dash tokens', () => {
	it.each([{ marker: '--', parse: doubleDashSymbol, expected: '\u2013' }])(
		'converts $marker only at whitespace boundaries',
		({ marker, parse, expected }) => {
			const context = {};

			expect(parse({ input: `a ${marker} b`, position: 2, schema, context })).toStrictEqual({
				type: 'text',
				text: expected,
				length: marker.length,
			});
			expect(parse({ input: `a${marker} b`, position: 1, schema, context })).toStrictEqual({
				type: 'text',
				text: marker,
				length: marker.length,
			});
			expect(parse({ input: `a ${marker}b`, position: 2, schema, context })).toStrictEqual({
				type: 'text',
				text: marker,
				length: marker.length,
			});
		},
	);
});
