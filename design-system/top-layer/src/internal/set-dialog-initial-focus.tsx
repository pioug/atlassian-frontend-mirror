import { focusableElementSelectors } from '../focus/focusable-element-selectors';
import { getInitialFocusTarget } from './get-initial-focus-target';
import { getFocusInside } from './sync-native-open/get-focus-inside';

/**
 * Whether `element` is a scroll container that only the browser can focus: it is not a control and
 * has no `tabindex` attribute.
 */
function isScrollContainerOnlyBrowserCanFocus({ element }: { element: HTMLElement }): boolean {
	// A control, or an element with a `tabindex` attribute. Checked first: it reads no styles.
	if (element.matches(focusableElementSelectors.join(','))) {
		return false;
	}
	// Other elements that a browser can focus are not scroll containers, for example a `<summary>`.
	const computedStyle = element.ownerDocument.defaultView?.getComputedStyle(element);
	return [computedStyle?.overflowX, computedStyle?.overflowY].some(
		(overflow) => overflow === 'auto' || overflow === 'scroll',
	);
}

/**
 * The one initial focus rule of a modal `Dialog`. It runs once the dialog has shown and its content
 * effects have run. `showModal()` has already set the focus, and it stays, with one exception:
 * Chrome focuses a scroll container that comes before the first control. That focus moves to the
 * first `[autofocus]` element, else the first focusable element.
 *
 * See `notes/decisions/dialog-initial-focus-scroll-container.md`.
 */
export function setDialogInitialFocus({ element }: { element: HTMLElement }): void {
	const focused = getFocusInside({ element });
	if (!focused || focused === element) {
		return;
	}
	// Focus is in the shadow root of `focused`, so `focused` is the host and does not have focus
	// itself. A closed shadow root cannot be seen: its host counts as the focused element.
	if (focused.shadowRoot?.activeElement) {
		return;
	}
	if (!isScrollContainerOnlyBrowserCanFocus({ element: focused })) {
		return;
	}
	getInitialFocusTarget({
		container: element,
		initialFocusRef: undefined,
		role: 'dialog',
	})?.focus();
}
