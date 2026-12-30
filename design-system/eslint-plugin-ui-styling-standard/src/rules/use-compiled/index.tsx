import type { Rule } from 'eslint';
import { identifier, importDeclaration, importSpecifier, literal } from 'eslint-codemod-utils';
import type * as ESTree from 'eslint-codemod-utils';
import type { FromSchema, JSONSchema } from 'json-schema-to-ts';

import { getAllComments, getSourceCode } from '@atlaskit/eslint-utils/context-compat';
import { findVariable } from '@atlaskit/eslint-utils/find-variable';

import { createLintRule } from '../utils/create-rule';
import { mayContainEscapedImportSource } from '../utils/may-contain-escaped-import-source';
import { isImportDefaultSpecifier } from './is-import-default-specifier';
import { isImportNamespaceSpecifier } from './is-import-namespace-specifier';
import { isImportSpecifier } from './is-import-specifier';
import { isSafeStyled } from './is-safe-styled';
import { isSafeUsage } from './is-safe-usage';
import { getFirstImportFromSource } from './utils';

const SUPPORTED_EMOTION_IMPORTS = new Set(['css', 'keyframes', 'ClassNames', 'jsx']);

const SUPPORTED_IMPORT_MAP = {
	'@emotion/core': SUPPORTED_EMOTION_IMPORTS,
	'@emotion/react': SUPPORTED_EMOTION_IMPORTS,
	'@emotion/styled': new Set(['default']),
	'styled-components': new Set(['default', 'css', 'keyframes']),
};

const SUPPORTED_IMPORT_SOURCES = Object.keys(SUPPORTED_IMPORT_MAP);

type SupportedImportSource = keyof typeof SUPPORTED_IMPORT_MAP;

function isSupportedImportSource(importSource: string): importSource is SupportedImportSource {
	return importSource in SUPPORTED_IMPORT_MAP;
}

const schema = {
	type: 'array',
	items: [
		{
			type: 'object',
			properties: {
				canAutoFix: {
					type: 'boolean',
				},
			},
			additionalProperties: false,
		},
	],
} as const satisfies JSONSchema;

type Config = {
	canAutoFix: boolean;
};

const defaultConfig: Config = {
	canAutoFix: false,
};

function readConfig(context: Rule.RuleContext): Config {
	const [config] = context.options as FromSchema<typeof schema>;
	return Object.assign({}, defaultConfig, config);
}

const EMOTION_PRAGMA = '@jsxImportSource @emotion/react';

const rule: Rule.RuleModule = createLintRule({
	meta: {
		name: 'use-compiled',
		type: 'problem',
		fixable: 'code',
		docs: {
			description:
				'Ensures usage of `@compiled/react` or `@atlaskit/css` instead of other CSS-in-JS libraries',
			recommended: true,
			severity: 'error',
		},
		messages: {
			'use-compiled':
				"Migrate '{{importSource}}' styling to @atlaskit/css or @compiled/react, updating imports and usages together. Verify the component rather than mixing styling engines on it.",
		},
		schema,
	},
	file: (context) => {
		const { text } = getSourceCode(context);
		const hasPragmaText = text.includes(EMOTION_PRAGMA);

		if (
			!hasPragmaText &&
			(!text.includes('import') ||
				(!SUPPORTED_IMPORT_SOURCES.some((source) => text.includes(source)) &&
					!mayContainEscapedImportSource(text)))
		) {
			return false;
		}

		return { config: readConfig(context), hasPragmaText };
	},
	visit: {
		Program: (_node, { config, hasPragmaText }, context) => {
			if (!hasPragmaText) {
				return;
			}

			const pragma = getAllComments(context).find((n) => n.value.includes(EMOTION_PRAGMA));

			if (!pragma) {
				return;
			}

			context.report({
				messageId: 'use-compiled',
				data: {
					importSource: '@emotion/react',
				},
				loc: pragma.loc!,
				*fix(fixer) {
					if (!config.canAutoFix) {
						return;
					}

					// @ts-ignore - Jira's ESLint v10 types expose sourceCode, platform still checks with ESLint v9.
					const importDeclarations = (
						context.sourceCode ?? context.getSourceCode()
					).ast.body.filter(
						(node): node is ESTree.ImportDeclaration => node.type === 'ImportDeclaration',
					);

					const hasEmotionImport = importDeclarations.some((importDeclaration) => {
						const importSource = importDeclaration.source.value as string;
						return importSource.startsWith('@emotion/');
					});
					const hasCompiledImport = importDeclarations.some(
						(importDeclaration) => importDeclaration.source.value === '@compiled/react',
					);

					if (hasEmotionImport || !hasCompiledImport) {
						// Considering this unsafe to auto-fix
						return;
					}

					yield fixer.replaceText(
						// TODO: JFP-2823 - this type cast was added due to Jira's ESLint v9 migration
						// @ts-ignore - types don't accept comment nodes
						pragma,
						`/** @jsxImportSource @compiled/react */`,
					);
				},
			});
		},
		ImportDeclaration: (node: ESTree.ImportDeclaration, { config }, context) => {
			if ('importKind' in node && node.importKind === 'type') {
				return;
			}

			const importSource = node.source.value as string;
			if (!isSupportedImportSource(importSource)) {
				return;
			}

			context.report({
				node: node.source,
				messageId: 'use-compiled',
				data: {
					importSource,
				},
				*fix(fixer) {
					if (!config.canAutoFix) {
						return;
					}

					const specifiers = getSpecifiers({ context, node, importSource });

					if (!specifiers) {
						// Cannot safely auto-fix
						return;
					}

					yield* fixImport({
						context,
						fixer,
						node,
						specifiers,
					});
				},
			});
		},
	},
});

