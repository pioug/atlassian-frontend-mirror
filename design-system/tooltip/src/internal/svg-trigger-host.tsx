import { type RefObject } from 'react';

export type TSvgTriggerHost =
	| { type: 'in-place' }
	| { type: 'outside-svg'; container: HTMLElement };

function getHtmlAncestor({ element }: { element: Element }): HTMLElement | null {
	const parent = element.parentElement;
	if (!parent || parent instanceof HTMLElement) {
		return parent;
	}
	return getHtmlAncestor({ element: parent });
}

/**
 * Inside an `<svg>`, a host beside the trigger would be an SVG element, with no
 * `showPopover()`, so the host renders in the nearest HTML ancestor.
 *
 * `in-place` when the trigger's parent is HTML: an HTML trigger, or an outermost
 * `<svg>`. The host can then sit beside the trigger.
 */
export function getSvgTriggerHost({
	targetRef,
}: {
	targetRef: RefObject<HTMLElement | null>;
}): TSvgTriggerHost {
	const trigger: Element | null = targetRef.current;
	if (!(trigger instanceof SVGElement) || trigger.parentElement instanceof HTMLElement) {
		return { type: 'in-place' };
	}
	const container = getHtmlAncestor({ element: trigger });
	if (!container) {
		return { type: 'in-place' };
	}
	return { type: 'outside-svg', container };
}
