import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';
import { Schema } from '@atlaskit/editor-prosemirror/model';

import { WikiMarkupTransformer } from '../../../../index';
import { parseToken, TokenType } from '../../../../parser/tokenize/index';
import {
	parseIssueKeyword,
	parseLeadingKeyword,
	parseMacroKeyword,
	parseOtherKeyword,
} from '../../../../parser/tokenize/keyword';

describe('wiki tokenizer dispatch', () => {
	it.each([
		['h6. Notes', TokenType.HEADING],
		['----', TokenType.RULER],
		['* Item', TokenType.LIST],
		['||Title||', TokenType.TABLE],
	])('recognizes %j at the start of a line', (input, type) => {
		expect(parseLeadingKeyword(input)).toStrictEqual({ type });
	});

	it('recognizes macros, long dash tokens, and mapped issue keys', () => {
		expect(new WikiMarkupTransformer().parse('h6. Notes').firstChild?.attrs.level).toBe(6);
		expect(parseMacroKeyword('{NOFORMAT}')).toStrictEqual({ type: TokenType.NOFORMAT_MACRO });
		expect(parseMacroKeyword('{unsupported}')).toBeNull();
		expect(parseOtherKeyword('---- text')).toStrictEqual({ type: TokenType.QUADRUPLE_DASH_SYMBOL });
		expect(parseIssueKeyword('PROJECT-12 rest', /^PROJECT-12/u)).toStrictEqual({
			type: TokenType.ISSUE_KEY,
		});
		expect(parseIssueKeyword('PROJECT-12')).toBeNull();
	});

	it('falls back to literal input when the token has no parser', () => {
		expect(parseToken('plain', TokenType.STRING, 1, schema, {})).toStrictEqual({
			type: 'text',
			text: 'l',
			length: 1,
		});
	});

	it('reports a failed token conversion and leaves the character available as text', () => {
		const noBreakSchema = new Schema({ nodes: { doc: { content: 'text*' }, text: {} } });
		const tokenErrCallback = jest.fn();

		expect(
			parseToken('\nabc', TokenType.HARD_BREAK, 0, noBreakSchema, { tokenErrCallback }),
		).toStrictEqual({
			type: 'text',
			text: '\n',
			length: 1,
		});
		expect(tokenErrCallback).toHaveBeenCalledWith(expect.any(Error), TokenType.HARD_BREAK);
	});
});
