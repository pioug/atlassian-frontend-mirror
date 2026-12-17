import { intersectPopupRects, type EditorPopupRect } from './intersect-popup-rects';

function getViewportRect(doc: Document): EditorPopupRect {
	const viewport = doc.defaultView?.visualViewport;
	const top = viewport?.offsetTop ?? 0;
	const left = viewport?.offsetLeft ?? 0;
	return {
		top,
		left,
		right: left + (viewport?.width ?? doc.documentElement.clientWidth),
		bottom: top + (viewport?.height ?? doc.documentElement.clientHeight),
	};
}

export type PopupElements = {
	anchor: HTMLElement;
	boundary?: HTMLElement | null;
	scroller: HTMLElement | null;
	surface: HTMLElement;
	view: Window & typeof globalThis;
};

export type PopupBounds = {
	anchor: EditorPopupRect;
	boundary: EditorPopupRect;
	isRtl: boolean;
	viewport: EditorPopupRect;
};

/** Only movement or a change to the editor chrome invalidates these values. */
export function readPopupBounds(
	{ anchor, boundary, scroller, view }: PopupElements,
	anchorRect: DOMRect,
	toolbar?: HTMLElement,
): PopupBounds | undefined {
	const doc = anchor.ownerDocument;
	const viewport = getViewportRect(doc);
	// A portalled editor can lock a host scroller that does not clip its anchor.
	const scrollArea =
		scroller !== doc.scrollingElement && scroller?.contains(anchor)
			? scroller.getBoundingClientRect()
			: undefined;
	const clip = scrollArea ? intersectPopupRects(scrollArea, viewport) : viewport;
	if (
		!anchor.isConnected ||
		!anchor.getClientRects().length ||
		anchorRect.right < clip.left ||
		anchorRect.left > clip.right ||
		anchorRect.bottom < clip.top ||
		anchorRect.top > clip.bottom
	) {
		return undefined;
	}

	const editorRect = boundary?.getBoundingClientRect() ?? viewport;
	const horizontalBounds = scrollArea ? intersectPopupRects(editorRect, scrollArea) : editorRect;
	const toolbarRect = toolbar?.getBoundingClientRect();
	const top =
		toolbar &&
		toolbarRect &&
		toolbarRect.height > 0 &&
		toolbarRect.top <= anchorRect.bottom &&
		view.getComputedStyle(toolbar).visibility !== 'hidden'
			? Math.min(viewport.bottom, Math.max(viewport.top, toolbarRect.bottom))
			: viewport.top;
	return {
		anchor: anchorRect,
		// The toolbar and the editor top are a floor for the first fit only. The fallback uses the full
		// viewport so a menu with no room on either side can render above the toolbar.
		boundary: {
			// DOMRect edges are prototype getters, so a spread would drop them.
			left: horizontalBounds.left,
			right: horizontalBounds.right,
			top: Math.max(top, horizontalBounds.top),
			bottom: viewport.bottom,
		},
		viewport,
		isRtl: view.getComputedStyle(anchor).direction === 'rtl',
	};
}
