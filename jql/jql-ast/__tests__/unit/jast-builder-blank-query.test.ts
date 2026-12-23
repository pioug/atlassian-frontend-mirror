import {
	ANTLRInputStream,
	BailErrorStrategy,
	CommonTokenStream,
	DefaultErrorStrategy,
	type ParserErrorListener,
} from 'antlr4ts';

import { JQLLexer } from '@atlaskit/jql-parser/JQLLexer';
import { JQLParser } from '@atlaskit/jql-parser/JQLParser';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { JastBuilder } from '../../src';
import creators from '../../src/creators';
import { JastBuilderErrorListener } from '../../src/errors';
import { print } from '../../src/printers';
import { type Jast } from '../../src/types';
import { QueryVisitor } from '../../src/visitors';

const GATE = 'hsbc-706_jql_ast_skip_parser_empty_query';

const BLANK_QUERIES = ['', ' ', '   ', '\n\t ', '\r\n', '\t\t\t', '  \n\t  '];

/**
 * Runs the ANTLR lexer and parser directly, independent of the feature gate. This is the result the
 * parser produces for the input, which the gate-on path must be indistinguishable from.
 */
const parseWithParser = (
	jql: string,
	errorHandler?: BailErrorStrategy | DefaultErrorStrategy,
): Jast => {
	const tokens = new CommonTokenStream(new JQLLexer(new ANTLRInputStream(jql)));
	const parser = new JQLParser(tokens);
	const errorListener = new JastBuilderErrorListener();
	parser.removeErrorListeners();
	parser.addErrorListener(errorListener);
	if (errorHandler) {
		parser.errorHandler = errorHandler;
	}
	const query = parser.jqlQuery().accept(new QueryVisitor(tokens));
	return creators.jast(query, jql, errorListener.errors);
};

const buildWith = (
	gateOn: boolean,
	jql: string,
	configure?: (builder: JastBuilder) => void,
): Jast => {
	if (gateOn) {
		passGate(GATE);
	} else {
		failGate(GATE);
	}
	const builder = new JastBuilder();
	configure?.(builder);
	return builder.build(jql);
};

describe.each([true, false])('JastBuilder blank query (gate %s)', (gateOn) => {
	describe.each(BLANK_QUERIES)('for %j', (jql) => {
		it('returns the same observable shape as the parser', () => {
			const actual = buildWith(gateOn, jql);

			expect(actual).toStrictEqual(parseWithParser(jql));
			expect(actual).toEqual({
				query: expect.objectContaining({
					type: 'query',
					where: undefined,
					orderBy: undefined,
					position: [jql.length, jql.length],
					parent: null,
				}),
				represents: jql,
				errors: [],
			});
		});

		it('prints the same text as the parser result', () => {
			expect(print(buildWith(gateOn, jql))).toBe(print(parseWithParser(jql)));
		});

		it('returns a query whose methods behave like the parser query', () => {
			const actual = buildWith(gateOn, jql);
			const expected = parseWithParser(jql);
			const clause = () =>
				creators.terminalClause(
					creators.field('project'),
					creators.operator('='),
					creators.valueOperand('A'),
				);

			expect(actual.query!.getChildren()).toEqual(expected.query!.getChildren());

			expected.query!.appendClause(clause(), 'and');
			actual.query!.appendClause(clause(), 'and');
			expect(print(actual)).toBe(print(expected));
			expect(actual.query!.where!.parent).toBe(actual.query);

			expected.query!.removeClause(expected.query!.where!);
			actual.query!.removeClause(actual.query!.where!);
			expect(actual.query!.where).toBe(expected.query!.where);
		});

		it('creates a new result on every build', () => {
			const builder = new JastBuilder();
			const first = builder.build(jql);
			const second = builder.build(jql);

			expect(second).not.toBe(first);
			expect(second.query).not.toBe(first.query);
			expect(second.errors).not.toBe(first.errors);
		});

		it('does not call error listeners', () => {
			const listener: ParserErrorListener = { syntaxError: jest.fn() };
			const result = buildWith(gateOn, jql, (builder) => builder.setErrorListeners([listener]));

			expect(listener.syntaxError).not.toHaveBeenCalled();
			expect(result).toStrictEqual(parseWithParser(jql));
		});

		it.each([
			['default', () => new DefaultErrorStrategy()],
			['bail', () => new BailErrorStrategy()],
		])('returns the same result with the %s error strategy', (_name, strategy) => {
			expect(
				buildWith(gateOn, jql, (builder) => builder.setErrorHandler(strategy())),
			).toStrictEqual(parseWithParser(jql, strategy()));
		});

		it('still drives a custom error strategy', () => {
			const strategy = new DefaultErrorStrategy();
			const reset = jest.spyOn(strategy, 'reset');
			const sync = jest.spyOn(strategy, 'sync');

			buildWith(gateOn, jql, (builder) => builder.setErrorHandler(strategy));

			expect(reset).toHaveBeenCalledTimes(1);
			expect(sync).toHaveBeenCalled();
		});
	});

	describe.each(['\u00a0', ' \u00a0 ', '\f', '\u2028', 'x', '  project = A '])(
		'for input the lexer does not treat as blank: %j',
		(jql) => {
			it('matches the parser', () => {
				const result = buildWith(gateOn, jql);

				expect(result).toStrictEqual(parseWithParser(jql));
				expect(result.represents).toBe(jql);
			});
		},
	);

	it('reports syntax errors for a non-breaking space', () => {
		expect(buildWith(gateOn, '\u00a0').errors).not.toHaveLength(0);
	});

	it('reuses a builder across blank and non-blank queries', () => {
		buildWith(gateOn, '');
		const builder = new JastBuilder();

		expect(print(builder.build('project = A'))).toBe('project = A');
		expect(builder.build('  ').query!.where).toBeUndefined();
		expect(print(builder.build('project = B'))).toBe('project = B');
	});
});
