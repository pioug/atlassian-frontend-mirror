import type { SourceCode } from 'eslint';
import type * as ESTree from 'eslint-codemod-utils';

import { mayContainStyleImportText } from './may-contain-style-import-text';

export type StyleFunctionName = 'css' | 'cssMap' | 'keyframes' | 'styled' | 'xcss';

export type StyleImport = {
	importSource: string;
	specifier: ESTree.ImportDeclaration['specifiers'][number];
	styleFunction: StyleFunctionName;
};

const styleFunctionNames = new Set<StyleFunctionName>([
	'css',
	'cssMap',
	'keyframes',
	'styled',
	'xcss',
]);
const defaultStyledImportSources = new Set(['@emotion/styled', 'styled' + '-components']);
const EMPTY_STYLE_IMPORTS: readonly StyleImport[] = [];
const styleImportsBySourceCode = new WeakMap<object, readonly StyleImport[]>();

/**
 * Collects top-level style function import specifiers once per file without touching
 * `sourceCode.scopeManager`.
 */
export function getStyleImports(sourceCode: SourceCode): readonly StyleImport[] {
	let styleImports = styleImportsBySourceCode.get(sourceCode);

	if (!styleImports) {
		styleImports = collectStyleImports(sourceCode);
		styleImportsBySourceCode.set(sourceCode, styleImports);
	}

	return styleImports;
}

function collectStyleImports(sourceCode: SourceCode): readonly StyleImport[] {
	if (!mayContainStyleImportText(sourceCode.text)) {
		return EMPTY_STYLE_IMPORTS;
	}

	let styleImports: StyleImport[] | undefined;

	for (const statement of sourceCode.ast.body) {
		if (statement.type !== 'ImportDeclaration' || typeof statement.source.value !== 'string') {
			continue;
		}

		const importSource = statement.source.value;
		for (const specifier of statement.specifiers) {
			const styleFunction = getStyleFunctionFromSpecifier(specifier, importSource);
			if (!styleFunction) {
				continue;
			}

			if (!styleImports) {
				styleImports = [];
			}
			styleImports.push({ importSource, specifier, styleFunction });
		}
	}

	return styleImports ?? EMPTY_STYLE_IMPORTS;
}

function getStyleFunctionFromSpecifier(
	specifier: ESTree.ImportDeclaration['specifiers'][number],
	importSource: string,
): StyleFunctionName | null {
	if (
		specifier.type === 'ImportSpecifier' &&
		specifier.imported.type === 'Identifier' &&
		styleFunctionNames.has(specifier.imported.name as StyleFunctionName)
	) {
		return specifier.imported.name as StyleFunctionName;
	}

	if (specifier.type !== 'ImportDefaultSpecifier') {
		return null;
	}

	if (defaultStyledImportSources.has(importSource)) {
		return 'styled';
	}

	if (styleFunctionNames.has(specifier.local.name as StyleFunctionName)) {
		return specifier.local.name as StyleFunctionName;
	}

	return null;
}
