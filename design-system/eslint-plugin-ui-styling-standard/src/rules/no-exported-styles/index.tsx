import type { JSONSchema4 } from 'json-schema';

import { getSourceCode } from '@atlaskit/eslint-utils/context-compat';
import { getSupportedImportNames } from '@atlaskit/eslint-utils/get-supported-import-names';
import {
	getImportSources,
	isCss,
	isCssMap,
	isKeyframes,
	isStyled,
	isXcss,
	type SupportedNameChecker,
} from '@atlaskit/eslint-utils/is-supported-import';
import { isSupportedImportName } from '@atlaskit/eslint-utils/is-supported-import-name';
import { reportExportedUsage } from '@atlaskit/eslint-utils/report-exported-usage';

import { createLintRule } from '../utils/create-rule';
import { mayContainStyleImportText } from '../utils/may-contain-style-import-text';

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

const supportedImports: readonly SupportedNameChecker[] = [
	isCss,
	isCssMap,
	isKeyframes,
	isXcss,
	isStyled,
];

const rule: import('eslint').Rule.RuleModule = createLintRule({
	meta: {
		name: 'no-exported-styles',
		docs: {
			description: 'Disallows exports of css, keyframes, styled and xcss',
			recommended: true,
			severity: 'error',
		},
		messages: {
			'no-exported-styles':
				'Keep css, cssMap, keyframes, styled and xcss declarations in the file that uses them. Export a component to share its styling instead of exporting style values.',
		},
		type: 'problem',
		schema,
	},
	file: (context) => {
		const { text } = getSourceCode(context);
		if (!mayContainStyleImportText(text) || !text.includes('export')) {
			return false;
		}

		const importSources = getImportSources(context);
		if (importSources.every((importSource) => !text.includes(importSource))) {
			return false;
		}

		const names = getSupportedImportNames(
			context,
			['css', 'cssMap', 'keyframes', 'xcss', 'styled'],
			importSources,
		);
		return (!names || names.size > 0) && { importSources, names };
	},
	visit: {
		CallExpression: (node, { importSources, names }, context) =>
			isSupportedImportName(names, node.callee) &&
			reportExportedUsage(
				context,
				node,
				node.callee,
				supportedImports,
				importSources,
				'no-exported-styles',
			),
		TaggedTemplateExpression: (node, { importSources, names }, context) =>
			isSupportedImportName(names, node.tag) &&
			reportExportedUsage(
				context,
				node,
				node.tag,
				supportedImports,
				importSources,
				'no-exported-styles',
			),
	},
});

export default rule;
