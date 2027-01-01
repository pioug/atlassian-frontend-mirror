import type { Rule } from 'eslint';
import { isNodeOfType } from 'eslint-codemod-utils';
import type { CallExpression } from 'estree';

import { getScope, getSourceCode } from '@atlaskit/eslint-utils/context-compat';
import { findVariable } from '@atlaskit/eslint-utils/find-variable';
import {
	CSS_IN_JS_IMPORTS,
	isCss,
	isCssMap,
	isImportedFrom,
} from '@atlaskit/eslint-utils/is-supported-import';

import { createLintRule } from '../utils/create-rule';

const COMPILED_IMPORTS = [CSS_IN_JS_IMPORTS.compiled, CSS_IN_JS_IMPORTS.atlaskitCss];
const isDocsImport = isImportedFrom('@atlaskit/docs');

function isCompiledStyleValue(node: Rule.Node, context: Rule.RuleContext): boolean {
	const isEntry = isNodeOfType(node, 'MemberExpression');
	const binding = isEntry ? node.object : node;
	const definition = isNodeOfType(binding, 'Identifier')
		? findVariable({ identifier: binding, sourceCode: getSourceCode(context) })?.defs[0]
		: undefined;
	const value =
		definition?.type === 'Variable' && definition.parent?.kind === 'const'
			? definition.node.init
			: binding;

	if (!value) {
		return false;
	}

	const callee = isNodeOfType(value, 'CallExpression')
		? value.callee
		: !isEntry && isNodeOfType(value, 'TaggedTemplateExpression')
			? value.tag
			: null;
	if (!callee) {
		return false;
	}

	const check = isEntry ? isCssMap : isCss;
	return check(
		callee as CallExpression['callee'],
		getScope(context, value).references,
		COMPILED_IMPORTS,
	);
}

const rule: Rule.RuleModule = createLintRule({
	meta: {
		name: 'no-unsupported-compiled-style-usage',
		docs: {
			description:
				'Reports Compiled style values passed to JSX props and docs templates that cannot apply them.',
			removeFromPresets: true,
		},
		messages: {
			'unsupported-style-usage':
				'Apply Compiled styles with the css prop or a supported xcss prop on a component.',
		},
		type: 'problem',
	},
	create(context) {
		const { text } = getSourceCode(context);
		if (COMPILED_IMPORTS.every((source) => !text.includes(source))) {
			return {};
		}

		function reportValue(node: Rule.Node) {
			if (isCompiledStyleValue(node, context)) {
				context.report({ node, messageId: 'unsupported-style-usage' });
			}
		}

		return {
			JSXAttribute(node: Rule.Node) {
				if (
					!isNodeOfType(node, 'JSXAttribute') ||
					node.name.type !== 'JSXIdentifier' ||
					node.value?.type !== 'JSXExpressionContainer' ||
					!isNodeOfType(node.parent, 'JSXOpeningElement')
				) {
					return;
				}

				const prop = node.name.name;
				const element = node.parent.name;
				const isComponent =
					element.type === 'JSXMemberExpression' ||
					(element.type === 'JSXIdentifier' && /^[A-Z]/.test(element.name));
				if (prop === 'css' || (isComponent && (prop === 'xcss' || prop.endsWith('Xcss')))) {
					return;
				}

				reportValue(node.value.expression as Rule.Node);
			},
			TaggedTemplateExpression(node: Rule.Node) {
				if (
					isNodeOfType(node, 'TaggedTemplateExpression') &&
					isDocsImport(node.tag as CallExpression['callee'], getScope(context, node).references)
				) {
					node.quasi.expressions.forEach((value) => reportValue(value as Rule.Node));
				}
			},
		};
	},
});

export default rule;
