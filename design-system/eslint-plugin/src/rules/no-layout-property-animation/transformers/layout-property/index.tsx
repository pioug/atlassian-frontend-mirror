/* eslint-disable @repo/internal/react/require-jsdoc */

import type { Rule } from 'eslint';
import { isNodeOfType, type Property } from 'eslint-codemod-utils';

const messageId = 'noLayoutPropertyAnimation';

type Ref = { node: Property };
type Check = { success: true; ref: Ref } | { success: false; ref: undefined };

export const NoLayoutPropertyAnimation = {
	lint(node: Rule.Node, { context }: { context: Rule.RuleContext }): void {
		const { success, ref } = NoLayoutPropertyAnimation._check(node);
		if (!success) {
			return;
		}
		NoLayoutPropertyAnimation._report(ref, context);
	},

	_check(node: Rule.Node): Check {
		if (!isNodeOfType(node, 'Property')) {
			return { success: false, ref: undefined };
		}

		return { success: true, ref: { node } };
	},

	_report(ref: Ref, context: Rule.RuleContext): void {
		context.report({ node: ref.node, messageId });
	},
};
