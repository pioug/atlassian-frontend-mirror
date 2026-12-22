import type { Rule, SourceCode } from 'eslint';
import type * as ESTree from 'eslint-codemod-utils';

import { getSourceCode } from '@atlaskit/eslint-utils/context-compat';

import { getStyleImports, type StyleFunctionName } from './style-imports';

export type StyleCall = {
	importSource: string;
	node: ESTree.CallExpression;
	styleFunction: StyleFunctionName;
};

const EMPTY_STYLE_CALLS: readonly StyleCall[] = [];
const styleCallsBySourceCode = new WeakMap<object, readonly StyleCall[]>();

/**
 * Visit imported style calls without resolving every CallExpression against its current scope.
 *
 * ESLint has already linked import bindings to all of their references. Building this index once
 * per source file makes each styling rule proportional to the number of style calls instead of the
 * number of all calls in the file.
 */
export function getStyleCalls(context: Rule.RuleContext): readonly StyleCall[] {
	const sourceCode = getSourceCode(context);
	let styleCalls = styleCallsBySourceCode.get(sourceCode);

	if (!styleCalls) {
		styleCalls = buildStyleCallIndex(sourceCode);
		styleCallsBySourceCode.set(sourceCode, styleCalls);
	}

	return styleCalls;
}

function buildStyleCallIndex(sourceCode: SourceCode): readonly StyleCall[] {
	const styleImports = getStyleImports(sourceCode);
	if (styleImports.length === 0) {
		return EMPTY_STYLE_CALLS;
	}

	const { scopeManager } = sourceCode;
	if (!scopeManager) {
		return EMPTY_STYLE_CALLS;
	}

	const styleCalls: StyleCall[] = [];
	const seenCalls = new Set<ESTree.CallExpression>();

	for (const { importSource, specifier, styleFunction } of styleImports) {
		const [variable] = scopeManager.getDeclaredVariables(specifier);
		if (!variable) {
			continue;
		}

		for (const reference of variable.references) {
			const call = getStyleCall(
				reference.identifier as ESTree.Identifier & Rule.NodeParentExtension,
				styleFunction,
			);
			if (!call || seenCalls.has(call)) {
				continue;
			}

			seenCalls.add(call);
			styleCalls.push({ importSource, node: call, styleFunction });
		}
	}

	return styleCalls;
}

function getStyleCall(
	identifier: ESTree.Identifier & Rule.NodeParentExtension,
	styleFunction: StyleFunctionName,
): ESTree.CallExpression | null {
	let callee: ESTree.Node & Rule.NodeParentExtension = identifier;
	let parent = callee.parent;

	while (parent?.type === 'MemberExpression' && parent.object === callee) {
		callee = parent as ESTree.MemberExpression & Rule.NodeParentExtension;
		parent = callee.parent;
	}

	if (parent?.type !== 'CallExpression' || parent.callee !== callee) {
		return null;
	}

	if (
		styleFunction === 'styled' &&
		parent.parent?.type === 'CallExpression' &&
		parent.parent.callee === parent
	) {
		return parent.parent;
	}

	return parent;
}