export default rule;

function getSpecifiers({
	context,
	node,
	importSource,
}: {
	context: Rule.RuleContext;
	node: ESTree.ImportDeclaration;
	importSource: SupportedImportSource;
}) {
	const supportedImports = SUPPORTED_IMPORT_MAP[importSource];

	// Preserve module evaluation for imports without bindings.
	if (!node.specifiers.length || node.specifiers.some(isImportNamespaceSpecifier)) {
		return;
	}

	const defaultSpecifier = node.specifiers.find(isImportDefaultSpecifier);
	if (defaultSpecifier) {
		if (!supportedImports.has('default')) {
			return;
		}
		const styled = findVariable({
			identifier: defaultSpecifier.local,
			// @ts-ignore - Jira's ESLint v10 types expose sourceCode, platform still checks with ESLint v9.
			sourceCode: context.sourceCode ?? context.getSourceCode(),
		});
		if (!styled || !isSafeStyled(styled)) {
			return;
		}
	}

	const namedSpecifiers = node.specifiers.filter(isImportSpecifier);
	if (
		!namedSpecifiers.every((specifier) =>
			isSafeUsage({
				context,
				specifier,
				supportedImports,
			}),
		)
	) {
		return;
	}

	if (defaultSpecifier) {
		return [
			...namedSpecifiers,
			// ASSUMPTION: the default import, if allowed, is for `styled`
			importSpecifier({
				imported: identifier('styled'),
				// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
				local: node.specifiers[0].local,
			}),
		];
	}

	return namedSpecifiers;
}

function* fixImport({
	context,
	fixer,
	node,
	specifiers,
}: {
	context: Rule.RuleContext;
	fixer: Rule.RuleFixer;
	node: ESTree.ImportDeclaration;
	specifiers: ESTree.ImportSpecifier[];
}): Generator<Rule.Fix> {
	const compiledImport = getFirstImportFromSource(context, '@compiled/react');

	if (compiledImport) {
		yield fixer.remove(node);
		yield fixer.replaceText(
			compiledImport,
			buildImportDeclaration(compiledImport.specifiers.concat(specifiers), '@compiled/react'),
		);
	} else {
		yield fixer.replaceText(node, buildImportDeclaration(specifiers, '@compiled/react'));
	}
}

function buildImportDeclaration(
	specifiers: ESTree.ImportDeclaration['specifiers'],
	source: string,
) {
	// @ts-ignore - this needs to be `ts-ignore` because this only errors in jira's typechecking due to update, not platform's
	return `${importDeclaration({ specifiers, source: literal(source) })};`;
}
