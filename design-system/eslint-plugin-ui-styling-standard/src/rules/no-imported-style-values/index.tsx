import type { AST_NODE_TYPES } from '@typescript-eslint/utils';
import type { Rule } from 'eslint';
import type * as ESTree from 'eslint-codemod-utils';
import esquery from 'esquery';
import estraverse from 'estraverse';
import type { CallExpression } from 'estree';
import type { JSONSchema4 } from 'json-schema';

import {
	type AllowList,
	getAllowedDynamicKeys,
	getAllowedFunctionCalls,
	isAllowListedVariable,
} from '@atlaskit/eslint-utils/allowed-function-calls';
import { getScope, getSourceCode } from '@atlaskit/eslint-utils/context-compat';
import { findVariable } from '@atlaskit/eslint-utils/find-variable';
import { getSupportedImportNames } from '@atlaskit/eslint-utils/get-supported-import-names';
import {
	getImportSources,
	hasStyleObjectArguments,
	isCxFunction,
} from '@atlaskit/eslint-utils/is-supported-import';
import { isSupportedImportName } from '@atlaskit/eslint-utils/is-supported-import-name';

import { createLintRule } from '../utils/create-rule';
import { isTypeWrapper } from '../utils/is-type-wrapper';
import { mayContainStyleImportText } from '../utils/may-contain-style-import-text';

const EMPTY_IMPORT_NAMES: ReadonlySet<string> = new Set();
const IDENTIFIER_SELECTOR = esquery.parse('Identifier');

