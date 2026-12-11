import type { Rule } from 'eslint';
import type { CallExpression } from 'estree';

import { getScope } from '@atlaskit/eslint-utils/context-compat';
import { createFastRule } from '@atlaskit/eslint-utils/create-fast-rule';
import { getSupportedImportNames } from '@atlaskit/eslint-utils/get-supported-import-names';
import { getImportSources, isStyled } from '@atlaskit/eslint-utils/is-supported-import';
import { isSupportedImportName } from '@atlaskit/eslint-utils/is-supported-import-name';

import { createLintRule } from '../utils/create-lint-rule';

const isEmptyStyledExpression = (node: CallExpression): boolean => {
	const [firstArg] = node.arguments;
	if (node.arguments.length === 0) {
		return true;
	} else if (node.arguments.length === 1 && firstArg?.type === 'ArrayExpression') {
		return firstArg.elements.length === 0;
	} else if (node.arguments.length === 1 && firstArg?.type === 'ObjectExpression') {
		return firstArg.properties.length === 0;
	}
	return false;
};

const noEmptyStyledExpressionRule: Rule.RuleModule = createLintRule(
	createFastRule({
		meta: {
			name: 'no-empty-styled-expression',
			docs: {
				description:
					'Forbids any styled expression to be used when passing empty arguments to styled.div() (or other JSX elements).',
				removeFromPresets: true, // effectively disable this rule here, this is configured by `@atlaskit/ui-styling-standard` instead
			},
			messages: {
				unexpected:
					'Found an empty expression, or empty object argument passed to `styled` function call. This unnecessarily causes a major performance penalty - please use a plain JSX element or a React fragment instead (e.g. `<div>Hello</div>` or `<>Hello</>`).',
			},
			type: 'problem',
			schema: [
				{
					type: 'object',
					properties: {
						importSources: {
							type: 'array',
							items: [
								{
									type: 'string',
								},
							],
						},
					},
					additionalProperties: false,
				},
			],
		},
		file: (context) => {
			const importSources = getImportSources(context);
			const names = getSupportedImportNames(context, ['styled'], importSources);
			return (!names || names.size > 0) && { importSources, names };
		},
		visit: {
			CallExpression: (node, { importSources, names }, context) => {
				// If we have styled.div(...), make sure `callee` only refers to the
				// `styled` part instead of the whole `styled.div` expression.
				if (
					node.callee.type !== 'MemberExpression' ||
					!isEmptyStyledExpression(node) ||
					!isSupportedImportName(names, node.callee.object)
				) {
					return;
				}

				if (!isStyled(node.callee.object, getScope(context, node).references, importSources)) {
					return;
				}

				context.report({
					messageId: 'unexpected',
					node,
				});
			},
		},
	}),
);

export default noEmptyStyledExpressionRule;
