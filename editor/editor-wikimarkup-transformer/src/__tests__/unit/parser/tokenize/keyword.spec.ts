import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { WikiMarkupTransformer } from '../../../../index';
import { TokenType } from '../../../../parser/tokenize';
import {
	parseIssueKeyword,
	parseLeadingKeyword,
	parseMacroKeyword,
	parseOtherKeyword,
} from '../../../../parser/tokenize/keyword';

it('matches a standalone ruler before list and dash markers', () => {
	expect(parseLeadingKeyword('---- ')).toEqual({ type: TokenType.RULER });
	expect(parseLeadingKeyword('- item')).toEqual({ type: TokenType.LIST });
	expect(new WikiMarkupTransformer(schema).parse('----').firstChild?.type.name).toBe('rule');
});

it('recognizes known macro and inline keywords and rejects unknown input', () => {
	expect(parseMacroKeyword('{QUOTE}')).toEqual({ type: TokenType.QUOTE_MACRO });
	expect(parseMacroKeyword('{missing}')).toBeNull();
	expect(parseOtherKeyword('plain')).toBeNull();
	expect(parseOtherKeyword(':)')).toEqual({ type: TokenType.EMOJI });
});

it('matches issue keys only when they satisfy the supplied pattern', () => {
	expect(parseIssueKeyword('DOC-12', /^DOC-\d+$/u)).toEqual({ type: TokenType.ISSUE_KEY });
	expect(parseIssueKeyword('DOC-12')).toBeNull();
	expect(parseIssueKeyword('OTHER-12', /^DOC-\d+$/u)).toBeNull();
});
