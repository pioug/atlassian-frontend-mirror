export const hash = (str: string): string => {
	let hash = 0;
	for (let i = 0; i < str.length; i++) {
		const char = str.charCodeAt(i);
		hash = (hash << 5) - hash + char;
		hash &= hash; // Convert to 32bit integer
	}
	// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
	return new Uint32Array([hash])[0].toString(36);
};
