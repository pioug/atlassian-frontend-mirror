/* eslint-disable @repo/internal/react/require-jsdoc */

import type { Rule } from 'eslint';
import { type ImportSpecifier, isNodeOfType } from 'eslint-codemod-utils';

const messageId = 'noSpotlightTransition';

type Ref = { node: ImportSpecifier };
type Check = { success: true; ref: Ref } | { success: false; ref: undefined };

export const NoSpotlightTransition = {
	lint(node: Rule.Node, { context }: { context: Rule.RuleContext }): void {
		const { success, ref } = NoSpotlightTransition._check(node);
		if (!success) {
			return;
		}

		NoSpotlightTransition._report(ref, context);
	},

	_check(node: Rule.Node): Check {
		if (!isNodeOfType(node, 'ImportSpecifier')) {
			return { success: false, ref: undefined };
		}

		return { success: true, ref: { node } };
	},

	_report(ref: Ref, context: Rule.RuleContext): void {
		context.report({ node: ref.node, messageId });
	},
};
