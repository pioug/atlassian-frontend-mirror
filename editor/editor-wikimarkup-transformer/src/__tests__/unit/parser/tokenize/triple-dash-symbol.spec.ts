import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { EM_DASH } from '../../../../char';
import { tripleDashSymbol } from '../../../../parser/tokenize/triple-dash-symbol';

it('normalizes an isolated dash and keeps an embedded dash literal', () => {
	expect(tripleDashSymbol({ input: '---', position: 0, schema, context: {} })).toEqual({
		type: 'text',
		text: '\u2014',
		length: 3,
	});
	expect(tripleDashSymbol({ input: 'A---B', position: 1, schema, context: {} })).toEqual({
		type: 'text',
		text: '---',
		length: 3,
	});
});

describe('wiki dash tokens', () => {
	it.each([{ marker: '---', parse: tripleDashSymbol, expected: EM_DASH }])(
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
