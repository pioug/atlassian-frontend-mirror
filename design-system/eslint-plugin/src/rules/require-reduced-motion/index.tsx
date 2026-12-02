import type { Rule } from 'eslint';

import { createLintRule } from '../utils/create-lint-rule';
import { RequireReducedMotion } from './transformers/reduced-motion';

const rule: Rule.RuleModule = createLintRule({
	meta: {
		name: 'require-reduced-motion',
		type: 'problem',
		docs: {
			description:
				'Requires a reduced-motion alternative for spatial motion, and keeps non-spatial transitions.',
			recommended: true,
			severity: 'warn',
		},
		messages: {
			requireReducedMotion:
				'Provide a prefers-reduced-motion alternative that removes the spatial, scale, or positional part of this motion.',
			preserveNonSpatialMotion:
				'Keep color, opacity, border, text-decoration, and other non-spatial transitions under prefers-reduced-motion. Do not set them to none.',
		},
	},
	create(context) {
		return {
			'CallExpression[callee.name="css"] ObjectExpression Property': (node: Rule.Node) =>
				RequireReducedMotion.lint(node, { context }),
			'CallExpression[callee.name="keyframes"] ObjectExpression Property': (node: Rule.Node) =>
				RequireReducedMotion.lint(node, { context }),
			'CallExpression[callee.name="cssMap"] ObjectExpression Property': (node: Rule.Node) =>
				RequireReducedMotion.lint(node, { context }),
			'CallExpression[callee.object.name=styled] ObjectExpression Property': (node: Rule.Node) =>
				RequireReducedMotion.lint(node, { context }),
			'CallExpression[callee.object.name=styled2] ObjectExpression Property': (node: Rule.Node) =>
				RequireReducedMotion.lint(node, { context }),
		};
	},
});

export default rule;
