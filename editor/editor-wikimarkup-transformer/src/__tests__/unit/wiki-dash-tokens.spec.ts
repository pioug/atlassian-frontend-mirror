import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { EM_DASH } from '../../char';
import { doubleDashSymbol } from '../../parser/tokenize/double-dash-symbol';
import { quadrupleDashSymbol } from '../../parser/tokenize/quadruple-dash-symbol';
import { tripleDashSymbol } from '../../parser/tokenize/triple-dash-symbol';

describe('wiki dash tokens', () => {
	it.each([
		{ marker: '--', parse: doubleDashSymbol, expected: '\u2013' },
		{ marker: '---', parse: tripleDashSymbol, expected: EM_DASH },
	])('converts $marker only at whitespace boundaries', ({ marker, parse, expected }) => {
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
	});

	it.each([
		['a ----- b', '----- '],
		['a ----b', '----'],
	])('keeps runs of four or more inline dashes in %j', (input, expected) => {
		expect(quadrupleDashSymbol({ input, position: 2, schema, context: {} })).toStrictEqual({
			type: 'text',
			text: expected,
			length: expected.length,
		});
	});
});
