import type { Rule } from 'eslint';
import type { ImportDeclaration } from 'estree';

import { getSourceCode } from './get-source-code';

// Whether the file may import a binding from a declaration that isMatch accepts, which module and namespace declarations always may since they can hold imports below the top level
export const hasImportDeclaration = (
	context: Rule.RuleContext,
	isMatch: (declaration: ImportDeclaration) => boolean,
): boolean =>
	getSourceCode(context).ast.body.some(
		(node) =>
			String(node.type) === 'TSModuleDeclaration' ||
			(node.type === 'ExportNamedDeclaration' &&
				String(node.declaration?.type) === 'TSModuleDeclaration') ||
			(node.type === 'ImportDeclaration' && isMatch(node)),
	);
