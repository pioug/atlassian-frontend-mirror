/**
 * Forked from original `no-restricted-imports` although the source has been substantially changed.
 *
 * To ensure compliance the license from eslint has been included and the original attribution.
 * @author Guy Ellis
 *
 * Copyright OpenJS Foundation and other contributors, <www.openjsf.org>
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in
 * all copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
 * THE SOFTWARE.
 */

import type { Rule } from 'eslint';
import type { ExportNamedDeclaration, ImportDeclaration } from 'eslint-codemod-utils';

import { getSourceCode } from '@atlaskit/eslint-utils/context-compat';

import { createLintRule } from '../utils/create-lint-rule';
import {
	createChecks,
	getCachedDeprecatedImportConfig,
	mightContainDeprecatedImport,
} from './checks';

export const name = 'no-deprecated-imports';

type State = ReturnType<typeof createChecks>;

const withErrorBoundary = <Node,>(
	visitor: (node: Node, state: State) => void,
): ((node: Node, state: State, context: Rule.RuleContext) => void) => {
	return (node, state) => {
		try {
			visitor(node, state);
		} catch (err) {
			// eslint-disable-next-line no-console
			console.warn(err);
		}
	};
};

const rule: Rule.RuleModule = createLintRule({
	meta: {
		name,
		fixable: 'code',
		hasSuggestions: true,
		type: 'suggestion',

		docs: {
			description: 'Disallow importing deprecated modules.',
			recommended: true,
			severity: 'error',
		},

		messages: {
			pathWithCustomMessage:
				"'{{importSource}}' import is restricted from being used. {{customMessage}}",
			importNameWithCustomMessage:
				"'{{importName}}' import from '{{importSource}}' is restricted. {{customMessage}}",
		},
		schema: [
			{
				type: 'object',
				properties: {
					turnOffAutoFixer: {
						type: 'boolean',
					},
					deprecatedConfig: {
						type: 'object',
						properties: {
							'.+': {
								type: 'object',
								properties: {
									message: { type: 'string' },
									importSpecifiers: {
										type: 'array',
										items: {
											type: 'object',
											properties: {
												importName: { type: 'string' },
												message: { type: 'string' },
											},
											required: ['importName'],
										},
									},
								},
							},
						},
					},
				},
				additionalProperties: false,
			},
		],
	},

	file(context): State | false {
		const cachedConfig = getCachedDeprecatedImportConfig(context);
		if (!mightContainDeprecatedImport(getSourceCode(context).text, cachedConfig)) {
			return false;
		}
		return createChecks(context, cachedConfig);
	},

	visit: {
		ImportDeclaration: withErrorBoundary(
			(node: ImportDeclaration & Rule.NodeParentExtension, state) => state.checkImportNode(node),
		),
		ExportNamedDeclaration: withErrorBoundary(
			(node: ExportNamedDeclaration & Rule.NodeParentExtension, state) =>
				state.checkExportNode(node),
		),
		'Program:exit': withErrorBoundary((_node, state) => state.throwErrors()),
	},
});

export default rule;
