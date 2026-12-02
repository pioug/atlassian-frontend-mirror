import type { Rule } from 'eslint';

import { createLintRule } from '../utils/create-lint-rule';
import { StaggeredEntranceChildren } from './transformers/staggered-children';

const rule: Rule.RuleModule = createLintRule({
	meta: {
		name: 'staggered-entrance-children',
		type: 'problem',
		docs: {
			description: 'Reports StaggeredEntrance children that are not Motion.',
			recommended: true,
			severity: 'warn',
		},
		messages: {
			staggeredEntranceChildren:
				'StaggeredEntrance children must be Motion. A Motion returned from map needs a key.',
		},
	},
	create(context) {
		return {
			'JSXElement[openingElement.name.name="StaggeredEntrance"] > JSXElement': (node: Rule.Node) =>
				StaggeredEntranceChildren.lint(node, { context }),
			'JSXElement[openingElement.name.name="StaggeredEntrance"] > JSXExpressionContainer': (
				node: Rule.Node,
			) => StaggeredEntranceChildren.lint(node, { context }),
		};
	},
});

export default rule;
