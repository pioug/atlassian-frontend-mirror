import { isDirectColumnKey } from './rollback-columns';

/**
 * Fills retained direct-column slots in picker order, keeps hidden nested columns in place,
 * and appends any remaining direct columns. For example, [a, nested, b] with [b, a]
 * becomes [b, nested, a].
 */
export const restoreHiddenNestedColumns = (savedKeys: string[], directKeys: string[]): string[] => {
	const retainedDirectKeys = new Set(directKeys);
	const result: string[] = [];
	let nextDirectIndex = 0;
	for (const key of savedKeys) {
		if (!isDirectColumnKey(key)) {
			result.push(key);
		} else if (retainedDirectKeys.has(key)) {
			// @ts-expect-error - TS2345 - Value may be undefined.
			result.push(directKeys[nextDirectIndex]);
			nextDirectIndex++;
		}
	}
	return [...result, ...directKeys.slice(nextDirectIndex)];
};
