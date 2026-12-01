/* eslint-disable @repo/internal/react/require-jsdoc */

import type { Rule } from 'eslint';
import {
	type ImportDefaultSpecifier,
	type ImportSpecifier,
	isNodeOfType,
} from 'eslint-codemod-utils';

const messageId = 'noLegacyMotionComponents';

const legacyComponents = ['FadeIn', 'SlideIn', 'ZoomIn', 'ShrinkOut'];

type Ref = { node: ImportSpecifier | ImportDefaultSpecifier };
type Check = { success: true; ref: Ref } | { success: false; ref: undefined };

export const NoLegacyMotionComponents = {
	lint(node: Rule.Node, { context }: { context: Rule.RuleContext }): void {
		const { success, ref } = NoLegacyMotionComponents._check(node);
		if (!success) {
			return;
		}
		NoLegacyMotionComponents._report(ref, context);
	},

	_check(node: Rule.Node): Check {
		if (isNodeOfType(node, 'ImportSpecifier')) {
			if (!isNodeOfType(node.imported, 'Identifier')) {
				return { success: false, ref: undefined };
			}

			if (!legacyComponents.includes(node.imported.name)) {
				return { success: false, ref: undefined };
			}

			if (!isMotionImport(node)) {
				return { success: false, ref: undefined };
			}

			return { success: true, ref: { node } };
		}

		if (!isNodeOfType(node, 'ImportDefaultSpecifier')) {
			return { success: false, ref: undefined };
		}

		if (!legacyComponents.includes(node.local.name)) {
			return { success: false, ref: undefined };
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
