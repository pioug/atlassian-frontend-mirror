import type { JSONSchema4 } from 'json-schema';

import { getScope, getSourceCode } from '@atlaskit/eslint-utils/context-compat';
import { getSupportedImportNames } from '@atlaskit/eslint-utils/get-supported-import-names';
import {
	getImportSources,
	isCss,
	isCssMap,
	isKeyframes,
	isStyled,
	isXcss,
} from '@atlaskit/eslint-utils/is-supported-import';
import { isSupportedImportName } from '@atlaskit/eslint-utils/is-supported-import-name';

import { createLintRule } from '../utils/create-rule';
import { mayContainStyleImportText } from '../utils/may-contain-style-import-text';
import { messages } from './messages';
import { Linter } from './utils';

const schema: JSONSchema4 = [
	{
		type: 'object',
		additionalProperties: false,
		properties: {
			importSources: {
				type: 'array',
				items: { type: 'string' },
				uniqueItems: true,
			},
			allowedFunctionCalls: {
				type: 'array',
				items: {
					type: 'array',
					minItems: 2,
					maxItems: 2,
					items: [{ type: 'string' }, { type: 'string' }],
				},
				uniqueItems: true,
			},
			allowedDynamicKeys: {
				type: 'array',
				items: {
					type: 'array',
					minItems: 2,
					maxItems: 2,
					items: [{ type: 'string' }, { type: 'string' }],
				},
				uniqueItems: true,
			},
		},
	},
];

const rule: import('eslint').Rule.RuleModule = createLintRule({
	meta: {
		name: 'no-unsafe-values',
		docs: {
			description: 'Disallows styles that are difficult/impossible to statically anaylze.',
			recommended: true,
			severity: 'error',
		},
		messages,
		type: 'problem',
		schema,
	},
	file: (context) => {
		if (!mayContainStyleImportText(getSourceCode(context).text)) {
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

			const { references } = getScope(context, node);
			const css = isCss(node.callee, references, importSources);
			const cssMap = !css && isCssMap(node.callee, references, importSources);
			const styled = !css && !cssMap && isStyled(node.callee, references, importSources);

			if (
				!css &&
				!cssMap &&
				!styled &&
				!isKeyframes(node.callee, references, importSources) &&
				!isXcss(node.callee, references, importSources)
			) {
				return;
			}

			if (
				styled &&
				(node.parent.type === 'CallExpression' || node.parent.type === 'TaggedTemplateExpression')
			) {
				/**
				 * If it is of the form styled(Base)({}) we don't want to lint the inner function arguments.
				 */
				return;
			}

			const linter = new Linter(context, node, cssMap);
			linter.run();
		},
	},
});

export default rule;
