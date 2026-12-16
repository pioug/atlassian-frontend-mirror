import type { Rule } from 'eslint';
import { isNodeOfType } from 'eslint-codemod-utils';

import { getSourceCode } from '@atlaskit/eslint-utils/context-compat';
import { createFastRule } from '@atlaskit/eslint-utils/create-fast-rule';
import renameMapping from '@atlaskit/tokens/rename-mapping';
import tokenDefaultValues from '@atlaskit/tokens/token-default-values';
import tokens from '@atlaskit/tokens/token-names';
import { getTokenId } from '@atlaskit/tokens/utils/get-token-id';

import { createLintRule } from '../utils/create-lint-rule';
import { getPrimitiveTokenUsage } from '../utils/get-primitive-token-usage';
import { isDecendantOfStyleBlock } from '../utils/is-decendant-of-style-block';
import { isDecendantOfStyleJsxAttribute } from '../utils/is-decendant-of-style-jsx-attribute';
import { isToken } from '../utils/is-token';
import { isXcssValue } from './is-xcss-value';

type PluginConfig = {
	shouldEnforceFallbacks: boolean;
	fallbackUsage: 'forced' | 'optional' | 'none';
	/**
	 * List of additional tokens that can be configured for the rule to accept.
	 * Provided as a workaround for teams who need custom tokens for migration purposes.
	 *
	 * Warning: tokens provided here will not trigger warnings, even if deprecated or deleted.
	 * Do not pass in the names of tokens from the @atlaskit/tokens package.
	 */
	UNSAFE_ignoreTokens?: string[];
};

type State = { config: PluginConfig; UNSAFE_ignoreTokens: Set<string>; importsPrimitives: boolean };

const tokenMigrations = new Map(
	renameMapping
		.filter((t) => (t.state === 'deleted' || t.state === 'experimental') && t.replacement)
		.map((t) => [getTokenId(t.path), t]),
);

const reportTokenMigration = (
	context: Rule.RuleContext,
	tokenKey: unknown,
	node: Rule.Node,
	tokenArgument?: Rule.Node,
	getReplacementValue: (name: string) => string | undefined = (name) => name,
): boolean => {
	if (typeof tokenKey !== 'string') {
		return false;
	}

	const migrationMeta = tokenMigrations.get(tokenKey);

	if (!migrationMeta?.replacement) {
		return false;
	}

	const replacement = getTokenId(migrationMeta.replacement);
	const isReplacementAToken = replacement in tokens;

	context.report({
		messageId: migrationMeta.state === 'deleted' ? 'tokenRemoved' : 'tokenIsExperimental',
		node,
		data: { name: tokenKey, replacement },
		fix: (fixer) => {
			if (tokenArgument) {
				return fixer.replaceText(
					migrationMeta.state === 'deleted' || isReplacementAToken ? tokenArgument : node,
					`'${replacement}'`,
				);
			}

			// Token-valued props cannot necessarily accept raw CSS or a different token family.
			const value = isReplacementAToken ? getReplacementValue(replacement) : undefined;
			return value ? fixer.replaceText(node, `'${value}'`) : null;
		},
	});
	return true;
};

