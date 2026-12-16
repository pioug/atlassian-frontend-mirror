export function extractCssVarName(prop: string): string {
	// @ts-expect-error - FUN-1770 TS2322: noUncheckedIndexedAccess diagnostics at this line
	return prop.substring(prop.indexOf('(') + 1).split(/\,|\)/)[0];
}
