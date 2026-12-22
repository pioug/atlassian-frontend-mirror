import esquery from 'esquery';
import type { JSONSchema4 } from 'json-schema';

import { getScope, getSourceCode } from '@atlaskit/eslint-utils/context-compat';
import { getSupportedImportNames } from '@atlaskit/eslint-utils/get-supported-import-names';
import {
	getImportSources,
	hasStyleObjectArguments,
} from '@atlaskit/eslint-utils/is-supported-import';
import { isSupportedImportName } from '@atlaskit/eslint-utils/is-supported-import-name';

import { createLintRule } from '../utils/create-rule';
import { mayContainStyleImportText } from '../utils/may-contain-style-import-text';

const DYNAMIC_STYLE_SELECTOR = esquery.parse('ArrowFunctionExpression, FunctionExpression');

const schema: JSONSchema4 = [
	{
		type: 'object',
		properties: {
			importSources: {
				type: 'array',
				items: { type: 'string' },
				uniqueItems: true,
			},
		},
	},
];

const rule: import('eslint').Rule.RuleModule = createLintRule({
	meta: {
		name: 'no-dynamic-styles',
		docs: {
			description: 'Disallows use of dynamic styles in CSS-in-JS calls',
			recommended: true,
			severity: 'error',
		},
		schema,
		messages: {
			'no-dynamic-styles':
				'Declare static variants with cssMap() and select the variant in JSX; pass values known only at runtime through the style prop.',
		},
		type: 'problem',
	},
	file: (context) => {
		const { text } = getSourceCode(context);
		if (!mayContainStyleImportText(text) || (!text.includes('=>') && !text.includes('function'))) {
			return false;
		}

		const importSources = getImportSources(context);
		const names = getSupportedImportNames(
			context,
			['css', 'cssMap', 'keyframes', 'styled', 'xcss'],
			importSources,
		);
		return (
			(!names || names.size > 0) && {
				importSources,
				names,
			}
		);
	},
	visit: {
		CallExpression: (node, { importSources, names }, context) => {
			if (!isSupportedImportName(names, node.callee)) {
				return;
			}

			const nodeText = getSourceCode(context).getText(node);
			if (!nodeText.includes('=>') && !nodeText.includes('function')) {
				return;
			}

			const { references } = getScope(context, node);

			if (!hasStyleObjectArguments(node.callee, references, importSources)) {
				return;
			}

			const matches = esquery.match(node, DYNAMIC_STYLE_SELECTOR);

			for (const match of matches) {
				context.report({ node: match, messageId: 'no-dynamic-styles' });
			}
		},
	},
});

export default rule;