const rule: Rule.RuleModule = createLintRule(
	createFastRule({
		meta: {
			name: 'no-unsafe-design-token-usage',
			docs: {
				description: 'Enforces design token usage is statically and locally analyzable.',
				recommended: true,
				severity: 'error',
			},
			fixable: 'code',
			type: 'problem',
			messages: {
				directTokenUsage: `Access the global theme using the token function.

\`\`\`
import { token } from '@atlaskit/tokens';

token('{{tokenKey}}');
\`\`\`
`,
				staticToken: `Token string should be inlined directly into the function call.

\`\`\`
token('color.background.blanket');
\`\`\`
`,
				invalidToken:
					'The token "{{name}}" does not exist. Choose an existing semantic token from @atlaskit/tokens/token-names or https://atlassian.design/components/tokens/all-tokens and replace the invalid name.',
				tokenRemoved: 'The token "{{name}}" is removed in favour of "{{replacement}}".',
				tokenIsExperimental:
					'The token "{{name}}" is experimental and should not be used directly at this time. It should be replaced by "{{replacement}}".',
				tokenFallbackEnforced:
					"This configuration requires a fallback argument. Add the token's light-theme default as the second argument; use the rule's fix when available.",
				tokenFallbackRestricted:
					"Remove the second argument from token() for this configuration, for example token('color.background.blanket'); retain the token name.",
			},
			schema: [
				{
					type: 'object',
					properties: {
						shouldEnforceFallbacks: {
							type: 'boolean',
						},
						fallbackUsage: {
							enum: ['forced', 'optional', 'none'],
						},
						UNSAFE_ignoreTokens: {
							type: 'array',
							items: {
								type: 'string',
							},
						},
					},
				},
			],
		},
		// Every report needs a token or getTokenValue call, a css or styled tag, a --ds- value or an @atlaskit/primitives import, which escapes can also spell
		file: (context): State | false => {
			const { text } = getSourceCode(context);
			if (!/token|getTokenValue|css|styled|--ds-|@atlaskit\/primitives|\\/.test(text)) {
				return false;
			}

			// TODO: JFP-2823 - this type cast was added due to Jira's ESLint v9 migration
			const config: PluginConfig = { ...(context.options[0] as unknown as PluginConfig) };

			if (!config.fallbackUsage) {
				config.fallbackUsage = config.shouldEnforceFallbacks ? 'forced' : 'none';
			}

			return {
				config,
				UNSAFE_ignoreTokens: new Set(config.UNSAFE_ignoreTokens),
				// Primitive props only resolve through an import from @atlaskit/primitives, which an escape can also spell
				importsPrimitives: /@atlaskit\/primitives|\\/.test(text),
			};
		},
		visit: {
			JSXAttribute: (node: Rule.Node, { importsPrimitives }, context) => {
				const usage = importsPrimitives && getPrimitiveTokenUsage(node, context);
				if (usage) {
					reportTokenMigration(
						context,
						usage.tokenName,
						usage.node,
						undefined,
						usage.getReplacementValue,
					);
				}
			},

			TaggedTemplateExpression: (node: Rule.Node, _state, context) => {
				if (!isNodeOfType(node, 'TaggedTemplateExpression')) {
					return;
				}

				const { tag } = node;
				if (
					!(tag.type === 'Identifier' && tag.name === 'css') &&
					!(
						tag.type === 'MemberExpression' &&
						tag.object.type === 'Identifier' &&
						tag.object.name === 'styled'
					)
				) {
					return;
				}

				const value = node.quasi.quasis.map((q) => q.value.raw).join('');
				const tokenKey = isToken(value, tokens);

				if (tokenKey) {
					context.report({
						messageId: 'directTokenUsage',
						node,
						data: { tokenKey },
					});
					return;
				}
			},

			Literal: (node: Rule.Node, _state, context) => {
				if (node.type !== 'Literal') {
					return;
				}

				if (node.parent.type !== 'Property' || node.parent.parent.type !== 'ObjectExpression') {
					return;
				}

				if (typeof node.value !== 'string') {
					return;
				}

				if (tokenMigrations.has(node.value) && isXcssValue(node, context)) {
					reportTokenMigration(context, node.value, node);
					return;
				}

				const tokenKey = isToken(node.value, tokens);

				if (
					!tokenKey ||
					(!isDecendantOfStyleBlock(node) && !isDecendantOfStyleJsxAttribute(node))
				) {
					return;
				}

				const isCSSVar = node.value.startsWith('var(');

				context.report({
					messageId: 'directTokenUsage',
					node,
					data: { tokenKey },
					fix: (fixer) => (isCSSVar ? fixer.replaceText(node, `token('${tokenKey}')`) : null),
				});
			},

			CallExpression: (node: Rule.Node, { config, UNSAFE_ignoreTokens }, context) => {
				if (!isNodeOfType(node, 'CallExpression')) {
					return;
				}

				if (
					node.callee.type !== 'Identifier' ||
					(node.callee.name !== 'token' && node.callee.name !== 'getTokenValue')
				) {
					return;
				}

				const isGetTokenValueCall =
					isNodeOfType(node.callee, 'Identifier') && node.callee.name === 'getTokenValue';

				// Skip processing if it's a `getTokenValue` call and config.fallbackUsage is `none`
				if (isGetTokenValueCall && config.fallbackUsage === 'none') {
					return;
				}

				if (node.arguments.length < 2 && config.fallbackUsage === 'forced') {
					let fix: Rule.ReportFixer | undefined;

					// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
					if (node.arguments[0].type === 'Literal') {
						// @ts-expect-error - FUN-1770 TS2339: noUncheckedIndexedAccess diagnostics at this line
						const { value } = node.arguments[0];
						const tokenName = value as keyof typeof tokenDefaultValues;
						const fallbackValue = tokenDefaultValues[tokenName] || null;

						if (fallbackValue) {
							fix = (fixer: Rule.RuleFixer) =>
								fixer.replaceText(
									node,
									`${
										isNodeOfType(node.callee, 'Identifier') ? node.callee.name : 'token'
									}('${tokenName}', '${fallbackValue}')`,
								);
						}
					}

					context.report({
						messageId: 'tokenFallbackEnforced',
						node,
						fix,
					});
				} else if (node.arguments.length > 1 && config.fallbackUsage === 'none') {
					// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
					if (node.arguments[0].type === 'Literal') {
						// @ts-expect-error - FUN-1770 TS2339: noUncheckedIndexedAccess diagnostics at this line
						const { value } = node.arguments[0];

						/**
						 * This check allows ADS tokens to be passed in via UNSAFE_ignoreTokens and allow fallbacks even if `fallbackUsage` is set to 'none'.
						 * Temporary solution introduced to allow fallbacks for shape tokens in Jira during migration
						 */
						if (value && UNSAFE_ignoreTokens.has(value as string)) {
							return;
						}

						context.report({
							messageId: 'tokenFallbackRestricted',
							// @ts-expect-error - FUN-1770 TS2322: noUncheckedIndexedAccess diagnostics at this line
							node: node.arguments[1],
							fix: (fixer: Rule.RuleFixer) =>
								fixer.replaceText(
									node,
									`${
										isNodeOfType(node.callee, 'Identifier') ? node.callee.name : 'token'
									}('${value}')`,
								),
						});
					} else {
						context.report({
							messageId: 'tokenFallbackRestricted',
							// @ts-expect-error - FUN-1770 TS2322: noUncheckedIndexedAccess diagnostics at this line
							node: node.arguments[1],
						});
					}
				}

				if (node.arguments[0] && node.arguments[0].type !== 'Literal') {
					context.report({ messageId: 'staticToken', node });
					return;
				}

				// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
				const tokenKey = node.arguments[0].value;

				if (!tokenKey) {
					return;
				}

				if (reportTokenMigration(context, tokenKey, node, node.arguments[0] as Rule.Node)) {
					return;
				}

				if (
					typeof tokenKey !== 'string' ||
					(typeof tokenKey === 'string' &&
						!tokens[tokenKey as keyof typeof tokens] &&
						!UNSAFE_ignoreTokens.has(tokenKey))
				) {
					context.report({
						messageId: 'invalidToken',
						node,
						data: {
							name: tokenKey.toString(),
						},
					});
					return;
				}
			},
		},
	}),
);

export default rule;
