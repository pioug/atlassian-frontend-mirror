/**
 * Returns the item at `index`, and throws when the array has no item there.
 * Use it in tests in place of a `!` or a `@ts-expect-error` on an indexed read.
 */
export function itemAt<T>(array: readonly T[], index: number): T {
	const item = array[index];
	if (item === undefined) {
		throw new Error(`Expected an item at index ${index}, but the array has ${array.length} items`);
	}
	return item;
}

/**
 * Returns `value`, and throws when it is `null` or `undefined`.
 * Use it in tests in place of a `!` on a value that the test needs.
 */
export function required<T>(value: T | null | undefined, name: string): T {
	if (value === null || value === undefined) {
		throw new Error(`Expected ${name}`);
	}
	return value;
}
