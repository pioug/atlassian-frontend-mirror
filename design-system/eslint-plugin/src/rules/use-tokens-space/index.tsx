import type { Rule } from 'eslint';
import type { CallExpression } from 'estree';

import { getSourceCode } from '@atlaskit/eslint-utils/context-compat';
import { createFastRule } from '@atlaskit/eslint-utils/create-fast-rule';

import { createLintRule } from '../utils/create-lint-rule';
import { hasCallAboveNearestObject } from '../utils/has-call-above-nearest-object';
import { StyleProperty } from './transformers/style-property';

// The calls of the css, keyframes, cssMap, styled and styled2 selectors, each of which lints a property once
const styleCalls: ((call: CallExpression) => boolean)[] = [
	...['css', 'keyframes', 'cssMap'].map(
		(name) => (call: CallExpression) =>
			call.callee.type === 'Identifier' && call.callee.name === name,
	),
	...['styled', 'styled2'].map(
		(name) => (call: CallExpression) =>
			call.callee.type === 'MemberExpression' &&
			call.callee.object.type === 'Identifier' &&
			call.callee.object.name === name,
	),
];

const rule: Rule.RuleModule = createLintRule(
	createFastRule({
		meta: {
			name: 'use-tokens-space',
			type: 'problem',
			fixable: 'code',
			hasSuggestions: true,
			docs: {
				description: 'Enforces usage of space design tokens rather than hard-coded values.',
				recommended: false,
				severity: 'error',
			},
			messages: {
				noRawSpacingValues:
					"Replace raw spacing with an appropriate space.* token from @atlaskit/tokens, for example token('space.100'), or use a compiled layout primitive's gap/padding API.",
			},
		},
		// Only calls of identifiers that contain css, keyframes or styled report, which a unicode escape can also spell
		file: (context) => /css|keyframes|styled|\\u/.test(getSourceCode(context).text) && {},
		visit: {
			Property: (node, _state, context) =>
				styleCalls.forEach(
					(isStyleCall) =>
						hasCallAboveNearestObject(node, isStyleCall) && StyleProperty.lint(node, { context }),
				),
		},
	}),
);

export default rule;
