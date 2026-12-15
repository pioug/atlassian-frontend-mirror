/**
 * Whether a table cell's `colwidth` is set to something other than an array of finite numbers.
 * ProseMirror does not type-check attributes, so such values can reach the document.
 * @param colwidth - The cell's `colwidth` attribute
 * @example
 * ```ts
 * hasInvalidColwidth([200]); // false
 * hasInvalidColwidth(null); // false
 * hasInvalidColwidth('200'); // true
 * ```
 * @returns boolean
 */
export function hasInvalidColwidth(colwidth: unknown): boolean {
	if (colwidth === null || colwidth === undefined) {
		return false;
	}
	return !Array.isArray(colwidth) || !colwidth.every((width) => Number.isFinite(width));
}
