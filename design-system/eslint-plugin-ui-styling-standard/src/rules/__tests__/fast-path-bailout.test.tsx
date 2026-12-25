import { Linter, type Rule, type SourceCode } from 'eslint';

import enforceStyleProp from '../enforce-style-prop';
import localCxXcss from '../local-cx-xcss';
import noArrayArguments from '../no-array-arguments';
import noAtlaskitTheme from '../no-atlaskit-theme';
import noClassnameProp from '../no-classname-prop';
import noContainerQueries from '../no-container-queries';
import noDynamicStyles from '../no-dynamic-styles';
import noExportedStyles from '../no-exported-styles';
import noGlobalStyles from '../no-global-styles';
import noImportantStyles from '../no-important-styles';
import noImportedStyleValues from '../no-imported-style-values';
import noNestedSelectors from '../no-nested-selectors';
import noUnsafeSelectors from '../no-unsafe-selectors';
import noUnsafeValues from '../no-unsafe-values';
import noUnusedCssmapProperties from '../no-unused-cssmap-properties';
import useCompiled from '../use-compiled';
import { getStyleCalls } from '../utils/style-calls';

type FastRuleModule = Rule.RuleModule & {
	createOnce?: (context: Rule.RuleContext) => Rule.RuleListener & { before: () => boolean };
};

const parserOptions: Linter.ParserOptions = {
	ecmaVersion: 2022,
	sourceType: 'module',
	ecmaFeatures: { jsx: true },
};

function createTrackedContext(
	code: string,
	options: unknown[] = [],
): {
	context: Rule.RuleContext;
	getAstAccessCount: () => number;
	getScopeManagerAccessCount: () => number;
	getAllCommentsAccessCount: () => number;
	getReports: () => Rule.ReportDescriptor[];
} {
	let astAccessCount = 0;
	let scopeManagerAccessCount = 0;
	let allCommentsAccessCount = 0;
	const reports: Rule.ReportDescriptor[] = [];

	// Parse once via ESLint's built-in Linter to obtain a real SourceCode with AST and ScopeManager.
	let realSourceCode: SourceCode | undefined;
	const parseLinter = new Linter();
	parseLinter.defineRule('__capture__', {
		create(ctx) {
			realSourceCode = ctx.sourceCode;
			return {};
		},
	});
	const parseErrors = parseLinter.verify(code, {
		parserOptions,
		rules: { __capture__: 'error' },
	});
	if (parseErrors.length > 0 || !realSourceCode) {
		throw new Error(`Failed to parse test snippet: ${JSON.stringify(parseErrors)}`);
	}
	const capturedSourceCode = realSourceCode;

	const trackedSourceCode = Object.create(capturedSourceCode) as SourceCode;
	Object.defineProperties(trackedSourceCode, {
		text: {
			get() {
				return capturedSourceCode.text;
			},
		},
		ast: {
			get() {
				astAccessCount += 1;
				return capturedSourceCode.ast;
			},
		},
		scopeManager: {
			get() {
				scopeManagerAccessCount += 1;
				return capturedSourceCode.scopeManager;
			},
		},
		getScope: {
			value(node?: Rule.Node) {
				scopeManagerAccessCount += 1;
				return node
					? capturedSourceCode.getScope(node)
					: (capturedSourceCode as unknown as { getScope: () => unknown }).getScope();
			},
		},
		getAllComments: {
			value() {
				allCommentsAccessCount += 1;
				return capturedSourceCode.getAllComments();
			},
		},
	});

	const context = {
		id: 'test-rule',
		options,
		sourceCode: trackedSourceCode,
		getSourceCode: () => trackedSourceCode,
		getScope: () => {
			scopeManagerAccessCount += 1;
			return capturedSourceCode.getScope(capturedSourceCode.ast);
		},
		report: (descriptor: Rule.ReportDescriptor) => {
			reports.push(descriptor);
		},
	} as unknown as Rule.RuleContext;

	return {
		context,
		getAstAccessCount: () => astAccessCount,
		getScopeManagerAccessCount: () => scopeManagerAccessCount,
		getAllCommentsAccessCount: () => allCommentsAccessCount,
		getReports: () => reports,
	};
}

