import {
	parseNewlineOnly,
	parseWhitespaceAndNewLine,
	parseWhitespaceOnly,
} from '../../../../parser/tokenize/whitespace';

describe('wiki whitespace and line breaks', () => {
	it.each([
		['\r\nnext', 2],
		['\rnext', 1],
		['\nnext', 1],
	])('counts the complete newline sequence in %j', (input, length) => {
		expect(parseNewlineOnly(input)).toBe(length);
		expect(parseWhitespaceAndNewLine(input)).toBe(length);
	});

	it('distinguishes leading whitespace from ordinary text', () => {
		expect(parseWhitespaceOnly('\t next')).toBe(1);
		expect(parseWhitespaceAndNewLine('plain')).toBe(0);
	});
});
