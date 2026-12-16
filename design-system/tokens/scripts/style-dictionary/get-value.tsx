import { type Dictionary, type TransformedToken } from 'style-dictionary';

/**
 * Safely retrieves token values, accounting for the possibility for
 * token references/aliases
 */
export function getValue(dictionary: Dictionary, token: TransformedToken): any {
	// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
	return dictionary.usesReference(token) ? dictionary.getReferences(token)[0].value : token.value;
}