function runWithLinter(
	ruleName: string,
	rule: Rule.RuleModule,
	code: string,
	options: unknown[] = [],
): Linter.LintMessage[] {
	const linter = new Linter();
	linter.defineRule(ruleName, rule);
	return linter.verify(code, {
		parserOptions,
		rules: {
			[ruleName]: options.length > 0 ? ['error', ...options] : 'error',
		},
	});
}

function runRuleListeners(rule: FastRuleModule, code: string, options: unknown[] = []) {
	const tracked = createTrackedContext(code, options);
	if (rule.createOnce) {
		const listener = rule.createOnce(tracked.context);
		const shouldRun = listener.before();
		if (shouldRun && typeof listener.Program === 'function') {
			listener.Program(tracked.context.sourceCode.ast);
		}
		return { ...tracked, shouldRun };
	}

	const listener = rule.create(tracked.context);
	const shouldRun = Object.keys(listener).length > 0;
	if (shouldRun && typeof listener.Program === 'function') {
		listener.Program(tracked.context.sourceCode.ast);
	}
	return { ...tracked, shouldRun };
}

describe('fast-path bailouts avoid unnecessary scopeManager and comment work', () => {
	describe('getStyleCalls (style-calls utility)', () => {
		it('does not touch scopeManager or ast on files without style import text', () => {
			const tracked = createTrackedContext(`
				import React from 'react';
				const greeting = 'hello\\nworld';
				export const App = () => <div>{greeting}</div>;
			`);

			expect(getStyleCalls(tracked.context)).toEqual([]);
			expect(tracked.getAstAccessCount()).toBe(0);
			expect(tracked.getScopeManagerAccessCount()).toBe(0);
		});

		it('does not touch scopeManager when a file mentions css in comments or imports unrelated symbols', () => {
			const tracked = createTrackedContext(`
				import { other } from '@compiled/react';
				import './styles.css';
				// cssMap, styled, keyframes
				export const x = other({ color: 'red' });
			`);

			expect(getStyleCalls(tracked.context)).toEqual([]);
			expect(tracked.getScopeManagerAccessCount()).toBe(0);
		});

		it('resolves style calls when a supported style function is imported', () => {
			const tracked = createTrackedContext(`
				import { css as myCss } from '@compiled/react';
				const styles = myCss({ color: 'red' });
				export default styles;
			`);

			const calls = getStyleCalls(tracked.context);
			expect(calls).toHaveLength(1);
			expect(calls[0]?.styleFunction).toBe('css');
			expect(tracked.getScopeManagerAccessCount()).toBeGreaterThan(0);
		});
	});

	describe('style-call consumer rules (no-unsafe-selectors, no-nested-selectors, no-important-styles)', () => {
		const styleCallRules: Array<[string, FastRuleModule]> = [
			['no-unsafe-selectors', noUnsafeSelectors],
			['no-nested-selectors', noNestedSelectors],
			['no-important-styles', noImportantStyles],
		];

		it.each(styleCallRules)(
			'%s skips before() without touching ast or scopeManager on plain non-style files',
			(_name, rule) => {
				const result = runRuleListeners(
					rule,
					`
						import React from 'react';
						const pattern = /\\d+/;
						export const Component = () => <div>{String(pattern)}</div>;
					`,
				);

				expect(result.shouldRun).toBe(false);
				expect(result.getAstAccessCount()).toBe(0);
				expect(result.getScopeManagerAccessCount()).toBe(0);
			},
		);

		it.each(styleCallRules)(
			'%s does not touch scopeManager when css is imported from an unsupported source',
			(_name, rule) => {
				const result = runRuleListeners(
					rule,
					`
						import { css } from './not-a-style-lib';
						export const styles = css({ '& > div': { color: 'red !important' } });
					`,
				);

				expect(result.getScopeManagerAccessCount()).toBe(0);
				expect(result.getReports()).toEqual([]);
			},
		);

		it.each(styleCallRules)(
			'%s still reports aliased, default-styled, unicode-escaped, and string-escaped style imports',
			(name, rule) => {
				const cases = [
					`import { css as c } from '@compiled/react'; c({ '& > div': { color: 'red !important' }, ':hover': { color: 'blue !important' } });`,
					`import myStyled from '@emotion/styled'; myStyled.div({ '& > div': { color: 'red !important' }, ':hover': { color: 'blue !important' } });`,
					`import { cs\\u0073 as c } from '@compiled/react'; c({ '& > div': { color: 'red !important' }, ':hover': { color: 'blue !important' } });`,
					`import s from '@emotion/\\x73tyled'; s.div({ '& > div': { color: 'red !important' }, ':hover': { color: 'blue !important' } });`,
				];

				for (const code of cases) {
					const messages = runWithLinter(name, rule, code);
					expect(messages.length).toBeGreaterThan(0);
				}
			},
		);

		it('no-unsafe-selectors respects custom importSources option', () => {
			const messages = runWithLinter(
				'no-unsafe-selectors',
				noUnsafeSelectors,
				`import { css } from '@custom/css'; css({ ':hover': { color: 'red' } });`,
				[{ importSources: ['@custom/css'] }],
			);
			expect(messages.length).toBeGreaterThan(0);
		});
	});

	describe('no-unused-cssmap-properties', () => {
		it('skips before() without touching ast or scopeManager on files without cssMap', () => {
			const result = runRuleListeners(
				noUnusedCssmapProperties,
				`
					import { css } from '@compiled/react';
					const helper = (obj) => obj;
					const styles = helper({ root: { color: 'red' } });
					export const x = css({ color: 'blue' }) && styles;
				`,
			);

			expect(result.shouldRun).toBe(false);
			expect(result.getAstAccessCount()).toBe(0);
			expect(result.getScopeManagerAccessCount()).toBe(0);
		});

		it('does not touch scopeManager when cssMap is imported from an unsupported package', () => {
			const tracked = createTrackedContext(`
				import { cssMap } from './local-cssmap';
				const styles = cssMap({ root: { color: 'red' }, unused: { color: 'blue' } });
				export const x = styles.root;
			`);
			const listener = (noUnusedCssmapProperties as FastRuleModule).createOnce!(tracked.context);
			expect(listener.before()).toBe(true);
			const varDecl = tracked.context.sourceCode.ast.body[1];
			if (!varDecl || varDecl.type !== 'VariableDeclaration' || !varDecl.declarations[0]) {
				throw new Error('Expected VariableDeclaration with a VariableDeclarator');
			}
			expect(typeof listener.VariableDeclarator).toBe('function');
			listener.VariableDeclarator!(
				varDecl.declarations[0] as Parameters<
					NonNullable<Rule.RuleListener['VariableDeclarator']>
				>[0],
			);
			expect(tracked.getScopeManagerAccessCount()).toBe(0);
			expect(tracked.getReports()).toEqual([]);
		});

		it('reports unused properties for aliased and unicode-escaped cssMap imports', () => {
			const aliased = runWithLinter(
				'no-unused-cssmap-properties',
				noUnusedCssmapProperties,
				`
					import { cssMap as mapStyles } from '@atlaskit/css';
					const styles = mapStyles({ used: { color: 'red' }, unused: { color: 'blue' } });
					export const App = () => <div css={styles.used} />;
				`,
			);
			expect(aliased).toHaveLength(1);

			const escaped = runWithLinter(
				'no-unused-cssmap-properties',
				noUnusedCssmapProperties,
				`
					import { cssMa\\u0070 as mapStyles } from '@compiled/react';
					const styles = mapStyles({ used: { color: 'red' }, unused: { color: 'blue' } });
					export const App = () => <div css={styles.used} />;
				`,
			);
			expect(escaped).toHaveLength(1);
		});
	});

	describe('use-compiled', () => {
		it('does not call getAllComments or touch ast on plain files without emotion or styled-components', () => {
			const result = runRuleListeners(
				useCompiled,
				`
					import React from 'react';
					// regular comment with \\n
					export const App = () => <div>hello</div>;
				`,
			);

			expect(result.shouldRun).toBe(false);
			expect(result.getAstAccessCount()).toBe(0);
			expect(result.getAllCommentsAccessCount()).toBe(0);
		});

		it('does not call getAllComments when importing @emotion/react without a pragma', () => {
			const result = runRuleListeners(
				useCompiled,
				`
					import { css } from '@emotion/react';
					export const styles = css({ color: 'red' });
				`,
			);

			expect(result.shouldRun).toBe(true);
			expect(result.getAllCommentsAccessCount()).toBe(0);
		});

		it('still reports @jsxImportSource @emotion/react pragma and escaped @emotion imports', () => {
			const pragmaMessages = runWithLinter(
				'use-compiled',
				useCompiled,
				`/** @jsxImportSource @emotion/react */\nexport const App = () => <div />;`,
			);
			expect(pragmaMessages).toHaveLength(1);

			const escapedMessages = runWithLinter(
				'use-compiled',
				useCompiled,
				`import { css } from '@emotion/\\x72eact';\nexport const styles = css({ color: 'red' });`,
			);
			expect(escapedMessages).toHaveLength(1);
		});
	});

	describe('local-cx-xcss', () => {
		it('skips before() without touching ast or scopeManager when cx is not imported', () => {
			const result = runRuleListeners(
				localCxXcss,
				`
					import React from 'react';
					export const App = () => <div />;
				`,
			);

			expect(result.shouldRun).toBe(false);
			expect(result.getAstAccessCount()).toBe(0);
			expect(result.getScopeManagerAccessCount()).toBe(0);
		});

		it('does not touch scopeManager when calling a local cx() not imported from compiled/atlaskit', () => {
			const tracked = createTrackedContext(`
				import { cx } from 'classnames';
				export const cls = cx('a', 'b');
			`);
			const listener = (localCxXcss as FastRuleModule).createOnce!(tracked.context);
			expect(listener.before()).toBe(true);
			const exportDecl = tracked.context.sourceCode.ast.body[1];
			if (
				!exportDecl ||
				exportDecl.type !== 'ExportNamedDeclaration' ||
				exportDecl.declaration?.type !== 'VariableDeclaration' ||
				!exportDecl.declaration.declarations[0]?.init
			) {
				throw new Error('Expected exported VariableDeclaration with CallExpression initializer');
			}
			expect(typeof listener.CallExpression).toBe('function');
			listener.CallExpression!(
				exportDecl.declaration.declarations[0].init as Parameters<
					NonNullable<Rule.RuleListener['CallExpression']>
				>[0],
			);
			expect(tracked.getScopeManagerAccessCount()).toBe(0);
		});

		it('still reports unicode-escaped cx import used outside xcss prop', () => {
			const messages = runWithLinter(
				'local-cx-xcss',
				localCxXcss,
				`
					import { c\\u0078 as cx } from '@compiled/react';
					const combined = cx(a, b);
					export default combined;
				`,
			);
			expect(messages).toHaveLength(1);
		});
	});

	describe('other fast-path rules preserve edge-case parity', () => {
		it('no-atlaskit-theme bails on plain files and catches escaped theme imports', () => {
			const plain = runRuleListeners(
				noAtlaskitTheme,
				`import React from 'react'; export default React;`,
			);
			expect(plain.shouldRun).toBe(false);
			expect(plain.getAstAccessCount()).toBe(0);

			const escaped = runWithLinter(
				'no-atlaskit-theme',
				noAtlaskitTheme,
				`import { colors } from '@atlaskit/\\x74heme/colors'; export default colors;`,
			);
			expect(escaped).toHaveLength(1);
		});

		it('no-global-styles catches <style> tags without imports and escaped .css imports', () => {
			const styleTag = runWithLinter(
				'no-global-styles',
				noGlobalStyles,
				`export const App = () => <style>{'body { color: red; }'}</style>;`,
			);
			expect(styleTag).toHaveLength(1);

			const escapedImport = runWithLinter(
				'no-global-styles',
				noGlobalStyles,
				`import './app.\\x63ss';`,
			);
			expect(escapedImport).toHaveLength(1);
		});

		it('no-container-queries bails without @container and catches unicode-escaped @container', () => {
			const plain = runRuleListeners(
				noContainerQueries,
				`import { css } from '@compiled/react'; export const s = css({ color: 'red' });`,
			);
			expect(plain.shouldRun).toBe(false);

			const escaped = runWithLinter(
				'no-container-queries',
				noContainerQueries,
				`import { css } from '@compiled/react'; export const s = css({ '@\\u0063ontainer (min-width: 100px)': { color: 'red' } });`,
			);
			expect(escaped).toHaveLength(1);
		});

		it('no-dynamic-styles bails without functions and catches arrow and function expressions', () => {
			const staticStyles = runRuleListeners(
				noDynamicStyles,
				`import { css } from '@compiled/react'; export const s = css({ color: 'red' });`,
			);
			expect(staticStyles.shouldRun).toBe(false);

			const arrow = runWithLinter(
				'no-dynamic-styles',
				noDynamicStyles,
				`import { styled } from '@compiled/react'; export const Box = styled.div({ color: (p) => p.color });`,
			);
			expect(arrow).toHaveLength(1);

			const fnExpr = runWithLinter(
				'no-dynamic-styles',
				noDynamicStyles,
				`import { styled } from '@compiled/react'; export const Box = styled.div({ color: function (p) { return p.color; } });`,
			);
			expect(fnExpr).toHaveLength(1);
		});

		it('keeps named selector results local to each file with a reused Oxlint listener', () => {
			const positive = createTrackedContext(`
				import { css } from '@compiled/react';
				const SELECTOR = '&:hover';
				css({ [SELECTOR]: { color: 'blue' } });
			`);
			const plain = createTrackedContext(`const SELECTOR = 'color';`);
			const negative = createTrackedContext(`
				import { css } from '@compiled/react';
				const SELECTOR = 'color';
				css({ [SELECTOR]: { color: 'blue' } });
			`);
			let active = positive.context;
			const context = {
				get sourceCode() {
					return active.sourceCode;
				},
				get options() {
					return active.options;
				},
				report(descriptor: Rule.ReportDescriptor) {
					active.report(descriptor);
				},
			} as Rule.RuleContext;
			const listener = (noUnsafeValues as FastRuleModule).createOnce!(context);

			for (const file of [positive, plain, negative]) {
				active = file.context;
				if (file === plain) {
					expect(listener.before()).toBe(false);
					expect(file.getAstAccessCount()).toBe(0);
					expect(file.getScopeManagerAccessCount()).toBe(0);
					continue;
				}

				expect(listener.before()).toBe(true);
				const usage = file.context.sourceCode.ast.body.at(-1);
				if (usage?.type !== 'ExpressionStatement' || usage.expression.type !== 'CallExpression') {
					throw new Error('Expected a style call in the fixture');
				}
				expect(typeof listener.CallExpression).toBe('function');
				listener.CallExpression!(
					usage.expression as typeof usage.expression & Rule.NodeParentExtension,
				);
			}

			expect(positive.getReports()).toEqual([]);
			expect(negative.getReports()).toEqual([
				expect.objectContaining({ messageId: 'no-dynamic-keys' }),
			]);
		});

		it('no-unsafe-values, no-array-arguments, no-exported-styles, no-imported-style-values, enforce-style-prop, and no-classname-prop bail on unrelated files', () => {
			const plain = `const a = 'hello\\nworld'; const b = a.trim();`;
			for (const rule of [
				noUnsafeValues,
				noArrayArguments,
				noExportedStyles,
				noImportedStyleValues,
				enforceStyleProp,
				noClassnameProp,
			] as FastRuleModule[]) {
				const result = runRuleListeners(rule, plain);
				expect(result.shouldRun).toBe(false);
				expect(result.getAstAccessCount()).toBe(0);
				expect(result.getScopeManagerAccessCount()).toBe(0);
			}
		});
	});
});
