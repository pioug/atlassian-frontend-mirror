import { focusableAreaSelector } from './focusable-element-selectors';
import { getFocusables } from './get-focusables';
import { getLayersOutsideTabOrder } from './get-layers-outside-tab-order';
import { isVisible } from './is-visible';

function isScrollable(overflow: string): boolean {
	return overflow === 'auto' || overflow === 'scroll';
}

function isUserScrollable({ element }: { element: HTMLElement }): boolean {
	const overflowsY = element.scrollHeight > element.clientHeight;
	const overflowsX = element.scrollWidth > element.clientWidth;
	if (!overflowsY && !overflowsX) {
		return false;
	}
	const style = element.ownerDocument.defaultView?.getComputedStyle(element);
	if (!style) {
		return false;
	}
	return (
		(overflowsY && isScrollable(style.overflowY)) || (overflowsX && isScrollable(style.overflowX))
	);
}

function byDocumentOrder(a: Element, b: Element): number {
	return a.compareDocumentPosition(b) & a.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
}

/**
 * Returns the Tab stops in `container`, in Tab order (DOM order): the elements of
 * `getFocusables`, and each scroll container that Chrome puts in its Tab order with no `tabindex`
 * (keyboard focusable scroll containers). Such a scroll container is not a control, the user can
 * scroll it, and it holds no Tab stop and no other such scroll container.
 *
 * Only for a focus wrap: initial focus and arrow keys go to controls (`getFocusables`). WebKit does
 * not focus such a scroll container, so a caller that moves focus to it checks that focus moved.
 */
export function getTabStops({ container }: { container: HTMLElement }): HTMLElement[] {
	const focusables = getFocusables({ container });
	const layersOutsideTabOrder = getLayersOutsideTabOrder({ container });

	const scrollContainers = Array.from(container.querySelectorAll('*')).filter(
		(element): element is HTMLElement =>
			element instanceof HTMLElement &&
			!element.matches(focusableAreaSelector) &&
			isUserScrollable({ element }) &&
			!layersOutsideTabOrder.some((layer) => layer.contains(element)) &&
			!element.closest('[inert]') &&
			isVisible({ element }),
	);
	const scrollContainerTabStops = scrollContainers.filter(
		(scrollContainer) =>
			!focusables.some((focusable) => scrollContainer.contains(focusable)) &&
			!scrollContainers.some(
				(other) => other !== scrollContainer && scrollContainer.contains(other),
			),
	);

	if (scrollContainerTabStops.length === 0) {
		return focusables;
	}
	return [...focusables, ...scrollContainerTabStops].sort(byDocumentOrder);
}
