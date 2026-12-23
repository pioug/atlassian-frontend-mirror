import {
	type ANTLRErrorStrategy,
	ANTLRInputStream,
	CommonTokenStream,
	type ParserErrorListener,
} from 'antlr4ts';
import memoize from 'memoize-one';

import { JQLLexer } from '@atlaskit/jql-parser/JQLLexer';
import { JQLParser } from '@atlaskit/jql-parser/JQLParser';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import creators, { internalCreators } from '../creators';
import { JastBuilderErrorListener, JQLParseError } from '../errors';
import { type Jast } from '../types';
import { QueryVisitor } from '../visitors';

// The JQL lexer skips only these four characters as whitespace. `String.prototype.trim` also strips
// characters such as U+00A0, which the lexer rejects, so it must not be used to detect a blank query.
const BLANK_QUERY = /^[ \t\n\r]*$/;

export class JastBuilder {
	private errorListeners: ParserErrorListener[] = [];
	private errorHandler: ANTLRErrorStrategy | void = undefined;

	setErrorHandler(errorHandler: ANTLRErrorStrategy): JastBuilder {
		this.errorHandler = errorHandler;
		return this;
	}

	setErrorListeners(errorListeners: ParserErrorListener[]): JastBuilder {
		this.errorListeners = this.errorListeners.concat(errorListeners);
		return this;
	}

	private getTokens = memoize((value: string): CommonTokenStream => {
		// AST positions are applied to the editor text, which is indexed in UTF-16 code units.
		// `ANTLRInputStream` indexes UTF-16 code units; `CharStreams.fromString` counts code points and
		// shifts positions after an emoji.
		const chars = new ANTLRInputStream(value);
		const lexer = new JQLLexer(chars);
		return new CommonTokenStream(lexer);
	});

	private getParser = memoize((tokens: CommonTokenStream): JQLParser => new JQLParser(tokens));

	build(value: string): Jast {
		if (fg('hsbc-706_jql_ast_skip_parser_empty_query')) {
			// A custom error strategy observes the parse (`reset`, `sync`, `reportMatch`), so only skip the
			// parser when the default strategy is in use. Error listeners are never called for a blank query.
			if (!this.errorHandler && BLANK_QUERY.test(value)) {
				// Same result as the parser: a query without clauses positioned at the end of the input.
				return creators.jast(
					internalCreators.query(undefined, undefined, [value.length, value.length]),
					value,
					[],
				);
			}

			return this.parse(value);
		}

		return this.parse(value);
	}

	private parse(value: string): Jast {
		const tokens = this.getTokens(value);
		const parser = this.getParser(tokens);

		const astErrorListener = new JastBuilderErrorListener();

		parser.removeErrorListeners();
		parser.addErrorListener(astErrorListener);
		this.errorListeners.forEach((errorListener) => parser.addErrorListener(errorListener));

		if (this.errorHandler) {
			parser.errorHandler = this.errorHandler;
			this.errorHandler.reset(parser);
		}

		const visitor = new QueryVisitor(tokens);

		try {
			const parseTree = parser.jqlQuery();
			const query = parseTree.accept(visitor);

			return creators.jast(query, value, astErrorListener.errors);
		} catch (error: any) {
			return creators.jast(undefined, value, [new JQLParseError(error.message, error)]);
		}
	}
}
