import { type RefObject, useEffect } from 'react';

import { bind } from 'bind-event-listener';

import { focusableAreaSelector } from '../focus/focusable-element-selectors';
import { getAdjacentFocusable } from '../focus/get-adjacent-focusable';
import { getTabStops } from '../focus/get-tab-stops';
import { isFocusOwningLayer } from '../focus/is-focus-owning-layer';
import { isNestedLayerFocused } from '../focus/is-nested-layer-focused';
import { roleRequiresFocusWrap } from '../focus/role-requires-focus-wrap';
import type { TLayerRole } from './role-types';
import { type TPhase } from './use-animated-visibility';

/**
 * Wraps Tab and Shift+Tab focus inside the element when its role requires it
 * (`dialog`, `alertdialog`): A → B → C → A, with no stop on `<body>`.
 *
 * Nested layers follow the role rule (see `getFocusables`). The hook steps aside
 * while focus is in a nested layer that wraps its own Tab.
 *
 * The listener runs in the capture phase, so a Tab listener inside the element
 * sees the new `document.activeElement`. Use `event.target` there.
 *
 * The hook takes the place of the browser's Tab move, so it skips a Tab that an
 * earlier listener cancelled (`defaultPrevented`), as the browser does. For
 * example, a `focus-trap` inside the element listens on `document` in the capture
 * phase and has already moved focus.
 *
 * Always call this hook unconditionally. See `notes/decisions/role-and-focus.md`.
 */
export function useFocusWrap({
	elementRef,
	role,
	phase,
}: {
	elementRef: RefObject<HTMLElement | null>;
	role: TLayerRole | undefined;
	/**
	 * Current visibility phase. The Tab listener is attached in every phase
	 * except `'closed'`, so it stays attached during the exit animation.
	 */
	phase: TPhase;
}): void {
	const isVisible = phase !== 'closed';
	useEffect(() => {
		const element = elementRef.current;
		if (!element || !roleRequiresFocusWrap({ role }) || !isVisible) {
			return;
		}

		const unbind = bind(element, {
			type: 'keydown',
			listener: (event: KeyboardEvent) => {
				if (event.key !== 'Tab') {
					return;
				}

				// An earlier listener cancelled this Tab and moved focus itself (or chose no move). The
				// browser makes no move for a cancelled Tab, so this hook makes none either.
				if (event.defaultPrevented) {
					return;
				}

				// A nested dialog wraps its own Tab.
				if (
					isNestedLayerFocused({
						container: element,
						layerFilter: (layer) => isFocusOwningLayer({ layer }),
					})
				) {
					return;
				}

				// Stop the browser focus move. This hook moves focus itself.
				event.preventDefault();

				const direction = event.shiftKey ? 'backwards' : 'forwards';
				const tabStops = getTabStops({ container: element });
				const focused = element.ownerDocument.activeElement;

				const isFocusInside = focused instanceof HTMLElement && element.contains(focused);

				// With focus outside the element, start at its first or last Tab stop.
				let target = isFocusInside
					? getAdjacentFocusable({ focusables: tabStops, from: focused, direction })
					: ((direction === 'forwards' ? tabStops[0] : tabStops[tabStops.length - 1]) ?? null);

				for (let tries = 0; target && tries < tabStops.length; tries++) {
					target.focus();
					// WebKit does not focus a scroll container that Chrome has in its Tab order (one that is
					// not a control and has no `tabindex`): move on past it.
					if (
						element.ownerDocument.activeElement !== focused ||
						target.matches(focusableAreaSelector)
					) {
						return;
					}
					target = getAdjacentFocusable({ focusables: tabStops, from: target, direction });
				}
			},
			options: { capture: true },
		});

		return unbind;
	}, [elementRef, role, isVisible]);
}
