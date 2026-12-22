import type { Rule } from 'eslint';

import { getSourceCode } from '@atlaskit/eslint-utils/context-compat';

import { createLintRule } from '../utils/create-rule';
import { mayContainEscapedImportSource } from '../utils/may-contain-escaped-import-source';

const ATLASKIT_THEME_REGEX = /^@atlaskit\/theme(\/|$)/;

const rule: Rule.RuleModule = createLintRule({
	meta: {
		name: 'no-atlaskit-theme',
		docs: {
			description: 'Disallow imports from `@atlaskit/theme`',
			recommended: true,
			severity: 'error',
		},
		messages: {
			'no-atlaskit-theme':
				'Replace @atlaskit/theme imports with semantic token() values from @atlaskit/tokens or the matching ADS component; migrate each imported helper before removing the import.',
		},
		type: 'problem',
	},
	file: (context) => {
		const { text } = getSourceCode(context);
		if (
			!text.includes('import') ||
			(!text.includes('@atlaskit/theme') && !mayContainEscapedImportSource(text))
		) {
			return false;
		}

		return {};
	},
	visit: {
		ImportDeclaration: (node, _state, context) => {
			if (typeof node.source.value === 'string' && ATLASKIT_THEME_REGEX.test(node.source.value)) {
				context.report({
					node,
					messageId: 'no-atlaskit-theme',
				});
			}
		},
	},
});

export default rule;
