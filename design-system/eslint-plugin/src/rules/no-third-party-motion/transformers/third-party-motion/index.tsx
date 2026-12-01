/* eslint-disable @repo/internal/react/require-jsdoc */

import type { Rule } from 'eslint';
import { type ImportDeclaration, isNodeOfType } from 'eslint-codemod-utils';

const messageId = 'noThirdPartyMotion';

type Ref = { node: ImportDeclaration; specifier: string };
type Check = { success: true; ref: Ref } | { success: false; ref: undefined };

export const NoThirdPartyMotion = {
	lint(node: Rule.Node, { context }: { context: Rule.RuleContext }): void {
		const { success, ref } = NoThirdPartyMotion._check(node);

		if (!success) {
			return;
		}

		NoThirdPartyMotion._report(ref, context);
	},

	_check(node: Rule.Node): Check {
		if (!isNodeOfType(node, 'ImportDeclaration')) {
			return { success: false, ref: undefined };
		}

		if (!isNodeOfType(node.source, 'Literal')) {
			return { success: false, ref: undefined };
		}

		if (typeof node.source.value !== 'string') {
			return { success: false, ref: undefined };
		}

		return { success: true, ref: { node, specifier: node.source.value } };
	},

	_report(ref: Ref, context: Rule.RuleContext): void {
		context.report({
			node: ref.node,
			messageId,
			data: { specifier: ref.specifier },
		});
	},
};
