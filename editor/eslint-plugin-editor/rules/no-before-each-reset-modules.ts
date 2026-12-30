import { ESLintUtils, type TSESLint, type TSESTree } from '@typescript-eslint/utils';

export const rule: TSESLint.RuleModule<'noResetModulesInBeforeEach'> =
	ESLintUtils.RuleCreator.withoutDocs({
		defaultOptions: [],
		meta: {
			type: 'problem',
			schema: [],
			messages: {
				noResetModulesInBeforeEach:
					'Avoid jest.resetModules() in beforeEach. Clearing the module registry makes Jest re-evaluate modules the next time they are imported, slowing down the suite. Reset only the mocks or state the test uses. If the test needs fresh module initialization, disable this rule on that line and explain why.',
			},
		},
		create(context) {
			return {
				['CallExpression[callee.name="beforeEach"] > :function ' +
				'CallExpression[callee.object.name="jest"][callee.computed=false][callee.property.name="resetModules"]'](
					node: TSESTree.Node,
				) {
					context.report({ node, messageId: 'noResetModulesInBeforeEach' });
				},
			};
		},
	});
