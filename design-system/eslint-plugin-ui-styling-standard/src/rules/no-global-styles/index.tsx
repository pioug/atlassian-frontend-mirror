import type { Rule } from 'eslint';
import type * as ESTree from 'eslint-codemod-utils';

import { getSourceCode } from '@atlaskit/eslint-utils/context-compat';

import { createLintRule } from '../utils/create-rule';
import { mayContainEscapedImportSource } from '../utils/may-contain-escaped-import-source';

const restrictedFileTypes = ['.css', '.less', '.sass', '.scss'];

const restrictedImports = {
	'@emotion/core': ['Global'],
	'@emotion/react': ['Global'],
	'styled-components': ['createGlobalStyle', 'injectGlobal'],
};

const RESTRICTED_IMPORT_SOURCES = Object.keys(restrictedImports);

type RestrictedImportSource = keyof typeof restrictedImports;
function isRestrictedImportSource(importSource: string): importSource is RestrictedImportSource {
	return importSource in restrictedImports;
}

function checkFileType(context: Rule.RuleContext, node: ESTree.ImportDeclaration) {
	const importSource = node.source.value as string;
	if (restrictedFileTypes.some((suffix) => importSource.endsWith(suffix))) {
		context.report({
			node: node.source,
			messageId: 'no-css-modules',
		});
	}
}

function checkImports(context: Rule.RuleContext, node: ESTree.ImportDeclaration) {
	const importSource = node.source.value as string;
	if (!isRestrictedImportSource(importSource)) {
		return;
	}

	for (const importName of restrictedImports[importSource]) {
		const specifier = node.specifiers
			.filter(isImportSpecifier)
			.find((specifier) => 'name' in specifier.imported && specifier.imported.name === importName);

		if (specifier) {
			context.report({
				node: specifier,
				messageId: 'no-global-styles',
			});
		}
	}
}

const rule: import('eslint').Rule.RuleModule = createLintRule({
	meta: {
		name: 'no-global-styles',
		docs: {
			description: 'Prevents global styles through CSS-in-JS or CSS module imports',
			recommended: true,
			severity: 'error',
		},
		messages: {
			'no-global-styles':
				'Move global declarations into local cssMap() or css() styles on their owning elements. Use @atlaskit/css-reset only for the supported global reset.',
			'no-css-modules':
				'Replace the CSS-file import with local cssMap() or css() declarations from @atlaskit/css and apply them on the owning elements; preserve the imported styles during migration.',
		},
		type: 'problem',
	},
	file: (context) => {
		const { text } = getSourceCode(context);
		if (text.includes('<') && text.includes('style')) {
			return {};
		}

		if (!text.includes('import')) {
			return false;
		}

		return (
			(text.includes('.css') ||
				text.includes('.less') ||
				text.includes('.sass') ||
				text.includes('.scss') ||
				RESTRICTED_IMPORT_SOURCES.some((source) => text.includes(source)) ||
				mayContainEscapedImportSource(text)) &&
			{}
		);
	},
	visit: {
		ImportDeclaration: (node: ESTree.ImportDeclaration, _state, context) => {
			checkFileType(context, node);
			checkImports(context, node);
		},
		JSXOpeningElement: (node: ESTree.Node, _state, context) => {
			if (
				node.type === 'JSXOpeningElement' &&
				node.name.type === 'JSXIdentifier' &&
				node.name.name === 'style'
			) {
				context.report({
					node,
					messageId: 'no-global-styles',
				});
			}
		},
	},
});

export default rule;

function isImportSpecifier(node: ESTree.Node): node is ESTree.ImportSpecifier {
	return node.type === 'ImportSpecifier';
}
