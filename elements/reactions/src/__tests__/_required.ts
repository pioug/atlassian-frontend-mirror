/**
 * Returns `value`, and fails the test when it is `undefined`.
 * Use it in tests in place of a `!` non-null assertion.
 */
export function required<T>(value: T | undefined, description: string): T {
	if (value === undefined) {
		throw new Error(`Expected ${description}, but it is undefined`);
	}
	return value;
}

/**
 * Returns the item at `index`, and fails the test when there is no item there.
 * Use it in tests in place of `items[index]`, which has the type `T | undefined`.
 */
export function itemAt<T>(items: ArrayLike<T>, index: number): T {
	return required(items[index], `an item at index ${index} of ${items.length} items`);
}
