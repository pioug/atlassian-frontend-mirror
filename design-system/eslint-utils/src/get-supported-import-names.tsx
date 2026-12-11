import type { Rule } from 'eslint';

import { CSS_IN_JS_IMPORTS } from './css-in-js-imports';
import { getSourceCode } from './get-source-code';
import { hasImportDeclaration } from './has-import-declaration';
import type { ImportSource } from './is-supported-import';
import { isSupportedSpecifier } from './is-supported-specifier';

// The local names of the imports that a checker such as isCss or isStyled could match for functionNames, or undefined when module declarations could hold more, so rules can skip scope analysis for other callees
export const getSupportedImportNames = (
	context: Rule.RuleContext,
	functionNames: readonly string[],
	importSources: ImportSource[],
): ReadonlySet<string> | undefined => {
	const { text } = getSourceCode(context);
	// A matching import names one of functionNames, or for styled a source containing it, unless an escape spells it, so checking the text first avoids reading the AST
	if (!text.includes('\\') && functionNames.every((functionName) => !text.includes(functionName))) {
		return new Set();
	}

	return hasImportDeclaration(context, () => false)
		? undefined
		: new Set(
				getSourceCode(context).ast.body.flatMap((node) =>
					node.type === 'ImportDeclaration'
						? node.specifiers
								.filter((specifier) =>
									functionNames.some((functionName) =>
										isSupportedSpecifier(
											specifier,
											node.source.value,
											functionName,
											importSources,
											functionName === 'styled'
												? [CSS_IN_JS_IMPORTS.emotionStyled, CSS_IN_JS_IMPORTS.styledComponents]
												: [],
										),
									),
								)
								.map((specifier) => specifier.local.name)
						: [],
				),
			);
};
