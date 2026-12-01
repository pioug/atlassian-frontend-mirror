import type { Rule } from 'eslint';

import { createLintRule } from '../utils/create-lint-rule';
import { NoExitingPersistence } from './transformers/exiting-persistence';

const rule: Rule.RuleModule = createLintRule({
	meta: {
		name: 'no-exiting-persistence',
		type: 'problem',
		docs: {
			description: 'Reports ExitingPersistence and useExitingPersistence imports.',
			recommended: true,
			severity: 'warn',
		},
		messages: {
			noExitingPersistence:
				'ExitingPersistence is deprecated. Keep Motion mounted and set action to enter or exit.',
		},
	},
	create(context) {
		return {
			'ImportDeclaration > ImportSpecifier:matches([imported.name="ExitingPersistence"], [imported.name="useExitingPersistence"])':
				(node: Rule.Node) => NoExitingPersistence.lint(node, { context }),
			'ImportDeclaration > ImportDefaultSpecifier': (node: Rule.Node) =>
				NoExitingPersistence.lint(node, { context }),
		};
	},
});

export default rule;
