import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { WikiMarkupTransformer } from '../../index';
import { parseString } from '../../parser/text';
import { TokenType } from '../../parser/tokenize';
import { escapeHandler } from '../../parser/utils/escape';
import { getSurroundingSymbols, StringBuffer } from '../../parser/utils/text';

describe('wiki text parsing', () => {
	it('retains ignored formatting tokens as literal text', () => {
		const nodes = parseString({
			input: '*literal*',
			schema,
			ignoreTokenTypes: [TokenType.STRONG],
			context: {},
		});

		expect(nodes.map((node) => node.textContent).join('')).toBe('*literal*');
		expect(nodes.every((node) => node.marks.length === 0)).toBe(true);
	});

	it.each([
		[String.raw`\*`, '*'],
		[String.raw`\z`, String.raw`\z`],
	])('handles a supported escape or leaves %j literal', (input, text) => {
		expect(new WikiMarkupTransformer().parse(input).textContent).toBe(text);
		expect(escapeHandler(input, 0)).toStrictEqual({ type: 'text', text, length: 2 });
	});

	it('recognizes braced delimiters without dropping the braces from their span', () => {
		expect(getSurroundingSymbols('{*}text{*}', '*', '*')).toStrictEqual({
			openingSymbol: '{*}',
			closingSymbol: '{*}',
		});
	});

	it('preserves the remaining text after deleting and appending buffer segments', () => {
		const buffer = new StringBuffer('left|right');

		expect(buffer.indexOf('|')).toBe(4);
		buffer.delete(0, 5);
		buffer.append('!');
		expect(buffer.substring(1)).toBe('ight!');
		expect(buffer.charAt(0)).toBe('r');
		expect(buffer.lastIndexOf('!')).toBe(5);
	});
});
