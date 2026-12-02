import type { Rule } from 'eslint';

import { createLintRule } from '../utils/create-lint-rule';
import { NoConditionalMotion } from './transformers/conditional-motion';

const rule: Rule.RuleModule = createLintRule({
	meta: {
		name: 'no-conditional-motion',
		type: 'problem',
		docs: {
			description: 'Reports Motion mounted as a direct conditional or ternary branch.',
			recommended: true,
			severity: 'warn',
		},
		messages: {
			noConditionalMotion:
				'Do not mount Motion conditionally. Keep it mounted and set action to enter or exit.',
		},
	},
	create(context) {
		return {
			'JSXExpressionContainer > LogicalExpression[operator="&&"] > JSXElement > JSXOpeningElement > JSXIdentifier[name="Motion"]':
				(node: Rule.Node) => NoConditionalMotion.lint(node, { context }),
			'JSXExpressionContainer > ConditionalExpression > JSXElement > JSXOpeningElement > JSXIdentifier[name="Motion"]':
				(node: Rule.Node) => NoConditionalMotion.lint(node, { context }),
		};
	},
});

export default rule;
