import type { Rule } from 'eslint';

import { getSourceCode } from '@atlaskit/eslint-utils/context-compat';
import { createFastRule } from '@atlaskit/eslint-utils/create-fast-rule';

import { createLintRule } from '../utils/create-lint-rule';
import { hasCallAboveNearestObject } from '../utils/has-call-above-nearest-object';
import { StyleProperty } from './transformers/style-property';

export const noRawSpacingValues = `Don't use non-token values in padding or margin. There is ongoing work to make this a TypeScript error. Once that happens, you will have to delete/refactor anyway. Atlassians: See https://go.atlassian.com/xcss-spacing for details.`;

const rule: Rule.RuleModule = createLintRule(
	createFastRule({
		meta: {
			name: 'use-latest-xcss-syntax',
			type: 'problem',
			fixable: 'code',
			hasSuggestions: false,
			docs: {
				description: 'Enforces usage of space design tokens rather than hard-coded values in xcss.',
				recommended: true,
				severity: 'error',
			},
			messages: {
				noRawSpacingValues,
			},
		},
		// Only a call of an identifier named xcss reports, which a unicode escape can also spell
		file: (context) => /xcss|\\u/.test(getSourceCode(context).text) && {},
		visit: {
			Property: (node, _state, context) =>
				hasCallAboveNearestObject(
					node,
					(call) => call.callee.type === 'Identifier' && call.callee.name === 'xcss',
				) && StyleProperty.lint(node, { context }),
		},
	}),
);

export default rule;
