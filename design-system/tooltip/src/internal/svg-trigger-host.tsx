import { type RefObject, useLayoutEffect, useRef } from 'react';

type TCleanupFn = () => void;

export type TSvgTriggerHost =
	| { type: 'in-place'; anchorRef: RefObject<HTMLElement | null> }
	| { type: 'outside-svg'; container: HTMLElement; anchorRef: RefObject<HTMLElement | null> };

function getHtmlAncestor({ element }: { element: Element }): HTMLElement | null {
	const parent = element.parentElement;
	if (!parent || parent instanceof HTMLElement) {
		return parent;
	}
	return getHtmlAncestor({ element: parent });
}

// `null` when the trigger's parent is HTML (an HTML trigger, or an outermost `<svg>`, which
// has a CSS box): the host can then sit beside the trigger and anchor to it.
function getHtmlAncestorOfSvgTrigger({ trigger }: { trigger: Element | null }): HTMLElement | null {
	if (!(trigger instanceof SVGElement) || trigger.parentElement instanceof HTMLElement) {
		return null;
	}
	return getHtmlAncestor({ element: trigger });
}

function mountTriggerRectAnchor({
	trigger,
	anchorRef,
}: {
	trigger: Element;
	anchorRef: { current: HTMLElement | null };
}): TCleanupFn {
	// An element inside an `<svg>` has no CSS box, so it cannot be a CSS anchor. Anchor to a
	// hidden HTML box over it instead. A box, not a point, so a tooltip that flips at the edge
	// still clears the mark. Read once: the tooltip hides on scroll.
	const { top, left, width, height } = trigger.getBoundingClientRect();
	const anchor = trigger.ownerDocument.createElement('div');
	anchor.setAttribute('aria-hidden', 'true');
	Object.assign(anchor.style, {
		position: 'fixed',
		top: `${top}px`,
		left: `${left}px`,
		width: `${width}px`,
		height: `${height}px`,
		pointerEvents: 'none',
	});
	trigger.ownerDocument.body.appendChild(anchor);
	anchorRef.current = anchor;

	return function unmountTriggerRectAnchor() {
		anchor.remove();
		anchorRef.current = null;
	};
}

type TUseSvgTriggerHostArgs = {
	targetRef: RefObject<HTMLElement | null>;
	// `false` while the tooltip follows the mouse, which needs no box.
	isEnabled: boolean;
};

/**
 * Inside an `<svg>`, a host beside the trigger would be an SVG element, with no
 * `showPopover()`, so the host renders in the nearest HTML ancestor. Call before
 * `useAnchoredPopover`, so the box exists when it anchors.
 */
export function useSvgTriggerHost({
	targetRef,
	isEnabled,
}: TUseSvgTriggerHostArgs): TSvgTriggerHost {
	const container = getHtmlAncestorOfSvgTrigger({ trigger: targetRef.current });
	const boxRef = useRef<HTMLElement | null>(null);
	const isBoxNeeded = container !== null && isEnabled;

	useLayoutEffect(() => {
		const trigger = targetRef.current;
		if (!isBoxNeeded || !trigger) {
			return;
		}
		return mountTriggerRectAnchor({ trigger, anchorRef: boxRef });
	}, [isBoxNeeded, targetRef]);

	if (!container) {
		return { type: 'in-place', anchorRef: targetRef };
	}
	return { type: 'outside-svg', container, anchorRef: boxRef };
}
