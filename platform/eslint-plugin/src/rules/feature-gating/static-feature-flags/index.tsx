import type { Rule } from 'eslint';

import { FEATURE_API_IMPORT_SOURCES } from '../../constants';
import { getDef, isIdentifierImportedFrom, type Node } from '../utils';

const IMPORT_SOURCES = new Set([
	...FEATURE_API_IMPORT_SOURCES,
	'@atlassian/jira-feature-flagging-utils',
	'@atlassian/jira-feature-gate-component',
	'@atlassian/jira-feature-gates-test-mocks',
	'@atlassian/jira-feature-gates-storybook-mocks',
]);

// Any functions not in this list should be skipped for performance.
const FUNCTION_NAMES = new Set([
	'ff',
	'fg',
	'getFeatureFlagValue',
	'componentWithFF',
	'componentWithFG',
	'passGate',
	'withGate',
	'expVal',
	'expValEquals',
	'UNSAFE_noExposureExp',
	'mockExp',
	'withExp',
	'wasExperimentManuallyExposed',
]);

const STATSIG_ONLY_FUNCTION_NAMES = new Set([
	'fg',
	'componentWithFG',
	'passGate',
	'withGate',
	'expVal',
	'expValEquals',
	'UNSAFE_noExposureExp',
	'mockExp',
	'withExp',
	'wasExperimentManuallyExposed',
]);

const rule: Rule.RuleModule = {
	meta: {
		type: 'problem',
		docs: {
			url: 'https://bitbucket.org/atlassian/atlassian-frontend-monorepo/src/master/platform/packages/platform/eslint-plugin/src/rules/feature-gating/static-feature-flags/README.md',
			description: 'Ensure feature flags or gates are static string literals',
		},
		fixable: 'code',
		messages: {
			FFLiteral:
				'Replace featureFlagName with its static string literal at this call site so flag cleanup tooling can identify it. Keep the same flag name; see platform/packages/platform/eslint-plugin/src/rules/feature-gating/static-feature-flags/README.md.',
		},
	},
	create(context) {
		const targetedFunctionsSwitch =
			context.options[0] === 'ssOnly' ? STATSIG_ONLY_FUNCTION_NAMES : FUNCTION_NAMES;

		return {
			// When they're not literals, show a message
			'CallExpression[callee.type="Identifier"][arguments.length>0][arguments.0.type!="Literal"]': (
				node: Node<any>,
			) => {
				if (node.type !== 'CallExpression') {
					return;
				}

				if (
					node.callee.type === 'Identifier' &&
					(!targetedFunctionsSwitch.has(node.callee.name) ||
						!isIdentifierImportedFrom(node.callee.name, IMPORT_SOURCES, context, node))
				) {
					return;
				}

				const nameArgument = node.arguments[0];
				// @ts-expect-error - TS18048 - Value is possibly undefined.
				if (nameArgument.type === 'Identifier') {
					const def = getDef(nameArgument.name, context, node);
					if (def != null && def.type === 'Variable') {
						const { value } = def.node.init as any;

						context.report({
							node: nameArgument,
							messageId: 'FFLiteral',
							fix: (fixer) => fixer.replaceText(nameArgument, `'${value}'`),
						});

						return;
					}
				}

				context.report({
					// @ts-expect-error - TS2322 - Type is not assignable.
					node: nameArgument,
					messageId: 'FFLiteral',
				});
			},
		};
	},
};

export default rule;
