import { type CallExpression, type MemberExpression } from 'eslint-codemod-utils';

import { getAncestors, getScope } from '@atlaskit/eslint-utils/context-compat';
import { createFastRule } from '@atlaskit/eslint-utils/create-fast-rule';
import { getSupportedImportNames } from '@atlaskit/eslint-utils/get-supported-import-names';
import { getImportSources, isStyled } from '@atlaskit/eslint-utils/is-supported-import';
import { isSupportedImportName } from '@atlaskit/eslint-utils/is-supported-import-name';

import { createLintRule } from '../utils/create-rule';

const rule: import('eslint').Rule.RuleModule = createLintRule(
	createFastRule({
		meta: {
			name: 'no-styled',
			docs: {
				description: 'Disallows usage of the `styled` imports',
				recommended: true,
				severity: 'error',
			},
			messages: {
				'no-styled':
					'Replace styled with module-scoped cssMap() or css() from @atlaskit/css and apply styles on the element; pass runtime-only values through style.',
			},
			type: 'problem',
		},
		file: (context) => {
			const importSources = getImportSources(context);
			const names = getSupportedImportNames(context, ['styled'], importSources);
			return (!names || names.size > 0) && { importSources, names };
		},
		visit: {
			CallExpression: (node: CallExpression, { importSources, names }, context) => {
				if (!isSupportedImportName(names, node)) {
					return;
				}

				const references = getScope(context, node).references;

				if (isStyled(node, references, importSources)) {
					context.report({ node, messageId: 'no-styled' });
				}
			},
			MemberExpression: (node: MemberExpression, { importSources, names }, context) => {
				if (node.object.type !== 'Identifier' || !isSupportedImportName(names, node.object)) {
					return;
				}

				const references = getScope(context, node).references;

				if (isStyled(node.object, references, importSources)) {
					const parent = getAncestors(context, node).at(-1);
					if (parent && (parent.type === 'CallExpression' || parent.type === 'MemberExpression')) {
						return;
					}
					context.report({ node, messageId: 'no-styled' });
				}
			},
		},
	}),
);

export default rule;
