import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { quadrupleDashSymbol } from '../../../../parser/tokenize/quadruple-dash-symbol';

it.each([
	['------ tail', '------ '],
	['------word', '----'],
])('preserves the recognized literal dash run in %j', (input, text) => {
	expect(quadrupleDashSymbol({ input, position: 0, schema, context: {} })).toEqual({
		type: 'text',
		text,
		length: text.length,
	});
});

describe('wiki dash tokens', () => {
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
