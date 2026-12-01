import type { Rule } from 'eslint';

import { createLintRule } from '../utils/create-lint-rule';
import { NoSpotlightTransition } from './transformers/spotlight-transition';

const rule: Rule.RuleModule = createLintRule({
	meta: {
		name: 'no-spotlight-transition',
		type: 'problem',
		docs: {
			description: 'Reports SpotlightTransition imported from @atlaskit/onboarding.',
			recommended: true,
			severity: 'warn',
		},
		messages: {
			noSpotlightTransition:
				'Do not import SpotlightTransition from @atlaskit/onboarding. Use SpotlightCard from @atlaskit/spotlight/card.',
		},
	},
	create(context) {
		return {
			'ImportDeclaration[source.value="@atlaskit/onboarding"] > ImportSpecifier[imported.name="SpotlightTransition"]':
				(node: Rule.Node) => NoSpotlightTransition.lint(node, { context }),
		};
	},
});

export default rule;
