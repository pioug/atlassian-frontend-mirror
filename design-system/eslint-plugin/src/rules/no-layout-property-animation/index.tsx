import type { Rule } from 'eslint';

import { createLintRule } from '../utils/create-lint-rule';
import { NoLayoutPropertyAnimation } from './transformers/layout-property';

const rule: Rule.RuleModule = createLintRule({
	meta: {
		name: 'no-layout-property-animation',
		type: 'problem',
		docs: {
			description:
				'Disallows animating width, height, margin, padding, or border-width through transitionProperty.',
			recommended: true,
			severity: 'warn',
		},
		messages: {
			noLayoutPropertyAnimation:
				'Do not animate width, height, margin, padding, or border-width with transitionProperty. Use transform instead. Use Resizing or useResizing when a real size change is required.',
		},
	},
	create(context) {
		return {
			'CallExpression:matches([callee.name="css"], [callee.name="cssMap"], [callee.name="keyframes"], [callee.object.name="styled"], [callee.object.name="styled2"]) Property:matches([key.name="transitionProperty"], [key.value="transition-property"]):matches([value.value="height"], [value.value="width"])':
				(node: Rule.Node) => NoLayoutPropertyAnimation.lint(node, { context }),
			'CallExpression:matches([callee.name="css"], [callee.name="cssMap"], [callee.name="keyframes"], [callee.object.name="styled"], [callee.object.name="styled2"]) Property:matches([key.name="transitionProperty"], [key.value="transition-property"]):matches([value.value="margin"], [value.value="margin-top"], [value.value="margin-right"], [value.value="margin-bottom"], [value.value="margin-left"], [value.value="margin-block"], [value.value="margin-block-start"], [value.value="margin-block-end"], [value.value="margin-inline"], [value.value="margin-inline-start"], [value.value="margin-inline-end"])':
				(node: Rule.Node) => NoLayoutPropertyAnimation.lint(node, { context }),
			'CallExpression:matches([callee.name="css"], [callee.name="cssMap"], [callee.name="keyframes"], [callee.object.name="styled"], [callee.object.name="styled2"]) Property:matches([key.name="transitionProperty"], [key.value="transition-property"]):matches([value.value="padding"], [value.value="padding-top"], [value.value="padding-right"], [value.value="padding-bottom"], [value.value="padding-left"], [value.value="padding-block"], [value.value="padding-block-start"], [value.value="padding-block-end"], [value.value="padding-inline"], [value.value="padding-inline-start"], [value.value="padding-inline-end"], [value.value="border-width"], [value.value="border-top-width"], [value.value="border-right-width"], [value.value="border-bottom-width"], [value.value="border-left-width"], [value.value="border-block-width"], [value.value="border-block-start-width"], [value.value="border-block-end-width"], [value.value="border-inline-width"], [value.value="border-inline-start-width"], [value.value="border-inline-end-width"])':
				(node: Rule.Node) => NoLayoutPropertyAnimation.lint(node, { context }),
		};
	},
});

export default rule;
