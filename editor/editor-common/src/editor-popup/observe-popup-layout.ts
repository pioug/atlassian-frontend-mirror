import { bind, bindAll } from 'bind-event-listener';

import { EDITOR_ROOT_SELECTOR, findPopupToolbar } from './find-popup-toolbar';
import type { PopupElements } from './read-popup-bounds';

type LayoutCallbacks = {
	measure: (options: {
		anchorRect: DOMRect;
		toolbar: HTMLElement | undefined;
		isClipped: boolean;
		contentChanged: boolean;
	}) => boolean;
	resizeContent: () => void;
};

/** Only watch DOM mutations while waiting for a previously mounted toolbar to return. */
function createToolbarTracker({ anchor, view }: PopupElements, schedule: () => void) {
	let toolbar = findPopupToolbar(anchor);
	const owner = toolbar?.closest(EDITOR_ROOT_SELECTOR);
	let mountObserver: MutationObserver | undefined;

	function refresh(resizeObserver: ResizeObserver) {
		if (!owner || toolbar?.isConnected) {
			return;
		}
		if (toolbar) {
			resizeObserver.unobserve(toolbar);
		}
		toolbar = findPopupToolbar(anchor);
		if (toolbar) {
			mountObserver?.disconnect();
			mountObserver = undefined;
			resizeObserver.observe(toolbar);
		} else if (!mountObserver) {
			mountObserver = new view.MutationObserver(schedule);
			mountObserver.observe(owner, { childList: true, subtree: true });
		}
	}

	return { refresh, current: () => toolbar, disconnect: () => mountObserver?.disconnect() };
}

/** ResizeObserver misses layout shifts that move the anchor without resizing it. */
function createAnchorMovementTracker({ anchor, view }: PopupElements, schedule: () => void) {
	let observer: IntersectionObserver | undefined;
	let previousMargin: string | undefined;

	const onMovement: IntersectionObserverCallback = (entries) => {
		// Ignore the initial notification when the anchor is still inside the box.
		if (entries.some((entry) => entry.intersectionRatio < 1)) {
			schedule();
		}
	};

	function track(rect: DOMRect) {
		if (!view.IntersectionObserver) {
			return;
		}
		// Shrink the viewport to the anchor, allowing 1px for subpixel rounding on each edge.
		const { clientWidth: width, clientHeight: height } = anchor.ownerDocument.documentElement;
		const margins = [1 - rect.top, rect.right - width + 1, rect.bottom - height + 1, 1 - rect.left];
		const rootMargin = margins.map((margin) => `${margin}px`).join(' ');
		if (rootMargin === previousMargin) {
			return;
		}
		previousMargin = rootMargin;
		observer?.disconnect();
		observer = new view.IntersectionObserver(onMovement, { rootMargin, threshold: 1 });
		observer.observe(anchor);
	}

	return { track, disconnect: () => observer?.disconnect() };
}

/** An inner scroller can clip the anchor without defining the popup's placement boundary. */
function observeAnchorVisibility({ anchor, view }: PopupElements, schedule: () => void) {
	let isClipped = false;
	const onVisibilityChange: IntersectionObserverCallback = (entries) => {
		const clipped = entries[entries.length - 1]?.isIntersecting === false;
		if (clipped !== isClipped) {
			isClipped = clipped;
			schedule();
		}
	};
	const observer = view.IntersectionObserver && new view.IntersectionObserver(onVisibilityChange);
	observer?.observe(anchor);
	return { isClipped: () => isClipped, disconnect: () => observer?.disconnect() };
}

function bindViewportEvents(
	{ anchor, boundary, view }: PopupElements,
	getToolbar: () => HTMLElement | undefined,
	schedule: () => void,
) {
	const doc = anchor.ownerDocument;
	const unbindScroll = bind(doc, {
		type: 'scroll',
		listener: ({ target }) => {
			const toolbar = getToolbar();
			const movesPopup =
				target instanceof view.Node &&
				(target.contains(anchor) ||
					(boundary && target.contains(boundary)) ||
					(toolbar && target.contains(toolbar)));
			if (target === doc || movesPopup) {
				schedule();
			}
		},
		options: { capture: true },
	});
	const unbindResize = bind(view, { type: 'resize', listener: schedule });
	const unbindViewport =
		view.visualViewport &&
		bindAll(view.visualViewport, [
			{ type: 'resize', listener: schedule },
			{ type: 'scroll', listener: schedule },
		]);
	return () => {
		unbindScroll();
		unbindResize();
		unbindViewport?.();
	};
}

/** Updates placement when the editor, viewport or anchor moves. */
export function observePopupLayout(
	elements: PopupElements,
	{ measure, resizeContent }: LayoutCallbacks,
): { disconnect: () => void } {
	const { anchor, boundary, scroller, surface, view } = elements;
	const content = surface.firstElementChild ?? surface;
	let frame: number | undefined;
	let disposed = false;

	function schedule() {
		if (!disposed && frame === undefined) {
			frame = view.requestAnimationFrame(() => {
				frame = undefined;
				if (!disposed) {
					update();
				}
			});
		}
	}

	function update(contentChanged = false) {
		toolbar.refresh(resizeObserver);
		const rect = anchor.getBoundingClientRect();
		if (
			measure({
				anchorRect: rect,
				toolbar: toolbar.current(),
				isClipped: visibility.isClipped(),
				contentChanged,
			})
		) {
			movement.track(rect);
		}
	}

	const resizeObserver = new view.ResizeObserver((entries) => {
		if (disposed) {
			return;
		}
		// Reuse the cached bounds when only the popup content changed.
		if (entries.every(({ target }) => target === content)) {
			resizeContent();
		} else {
			update(entries.some(({ target }) => target === content));
		}
	});
	const movement = createAnchorMovementTracker(elements, schedule);
	const visibility = observeAnchorVisibility(elements, schedule);
	const toolbar = createToolbarTracker(elements, schedule);
	const unbindEvents = bindViewportEvents(elements, toolbar.current, schedule);
	const root = anchor.ownerDocument.documentElement;
	for (const element of [anchor, boundary, scroller, toolbar.current(), content, root]) {
		if (element) {
			resizeObserver.observe(element);
		}
	}

	return {
		disconnect() {
			disposed = true;
			toolbar.disconnect();
			resizeObserver.disconnect();
			movement.disconnect();
			visibility.disconnect();
			unbindEvents();
			if (frame !== undefined) {
				view.cancelAnimationFrame(frame);
			}
		},
	};
}
