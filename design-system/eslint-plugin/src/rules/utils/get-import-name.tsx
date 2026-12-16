import type { Scope } from 'eslint';
import { isNodeOfType } from 'eslint-codemod-utils';

export const getImportName = (
	scope: Scope.Scope,
	packageName: string,
	componentName: string,
): string | null => {
	let traversingScope: Scope.Scope | null = scope;

	let matchedVariable: Scope.Variable | undefined;
	while (traversingScope && traversingScope.type !== 'global') {
		matchedVariable = traversingScope.variables.find((variable: Scope.Variable) => {
			// @ts-expect-error - FUN-1770 TS2322: noUncheckedIndexedAccess diagnostics at this line
			const def: Scope.Definition = variable.defs?.[0];

			if (
				!def ||
				!def.node ||
				!isNodeOfType(def.node, 'ImportSpecifier') ||
				!def.parent ||
				!isNodeOfType(def.parent, 'ImportDeclaration')
			) {
				return;
			}

			return (
				def.parent.source.value === packageName &&
				'name' in def.node.imported &&
				def.node.imported.name === componentName
			);
		});

		if (matchedVariable) {
			break;
		}

		traversingScope = traversingScope.upper;
	}

	if (!matchedVariable) {
		return null;
	}
	// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
	return matchedVariable.defs[0].node.local.name;
};
