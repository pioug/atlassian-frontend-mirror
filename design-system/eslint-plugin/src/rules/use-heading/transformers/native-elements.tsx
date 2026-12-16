import type { Rule } from 'eslint';
import {
	isNodeOfType,
	type JSXElement,
	type JSXIdentifier,
	type JSXOpeningElement,
} from 'eslint-codemod-utils';

import { JSXElementHelper } from '../../../ast-nodes/jsx-element-helper';
import { Root } from '../../../ast-nodes/root';
import { allowedAttrs } from './allowed-attrs';
import type { MetaData } from './common';
import { updateTestIdAttributeFix } from './update-test-id-attribute-fix';

type ValidTags = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';

const tagSizeMap: Record<ValidTags, string> = {
	h1: 'xlarge',
	h2: 'large',
	h3: 'medium',
	h4: 'small',
	h5: 'xsmall',
	h6: 'xxsmall',
};

interface ValidHeadingElement extends JSXElement {
	parent: Rule.Node;
	openingElement: {
		name: JSXIdentifier & { name: ValidTags };
	} & JSXOpeningElement;
}

type CheckResult = { success: boolean; autoFixable?: boolean };

export const NativeElements = {
	lint(node: Rule.Node, { context, config }: MetaData): void {
		// Check whether all criteria needed to make a transformation are met
		const { success, autoFixable } = NativeElements._check(node, { context, config });
		if (success && autoFixable) {
			const fix = NativeElements._fix(node as ValidHeadingElement, { context, config });
			context.report({
				node,
				messageId: 'preferHeading',
				...(config.enableUnsafeAutofix
					? { fix }
					: { suggest: [{ desc: `Convert to Heading`, fix }] }),
			});
		} else if (success && config.enableUnsafeReport) {
			context.report({ node, messageId: 'preferHeading' });
		}
	},

	_check(node: Rule.Node, { config }: MetaData): CheckResult {
		if (!config.patterns.includes('native-elements')) {
			return { success: false };
		}

		if (!isNodeOfType(node, 'JSXElement')) {
			return { success: false };
		}

		if (!node.children.length) {
			return { success: false };
		}

		const elementName = JSXElementHelper.getName(node);
		if (!Object.keys(tagSizeMap).includes(elementName)) {
			return { success: false };
		}

		if (!node.parent) {
			return { success: true, autoFixable: false };
		}

		// Element has to be first element of its siblings
		if (!(isNodeOfType(node.parent, 'JSXElement') || isNodeOfType(node.parent, 'JSXFragment'))) {
			return { success: true, autoFixable: false };
		}
		const siblings = JSXElementHelper.getChildren(node.parent);
		if (siblings.length > 1) {
			// Only report if element is first child element
			if (
				// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
				siblings[0].range?.[0] !== node.range?.[0] ||
				// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
				siblings[0].range?.[1] !== node.range?.[1]
			) {
				return { success: true, autoFixable: false };
			}
		}

		if (!JSXElementHelper.hasAllowedAttrsOnly(node, allowedAttrs)) {
			return { success: true, autoFixable: false };
		}

		return { success: true, autoFixable: true };
	},

	_fix(node: ValidHeadingElement, { context }: MetaData): Rule.ReportFixer {
		return (fixer) => {
			// change to default import
			const importFix = Root.upsertDefaultImportDeclaration(
				{
					module: '@atlaskit/heading',
					localName: 'Heading',
				},
				context,
				fixer,
			);

			const elementName = JSXElementHelper.getName(node) as ValidTags;
			const elementNameFixes = JSXElementHelper.updateName(node, 'Heading', fixer);
			const size = tagSizeMap[elementName];
			const asAttributeFix = JSXElementHelper.addAttribute(node, 'size', size, fixer);
			const testAttributeFix = updateTestIdAttributeFix(node, fixer);

			return [importFix, ...elementNameFixes, asAttributeFix, testAttributeFix].filter(
				(fix): fix is Rule.Fix => Boolean(fix),
			); // Some of the transformers can return arrays with undefined, so filter them out
		};
	},
};
