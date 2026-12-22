import type { Rule } from 'eslint';
import type { JSXAttribute } from 'estree-jsx';

import { getScope, getSourceCode } from '@atlaskit/eslint-utils/context-compat';
import { getSupportedImportNames } from '@atlaskit/eslint-utils/get-supported-import-names';
import { CSS_IN_JS_IMPORTS, isCxFunction } from '@atlaskit/eslint-utils/is-supported-import';

import { createLintRule } from '../utils/create-rule';

const IMPORT_SOURCES = [CSS_IN_JS_IMPORTS.compiled, CSS_IN_JS_IMPORTS.atlaskitCss];

function getParentJSXAttribute(node: Rule.Node): JSXAttribute | null {
	let parent: Rule.Node | null = node.parent;

	while (parent && parent.type !== 'JSXAttribute') {
		parent = parent.parent;
	}

	if (parent && parent.type === 'JSXAttribute') {
		return parent;
	}

	return null;
}

const rule: Rule.RuleModule = createLintRule({
	meta: {
		name: 'local-cx-xcss',
		docs: {
			description:
				'Ensures the cx() function, which is part of the XCSS API, is only used within the xcss prop. This aids tracking what styles are applied to a jsx element.',
			recommended: true,
			severity: 'error',
		},
		messages: {
			'local-cx-xcss':
				'Call cx() directly inside the xcss prop, for example xcss={cx(styles.base, active && styles.active)}, instead of storing its result elsewhere.',
		},
		type: 'problem',
	},
	file: (context) => {
		const { text } = getSourceCode(context);
		if (!text.includes('import') || (!text.includes('cx') && !text.includes('\\u'))) {
			return false;
		}
		let names: ReadonlySet<string> | undefined;
		let resolved = false;
		return {
			getNames: () => {
				if (!resolved) {
					names = getSupportedImportNames(context, ['cx'], IMPORT_SOURCES);
					resolved = true;
				}
				return names;
			},
		};
	},
	visit: {
		CallExpression: (node, { getNames }, context) => {
			if (node.callee.type !== 'Identifier' || node.callee.name !== 'cx') {
				return;
			}

			const names = getNames();
			if (names && !names.has('cx')) {
				return;
			}

			if (isCxFunction(node.callee, getScope(context, node).references, IMPORT_SOURCES)) {
				const parentJSXAttribute = getParentJSXAttribute(node);
				const propName = parentJSXAttribute?.name.name.toString();

				if (propName && /[xX]css$/.test(propName)) {
					return;
				}

				context.report({
					node,
					messageId: 'local-cx-xcss',
				});
			}
		},
	},
});

export default rule;