const schema: JSONSchema4 = [
	{
		type: 'object',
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

const isIdentifierImported = (
	identifier: ESTree.Identifier,
	context: Rule.RuleContext,
	functionAllowList: AllowList,
	keysAllowList: AllowList,
): boolean => {
	const variable = findVariable({
		identifier: identifier,
		sourceCode: getSourceCode(context),
	});
	if (!variable) {
		return false;
	}

	const isImported = variable.defs.some((definition) => definition.type === 'ImportBinding');

	// check if imported variable is allowed
	return (
		isImported &&
		!isAllowListedVariable({
			allowList: functionAllowList,
			variable,
		}) &&
		!isAllowListedVariable({ allowList: keysAllowList, variable })
	);
};

const checkIdentifier = (
	identifier: ESTree.Identifier,
	context: Rule.RuleContext,
	functionAllowList: AllowList,
	keysAllowList: AllowList,
) => {
	const { parent } = identifier as Rule.Node;

	// Type references and `typeof` queries are erased at runtime and are not
	// imported style values. Runtime expressions wrapped by `as` or `satisfies`
	// must still be checked.
	// Qualified names (e.g. `typeof Tokens.COLOR_TEXT` or `Theme.Colors`) nest the
	// identifier inside one or more `TSQualifiedName` nodes, so walk up through them
	// to find the enclosing type node.
	let typeContext: { type?: string; parent?: unknown } | undefined = parent as {
		type?: string;
		parent?: unknown;
	};
	while (typeContext && typeContext.type === 'TSQualifiedName') {
		typeContext = typeContext.parent as { type?: string; parent?: unknown } | undefined;
	}
	if (
		typeContext &&
		(typeContext.type === 'TSTypeReference' || typeContext.type === 'TSTypeQuery')
	) {
		return;
	}

	// Even though `member` in `object.member` is syntactically an identifier,
	// it should be ignored as `.member` is syntax sugar for `['member']` here.
	// We should still lint `object[member]` (when `parent.computed` === true)
	if (parent.type === 'MemberExpression' && identifier === parent.property && !parent.computed) {
		return;
	}

	// Even though `key` in `{ key: 'value' }` is syntactically an identifier,
	// it should be ignored as `key` is syntax sugar for `'key'` here.
	// We should still lint `[key]` (when `parent.computed` === true)
	if (parent && parent.type === 'Property' && identifier === parent.key && !parent.computed) {
		return;
	}

	if (isIdentifierImported(identifier, context, functionAllowList, keysAllowList)) {
		context.report({
			node: identifier,
			messageId: 'no-imported-style-values',
		});
	}
};

const rule: Rule.RuleModule = createLintRule({
	meta: {
		name: 'no-imported-style-values',
		docs: {
			description: 'Disallows imports of style values',
			recommended: true,
			severity: 'error',
		},
		messages: {
			'no-imported-style-values':
				'Declare and use these styles in the same file. Share a component across files instead of importing css, cssMap, styled, keyframes or xcss values.',
		},
		type: 'problem',
		schema,
	},
	file: (context) => {
		const { text } = getSourceCode(context);
		if (!text.includes('import')) {
			return false;
		}

		const importSources = getImportSources(context);
		const names = mayContainStyleImportText(text)
			? getSupportedImportNames(
					context,
					['css', 'cssMap', 'keyframes', 'styled', 'xcss'],
					importSources,
				)
			: EMPTY_IMPORT_NAMES;
		// Without style calls, only style, css and xcss attributes report, and JSX names cannot contain escapes
		if (
			names?.size === 0 &&
			(!text.includes('<') ||
				!text.includes('=') ||
				!text.includes('{') ||
				!/(?:^|[^\w$-])(?:style|x?css)(?:$|[^\w$-])/.test(text))
		) {
			return false;
		}

		const functionAllowList = getAllowedFunctionCalls(context.options);
		const keysAllowList = getAllowedDynamicKeys(context.options);

		const checkForIdentifiers = (node: ESTree.Node) => {
			const matches = esquery.match(node, IDENTIFIER_SELECTOR);

			for (const match of matches) {
				if (match.type === 'Identifier') {
					checkIdentifier(match, context, functionAllowList, keysAllowList);
				}
			}
		};

		const isValidCx = (jsxAttribute: ESTree.JSXAttribute, identifier: ESTree.Identifier) => {
			/**
			 * We don't want to allow `cx` for `css` (or `style`)
			 */
			if (jsxAttribute.name.name !== 'xcss') {
				return false;
			}

			/**
			 * Allow `xcss={cx(...)}` through type-only wrappers, but not runtime wrappers.
			 */

			const jsxExpression = jsxAttribute.value;
			if (jsxExpression?.type !== 'JSXExpressionContainer') {
				return false;
			}

			let callExpression: ESTree.Node = jsxExpression.expression;
			while (isTypeWrapper(callExpression)) {
				// ESTree does not model TypeScript wrappers; each has an expression child.
				callExpression = (callExpression as ESTree.Node & { expression: ESTree.Node }).expression;
			}
			if (callExpression?.type !== 'CallExpression') {
				return false;
			}

			if (callExpression.callee !== identifier) {
				return false;
			}

			return isCxFunction(identifier, getScope(context, identifier).references, importSources);
		};

		return {
			importSources,
			names,
			checkForIdentifiers,
			isValidCx,
			functionAllowList,
			keysAllowList,
		};
	},
	visit: {
		// Checking css/cssMap/keyframes/styled/xcss calls
		CallExpression: (
			node: CallExpression & Rule.NodeParentExtension,
			{ importSources, names, checkForIdentifiers },
			context,
		) => {
			if (!isSupportedImportName(names, node.callee)) {
				return;
			}

			const { references } = getScope(context, node);

			if (!hasStyleObjectArguments(node.callee, references, importSources)) {
				return;
			}
			node.arguments.forEach(checkForIdentifiers);
		},
		JSXAttribute: (
			jsxAttribute: ESTree.Node,
			{ isValidCx, functionAllowList, keysAllowList },
			context,
		) => {
			if (
				jsxAttribute.type !== 'JSXAttribute' ||
				jsxAttribute.name.type !== 'JSXIdentifier' ||
				!/^(style|css|xcss)$/.test(jsxAttribute.name.name)
			) {
				return;
			}

			estraverse.traverse(jsxAttribute, {
				fallback(node) {
					// estraverse does not know about nodes not in the ESTree standard.
					// This includes JSX nodes, so we must provide a fallback method to handle them.
					// Using `fallback: 'iteration'` can cause cycles because it will iterate
					// over the `parent` attribute on JSX nodes.
					return Object.keys(node).filter((key) => key !== 'parent');
				},
				enter(node, parent) {
					// Ignore type contexts
					// Cast required because ESTree is not aware of TypeScript nodes
					if ((node.type as AST_NODE_TYPES) === 'TSTypeReference') {
						return estraverse.VisitorOption.Skip;
					}

					// Ignore conditions of ternary expressions
					if (parent?.type === 'ConditionalExpression' && node === parent.test) {
						return estraverse.VisitorOption.Skip;
					}

					// Ignore LHS of logical expressions (&&, ||)
					if (parent?.type === 'LogicalExpression' && node === parent.left) {
						return estraverse.VisitorOption.Skip;
					}

					if (node.type !== 'Identifier') {
						return;
					}

					if (isValidCx(jsxAttribute, node)) {
						return;
					}

					checkIdentifier(node, context, functionAllowList, keysAllowList);
				},
			});
		},
	},
});

export default rule;
