// convert line-height to lineHeight
export const convertHyphenatedNameToCamelCase = (prop: string): string => {
	// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
	return prop.replace(/-./g, (m) => m[1].toUpperCase());
};
