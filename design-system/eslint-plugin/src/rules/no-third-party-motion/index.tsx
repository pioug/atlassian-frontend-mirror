import type { Rule } from 'eslint';

import { createLintRule } from '../utils/create-lint-rule';
import { NoThirdPartyMotion } from './transformers/third-party-motion';

const rule: Rule.RuleModule = createLintRule({
	meta: {
		name: 'no-third-party-motion',
		type: 'problem',
		docs: {
			description: 'Disallows imports from third-party motion packages.',
			recommended: true,
			severity: 'warn',
		},
		messages: {
			noThirdPartyMotion:
				"Do not import '{{specifier}}'. Use Atlassian Design System motion tokens and components.",
		},
	},
	create(context) {
		return {
			'ImportDeclaration:matches([source.value="@react-spring/web"], [source.value="framer-motion"], [source.value="gsap"], [source.value="lottie-react"], [source.value="lottie-web"], [source.value="motion"], [source.value="motion/react"], [source.value="react-lottie"], [source.value="react-spring"], [source.value="react-transition-group"], [source.value="react-transition-group/Transition"])':
				(node: Rule.Node) => NoThirdPartyMotion.lint(node, { context }),
		};
	},
});

export default rule;
