import { focusableAreaSelector } from './focusable-element-selectors';
import { isVisible } from './is-visible';

/**
 * Whether `element` can take focus: the browser can focus it (a focusable area), and it is not
 * disabled, not in an `[inert]` subtree and not hidden. Tab does not need to reach it, so
 * `tabindex="-1"`, `aria-disabled` and `aria-hidden` do not matter. This is the check of the
 * browser's autofocus delegate. `getFocusables` adds the Tab order rules on top.
 */
export function canTakeFocus({ element }: { element: Element }): boolean {
	if (!(element instanceof HTMLElement)) {
		return false;
	}
	if (!element.matches(focusableAreaSelector) || element.matches(':disabled')) {
		return false;
	}
	if (element.closest('[inert]')) {
		return false;
	}
	return isVisible({ element });
}
