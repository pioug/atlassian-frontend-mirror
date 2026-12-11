import type { Rule } from 'eslint';

import { getSourceCode } from '@atlaskit/eslint-utils/context-compat';
import { createFastRule } from '@atlaskit/eslint-utils/create-fast-rule';

import { createLintRule } from '../utils/create-lint-rule';
import { JSXElement } from './node-types/jsx-element';
import { StyledComponent } from './node-types/styled-component';

const rule: Rule.RuleModule = createLintRule(
	createFastRule({
		meta: {
			name: 'no-html-code',
			type: 'suggestion',
			hasSuggestions: true,
			docs: {
				description:
					'Discourage direct usage of HTML code elements in favor of the Atlassian Design System code component.',
				recommended: true,
				severity: 'warn',
			},
			messages: {
				noHtmlCode:
					'Replace <{{ name }}> with Code from @atlaskit/code/code for inline code. Preserve the code text; use CodeBlock for a multi-line code block rather than changing its semantics.',
			},
		},
		// Only code elements and styled.code calls report, and an identifier can only spell code otherwise through a unicode escape
		file: (context) => /code|\\u/.test(getSourceCode(context).text) && {},
		visit: {
			// transforms styled.<anchor>(...) usages
			CallExpression: (node: Rule.Node, _state, context) => {
				StyledComponent.lint(node, { context });
			},

			// transforms <anchor css={...}> usages
			JSXElement: (node: Rule.Node, _state, context) => {
				JSXElement.lint(node, { context });
			},
		},
	}),
);

export default rule;
