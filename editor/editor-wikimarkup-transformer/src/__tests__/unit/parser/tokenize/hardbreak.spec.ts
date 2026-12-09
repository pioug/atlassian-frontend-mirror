import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { hardbreak } from '../../../../parser/tokenize/hardbreak';

describe('wiki whitespace and line breaks', () => {
	it.each([
		['\r\nnext', 2],
		['\rnext', 1],
		['\nnext', 1],
	])('consumes the complete newline sequence in %j', (input, length) => {
		expect(hardbreak({ input, position: 0, schema, context: {} })).toEqual({
			type: 'pmnode',
			nodes: [schema.node('hardBreak')],
			length,
		});
	});

	it('keeps non-newline input as a plain token', () => {
		expect(hardbreak({ input: 'x', position: 0, schema, context: {} })).toStrictEqual({
			type: 'text',
			text: 'x',
			length: 1,
		});
	});
});
