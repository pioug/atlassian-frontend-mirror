/* eslint-disable @repo/internal/react/require-jsdoc */

import type { Rule } from 'eslint';
import {
	type ImportDefaultSpecifier,
	type ImportSpecifier,
	isNodeOfType,
} from 'eslint-codemod-utils';

const messageId = 'noExitingPersistence';

type Ref = { node: ImportSpecifier | ImportDefaultSpecifier };
type Check = { success: true; ref: Ref } | { success: false; ref: undefined };

export const NoExitingPersistence = {
	lint(node: Rule.Node, { context }: { context: Rule.RuleContext }): void {
		const { success, ref } = NoExitingPersistence._check(node);
		if (!success) {
			return;
		}
		NoExitingPersistence._report(ref, context);
	},

	_check(node: Rule.Node): Check {
		if (isNodeOfType(node, 'ImportSpecifier')) {
			if (!isNodeOfType(node.imported, 'Identifier')) {
				return { success: false, ref: undefined };
			}

			if (node.imported.name !== 'ExitingPersistence') {
				if (node.imported.name !== 'useExitingPersistence') {
					return { success: false, ref: undefined };
				}
			}

			if (!isMotionImport(node)) {
				return { success: false, ref: undefined };
			}

			return { success: true, ref: { node } };
		}

		if (!isNodeOfType(node, 'ImportDefaultSpecifier')) {
			return { success: false, ref: undefined };
		}

		if (node.local.name !== 'ExitingPersistence') {
			if (node.local.name !== 'useExitingPersistence') {
				return { success: false, ref: undefined };
			}
		}

		if (!isMotionImport(node)) {
			return { success: false, ref: undefined };
		}

		return { success: true, ref: { node } };
	},

	_report(ref: Ref, context: Rule.RuleContext): void {
		context.report({ node: ref.node, messageId });
	},
};

function isMotionImport(node: Rule.Node): boolean {
	const declaration = node.parent;
	if (!declaration || !isNodeOfType(declaration, 'ImportDeclaration')) {
		return false;
	}

	if (!isNodeOfType(declaration.source, 'Literal')) {
		return false;
	}

	if (typeof declaration.source.value !== 'string') {
		return false;
	}

	if (!declaration.source.value.startsWith('@atlaskit/motion')) {
		return false;
	}

	return true;
}
