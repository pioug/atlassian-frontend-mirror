/**
 * Returns the element of `focusables` (in Tab order) after (`'forwards'`) or before (`'backwards'`)
 * `from`. Wraps around at both ends. `from` does not need to be in `focusables`: navigation then
 * starts from its position in the DOM. Returns `null` when `focusables` is empty.
 */
export function getAdjacentFocusable({
	focusables,
	from,
	direction,
}: {
	focusables: readonly HTMLElement[];
	from: HTMLElement;
	direction: 'forwards' | 'backwards';
}): HTMLElement | null {
	const first = focusables[0];
	const last = focusables[focusables.length - 1];

	if (!first || !last) {
		return null;
	}

	const fromIndex = focusables.indexOf(from);

	// `from` is not in `focusables` when it is not tabbable, or when a filter excludes it. Find the
	// first focusable element after it in the DOM. That element, and the one before it in
	// `focusables`, are the closest focusable elements in each direction.
	if (fromIndex === -1) {
		const followingIndex = focusables.findIndex((element) =>
			Boolean(from.compareDocumentPosition(element) & from.DOCUMENT_POSITION_FOLLOWING),
		);

		if (direction === 'forwards') {
			// If nothing follows `from`, wrap to the start.
			return focusables[followingIndex] ?? first;
		}

		// Use `last` when there is no entry before the following element. Either nothing precedes
		// `from` (wrap to the end), or nothing follows it (`last` is the closest preceding element).
		return focusables[followingIndex - 1] ?? last;
	}

	// `from` is in `focusables`, so use the adjacent entry. Wrap when it is at either end.
	if (direction === 'forwards') {
		return focusables[fromIndex + 1] ?? first;
	}

	return focusables[fromIndex - 1] ?? last;
}
