import type { ImportDeclaration } from 'estree';

import type { ImportSource } from './is-supported-import';

// Whether specifier imports functionName from one of importSources, as the isCss and isStyled checkers match it
export const isSupportedSpecifier = (
	specifier: ImportDeclaration['specifiers'][number],
	source: ImportDeclaration['source']['value'],
	functionName: string,
	importSources: ImportSource[],
	defaultFromImportSources: ImportSource[],
): boolean => {
	if (typeof source !== 'string' || !importSources.includes(source)) {
		return false;
	}

	const isNamedImport =
		specifier.type === 'ImportSpecifier' &&
		specifier.imported.type === 'Identifier' &&
		specifier.imported.name === functionName;
	const isDefaultImportMatchingLocal =
		specifier.type === 'ImportDefaultSpecifier' && specifier.local.name === functionName;
	const isKnownDefaultImport =
		specifier.type === 'ImportDefaultSpecifier' && defaultFromImportSources.includes(source);

	return isNamedImport || isDefaultImportMatchingLocal || isKnownDefaultImport;
};
