const EDITOR_POPUP_SCROLL_PARENT_SELECTOR = '.fabric-editor-popup-scroll-parent';

/**
 * Finds the editor scroller when the caller does not supply one. It does not reuse
 * `findOverflowScrollParent` because that ignores `overflow: auto` scrollers.
 */
export function findPopupScroller(anchor: HTMLElement): HTMLElement | null {
	const editorScroller = anchor.parentElement?.closest<HTMLElement>(
		EDITOR_POPUP_SCROLL_PARENT_SELECTOR,
	);
	if (editorScroller) {
		return editorScroller;
	}

	const view = anchor.ownerDocument.defaultView;
	if (!view) {
		return null;
	}
	// An auto scroller can start overflowing while the popup is open.
	for (let parent = anchor.parentElement; parent; parent = parent.parentElement) {
		const { overflowY } = view.getComputedStyle(parent);
		if (overflowY === 'auto' || overflowY === 'scroll') {
			return parent;
		}
	}
	return null;
}
