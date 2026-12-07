import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { forceLineBreak } from '../../parser/tokenize/force-line-break';
import { hardbreak } from '../../parser/tokenize/hardbreak';
import {
	parseNewlineOnly,
	parseWhitespaceAndNewLine,
	parseWhitespaceOnly,
} from '../../parser/tokenize/whitespace';

describe('wiki whitespace and line breaks', () => {
	it.each([
		['\r\nnext', 2],
		['\rnext', 1],
		['\nnext', 1],
	])('consumes the complete newline sequence in %j', (input, length) => {
		expect(parseNewlineOnly(input)).toBe(length);
		expect(parseWhitespaceAndNewLine(input)).toBe(length);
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
		expect(parseWhitespaceOnly('\t next')).toBe(1);
		expect(parseWhitespaceAndNewLine('plain')).toBe(0);
	});

	it('recognizes a forced break but preserves a backslash-protected sequence', () => {
		expect(forceLineBreak({ input: String.raw`a\\ b`, position: 1, schema, context: {} })).toEqual({
			type: 'pmnode',
			nodes: [schema.node('hardBreak')],
			length: 2,
		});
		expect(
			forceLineBreak({ input: String.raw`a\\\ b`, position: 2, schema, context: {} }),
		).toStrictEqual({
			type: 'text',
			text: String.raw`\\`,
			length: 2,
		});
	});
});
