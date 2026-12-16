export function extractBetweenParentheses(value: string): string {
	const match = value.match(/\((.*?)\)/);
	// @ts-expect-error - FUN-1770 TS2322: noUncheckedIndexedAccess diagnostics at this line
	return match ? match[1] : '';
}
