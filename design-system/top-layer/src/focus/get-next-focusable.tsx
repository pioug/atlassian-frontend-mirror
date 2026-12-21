import { getAdjacentFocusable } from './get-adjacent-focusable';
import { getFocusables } from './get-focusables';
import type { TFocusableFilter } from './types';

/**
 * Returns the focusable element after (`'forwards'`) or before
 * (`'backwards'`) the focused element in `container`, in Tab order. Wraps
 * around at both ends. See `getFocusables` for how nested layers count.
 *
 * The focused element does not need to be tabbable. For example, it can have
 * `tabindex="-1"` and have taken focus from a click or from script. Navigation
 * then starts from its position in the DOM, so focus does not get stuck on it.
 * Elements with `tabindex="-1"` are never returned.
 *
 * Returns `null` when focus is not inside `container`, or when `container` has
 * no focusable elements.
 */
export function getNextFocusable({
	container,
	direction,
	filter,
}: {
	container: HTMLElement;
	direction: 'forwards' | 'backwards';
	filter?: TFocusableFilter;
}): HTMLElement | null {
	const focusedElement = container.ownerDocument.activeElement;
	if (!(focusedElement instanceof HTMLElement) || !container.contains(focusedElement)) {
		return null;
	}

	return getAdjacentFocusable({
		focusables: getFocusables({ container, filter }),
		from: focusedElement,
		direction,
	});
}
