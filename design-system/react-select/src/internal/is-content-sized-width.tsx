const intrinsicKeyword = /^\s*(min|max|fit)-content\b/;

/**
 * Whether a consumer menu size asks the menu to size to its content: an
 * intrinsic keyword such as `'max-content'`, `'fit-content'` or
 * `'fit-content(20rem)'`. A custom property such as `var(--content-width)` is not one.
 */
export function isContentSizedWidth(width: unknown): boolean {
	return typeof width === 'string' && intrinsicKeyword.test(width);
}
