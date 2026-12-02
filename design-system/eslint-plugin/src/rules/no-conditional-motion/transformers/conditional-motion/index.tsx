/* eslint-disable @repo/internal/react/require-jsdoc */

import type { Rule } from 'eslint';
import { isNodeOfType, type JSXIdentifier } from 'eslint-codemod-utils';

const messageId = 'noConditionalMotion';

type Ref = { node: JSXIdentifier };
type Check = { success: true; ref: Ref } | { success: false; ref: undefined };

export const NoConditionalMotion = {
	lint(node: Rule.Node, { context }: { context: Rule.RuleContext }): void {
		const { success, ref } = NoConditionalMotion._check(node);
		if (!success) {
			return;
		}
		NoConditionalMotion._report(ref, context);
	},

	_check(node: Rule.Node): Check {
		if (!isNodeOfType(node, 'JSXIdentifier')) {
			return { success: false, ref: undefined };
		}

		if (node.name !== 'Motion') {
			return { success: false, ref: undefined };
		}

		return { success: true, ref: { node } };
	},

	_report(ref: Ref, context: Rule.RuleContext): void {
		context.report({ node: ref.node, messageId });
	},
};
