import type { Rule } from 'eslint';

import { createLintRule } from '../utils/create-lint-rule';
import { NoLegacyMotionComponents } from './transformers/legacy-motion';

const rule: Rule.RuleModule = createLintRule({
	meta: {
		name: 'no-legacy-motion-components',
		type: 'problem',
		docs: {
			description: 'Reports FadeIn, SlideIn, ZoomIn, and ShrinkOut imports.',
			recommended: true,
			severity: 'warn',
		},
		messages: {
			noLegacyMotionComponents:
				'FadeIn, SlideIn, ZoomIn, and ShrinkOut are deprecated. Use Motion from @atlaskit/motion/entering/motion.',
		},
	},
	create(context) {
		return {
			'ImportDeclaration > ImportSpecifier:matches([imported.name="FadeIn"], [imported.name="SlideIn"], [imported.name="ZoomIn"], [imported.name="ShrinkOut"])':
				(node: Rule.Node) => NoLegacyMotionComponents.lint(node, { context }),
			'ImportDeclaration > ImportDefaultSpecifier': (node: Rule.Node) =>
				NoLegacyMotionComponents.lint(node, { context }),
		};
	},
});

export default rule;
