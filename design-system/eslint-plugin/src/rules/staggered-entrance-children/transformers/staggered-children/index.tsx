/* eslint-disable @repo/internal/react/require-jsdoc */

import type { Rule } from 'eslint';
import {
	type ArrowFunctionExpression,
	type FunctionExpression,
	isNodeOfType,
} from 'eslint-codemod-utils';

import { JSXElementHelper } from '../../../../ast-nodes/jsx-element';

const messageId = 'staggeredEntranceChildren';

type Ref = { node: Rule.Node };
type Check = { success: true; ref: Ref } | { success: false; ref: undefined };

export const StaggeredEntranceChildren = {
	lint(node: Rule.Node, { context }: { context: Rule.RuleContext }): void {
		const { success, ref } = StaggeredEntranceChildren._check(node);
		if (!success) {
			return;
		}
		StaggeredEntranceChildren._report(ref, context);
	},

	_check(node: Rule.Node): Check {
		if (isNodeOfType(node, 'JSXElement')) {
			if (JSXElementHelper.getName(node) === 'Motion') {
				return { success: false, ref: undefined };
			}
			return { success: true, ref: { node } };
		}

		if (!isNodeOfType(node, 'JSXExpressionContainer')) {
			return { success: false, ref: undefined };
		}

		const expression = node.expression;
		if (!isNodeOfType(expression, 'CallExpression')) {
			return { success: false, ref: undefined };
		}

		if (!isNodeOfType(expression.callee, 'MemberExpression')) {
			return { success: false, ref: undefined };
		}

		if (!isNodeOfType(expression.callee.property, 'Identifier')) {
			return { success: false, ref: undefined };
		}

		if (expression.callee.property.name !== 'map') {
			return { success: false, ref: undefined };
		}

		const callback = expression.arguments[0];
		if (!callback) {
			return { success: false, ref: undefined };
		}

		let fn: ArrowFunctionExpression | FunctionExpression | undefined;
		if (isNodeOfType(callback, 'ArrowFunctionExpression')) {
			fn = callback;
		}

		if (!fn && isNodeOfType(callback, 'FunctionExpression')) {
			fn = callback;
		}

		if (!fn) {
			return { success: false, ref: undefined };
		}

		const returned = callbackReturn(fn);
		if (!returned) {
			return { success: false, ref: undefined };
		}

		if (!isNodeOfType(returned, 'JSXElement')) {
			return { success: true, ref: { node: returned } };
		}

		if (JSXElementHelper.getName(returned) !== 'Motion') {
			return { success: true, ref: { node: returned } };
		}

		if (JSXElementHelper.getAttributeByName(returned, 'key')) {
			return { success: false, ref: undefined };
		}

		if (JSXElementHelper.containsSpreadAttributes(returned)) {
			return { success: false, ref: undefined };
		}

		return { success: true, ref: { node: returned } };
	},

	_report(ref: Ref, context: Rule.RuleContext): void {
		context.report({ node: ref.node, messageId });
	},
};

function callbackReturn(
	callback: ArrowFunctionExpression | FunctionExpression,
): Rule.Node | undefined {
	if (isNodeOfType(callback.body, 'JSXElement')) {
		return callback.body as Rule.Node;
	}

	if (isNodeOfType(callback.body, 'JSXFragment')) {
		return callback.body as Rule.Node;
	}

	if (!isNodeOfType(callback.body, 'BlockStatement')) {
		return undefined;
	}

	if (callback.body.body.length !== 1) {
		return undefined;
	}

	const statement = callback.body.body[0];
	if (!statement) {
		return undefined;
	}

	if (!isNodeOfType(statement, 'ReturnStatement')) {
		return undefined;
	}

	if (!statement.argument) {
		return undefined;
	}

	if (isNodeOfType(statement.argument, 'JSXElement')) {
		return statement.argument as Rule.Node;
	}

	if (isNodeOfType(statement.argument, 'JSXFragment')) {
		return statement.argument as Rule.Node;
	}

	return undefined;
}
