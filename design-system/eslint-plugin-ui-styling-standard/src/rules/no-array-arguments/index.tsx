import type { Expression, SpreadElement } from 'estree';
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
		name: 'no-array-arguments',
		docs: {
			description: 'Prevents usage of array arguments to style declaration functions',
			recommended: true,
			severity: 'error',
		},
		messages: {
			'no-array-arguments':
				'Pass style objects as separate arguments instead of wrapping arguments in an array; delete an empty array argument.',
		},
		type: 'problem',
		fixable: 'code',
		schema,
	},
	file: (context) => {
		const { text } = getSourceCode(context);
		if (!mayContainStyleImportText(text) || !text.includes('[')) {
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

			// Scope analysis is costly, so calls without array arguments skip it
			if (node.arguments.every((argument) => argument.type !== 'ArrayExpression')) {
				return;
			}

			const { references } = getScope(context, node);

			if (!hasStyleObjectArguments(node.callee, references, importSources)) {
				return;
			}

			for (const argument of node.arguments) {
				if (argument.type === 'ArrayExpression') {
					context.report({
						node: argument,
						messageId: 'no-array-arguments',
						fix(fixer) {
							if (argument.elements.length === 0) {
								/**
								 * Don't autofix if it's an empty array.
								 *
								 * I couldn't figure out how to get rid of the comma afterwards,
								 * so the autofix was producing syntax problems.
								 *
								 * This is an edge case that shouldn't actually be happening,
								 * but if it does it's not hard to just delete the empty array...
								 */
								return null;
							}

							const items = argument.elements
								.filter(
									(value: SpreadElement | Expression | null): value is SpreadElement | Expression =>
										value !== null,
								)
								.map((element) => getSourceCode(context).getText(element));

							return fixer.replaceText(argument, items.join(', '));
						},
					});
				}
			}
		},
	},
});

export default rule;
