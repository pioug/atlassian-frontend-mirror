import { bindAll, type UnbindFn } from 'bind-event-listener';

import { TextSelection } from '@atlaskit/editor-prosemirror/state';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';

import type { EditorProps, InitialFocus } from '../../types/editor-props';

/** How long node views get to settle before the editor stops holding the caret. */
const HOLD_MS = 1500;
/** Anything the user does ends the hold, so it never fights them. Listened for on the document. */
const USER_INPUT_EVENTS = ['keydown', 'mousedown', 'pointerdown', 'touchstart', 'wheel'];
/**
 * Input and focus loss in the editor, including assistive technology that fires no key events. Listened for on
 * the editor, so focus moving into it from the read view (a focusout elsewhere) does not end the hold.
 */
const EDITOR_INPUT_EVENTS = ['beforeinput', 'compositionstart', 'focusout'];

/**
 * Nearest ancestor that scrolls: `overflow-y` auto or scroll and more content than fits. Host apps often wrap
 * content in overflow:auto elements that never overflow; writing their `scrollTop` does nothing.
 */
const getScrollContainer = (element: HTMLElement): Element | null => {
	for (let current = element.parentElement; current; current = current.parentElement) {
		const { overflowY } = getComputedStyle(current);
		const isScrollable = overflowY === 'auto' || overflowY === 'scroll';
		if (isScrollable && current.scrollHeight > current.clientHeight) {
			return current;
		}
	}
	return element.ownerDocument.scrollingElement;
};

/**
 * Viewport top of the caret's line, measured as a collapsed DOM range: the same way the renderer measures
 * the clicked point. `coordsAtPos` next to an inline node (emoji, mention) reports that node's box instead.
 */
const getCaretTop = (editorView: EditorView, pos: number): number => {
	const { node, offset } = editorView.domAtPos(pos);
	if (node.nodeType === Node.TEXT_NODE) {
		const range = editorView.dom.ownerDocument.createRange();
		range.setStart(node, offset);
		range.collapse(true);
		const rect = range.getClientRects?.()[0] ?? range.getBoundingClientRect?.();
		if (rect && rect.height > 0) {
			return rect.top;
		}
	}
	return editorView.coordsAtPos(pos).top;
};

const scrollLineTo = (
	editorView: EditorView,
	scrollContainer: Element | null,
	pos: number,
	viewportTop: number,
): void => {
	if (!scrollContainer || pos > editorView.state.doc.content.size) {
		return;
	}
	const delta = getCaretTop(editorView, pos) - viewportTop;
	if (Math.abs(delta) >= 1) {
		scrollContainer.scrollTop += delta;
	}
};

/** Observes the editor and every ancestor up to its scroll container (content above it can resize too). */
const observeEditorAndAncestors = (
	editorView: EditorView,
	scrollContainer: Element | null,
	resizeObserver: ResizeObserver,
) => {
	for (
		let element: Element | null = editorView.dom;
		element && element !== scrollContainer;
		element = element.parentElement
	) {
		resizeObserver.observe(element);
	}
};

/** Whether the caret is inside both its scroll container and the viewport. */
const isCaretVisible = (editorView: EditorView, scrollContainer: Element | null): boolean => {
	const viewportHeight = editorView.dom.ownerDocument.defaultView?.innerHeight ?? 0;
	const isDocumentScroller =
		!scrollContainer || scrollContainer === editorView.dom.ownerDocument.scrollingElement;
	const containerBounds = isDocumentScroller
		? { top: 0, bottom: viewportHeight }
		: scrollContainer.getBoundingClientRect();
	const top = Math.max(0, containerBounds.top);
	const bottom = Math.min(viewportHeight, containerBounds.bottom);
	const caret = editorView.coordsAtPos(editorView.state.selection.head);
	return caret.top >= top && caret.bottom <= bottom;
};

const keepCaretVisible = (editorView: EditorView, scrollContainer: Element | null): void => {
	if (!isCaretVisible(editorView, scrollContainer)) {
		editorView.dispatch(editorView.state.tr.scrollIntoView());
	}
};

/**
 * Calls `onStop` once, when the user interacts or HOLD_MS passes, and returns a function that stops early.
 */
const untilUserInput = (editorView: EditorView, onStop: () => void): (() => void) => {
	let stopped = false;
	const unbinds: UnbindFn[] = [];
	function stop() {
		if (stopped) {
			return;
		}
		stopped = true;
		clearTimeout(timer);
		unbinds.forEach((unbind) => unbind());
		onStop();
	}
	unbinds.push(
		bindAll(
			editorView.dom.ownerDocument,
			USER_INPUT_EVENTS.map((type) => ({ type, listener: stop, options: { capture: true } })),
		),
		bindAll(
			editorView.dom,
			EDITOR_INPUT_EVENTS.map((type) => ({ type, listener: stop, options: { capture: true } })),
		),
	);
	const timer = setTimeout(stop, HOLD_MS);
	return stop;
};

/**
 * Until the user interacts (or HOLD_MS passes): puts the caret back if a node view rewrite moves the selection
 * without user input (tables rewrite their node after mount, dropping a selection inside them), and when the
 * editor or an ancestor resizes (node views sizing themselves after mount; ResizeObserver runs after layout and
 * before paint), re-aligns the caret's line to `viewportTop` and scrolls the caret back into view if it is off
 * screen. Once an edit moves positions, the line is no longer re-aligned (the position now holds other content).
 */
const holdCaret = (
	editorView: EditorView,
	{ scrollContainer, viewportTop }: { scrollContainer: Element | null; viewportTop?: number },
): void => {
	const placedPos = editorView.state.selection.head;
	const placedDoc = editorView.state.doc;
	const placedTextBefore = placedDoc.textBetween(0, placedPos, '\n', '\n');
	let positionsKept = true;
	/**
	 * Rewrites that only change attributes or node types (tables after mount) leave positions where they were;
	 * an edit (an incoming collaborative change, say) moves them, and ProseMirror has already mapped the caret.
	 */
	const keepsPositions = (doc: typeof placedDoc) => {
		positionsKept =
			positionsKept &&
			(doc === placedDoc ||
				(doc.content.size === placedDoc.content.size &&
					doc.textBetween(0, placedPos, '\n', '\n') === placedTextBefore));
		return positionsKept;
	};
	let frame = 0;
	let unbindSelectionChange: UnbindFn = () => {};
	let resizeObserver: ResizeObserver | null = null;

	const stop = untilUserInput(editorView, () => {
		cancelAnimationFrame(frame);
		unbindSelectionChange();
		resizeObserver?.disconnect();
	});

	if (typeof ResizeObserver === 'function') {
		resizeObserver = new ResizeObserver(() => {
			if (editorView.isDestroyed) {
				stop();
				return;
			}
			if (viewportTop !== undefined && keepsPositions(editorView.state.doc)) {
				scrollLineTo(editorView, scrollContainer, placedPos, viewportTop);
			}
			keepCaretVisible(editorView, scrollContainer);
		});
		observeEditorAndAncestors(editorView, scrollContainer, resizeObserver);
	}

	const restoreCaret = () => {
		frame = 0;
		if (editorView.isDestroyed) {
			stop();
			return;
		}
		const { state } = editorView;
		if (state.selection.empty && state.selection.head === placedPos) {
			return;
		}
		if (!keepsPositions(state.doc)) {
			stop();
			return;
		}
		editorView.dispatch(state.tr.setSelection(TextSelection.near(state.doc.resolve(placedPos))));
		editorView.focus();
	};

	unbindSelectionChange = bindAll(editorView.dom.ownerDocument, [
		{
			type: 'selectionchange',
			listener: () => {
				if (!frame) {
					frame = requestAnimationFrame(restoreCaret);
				}
			},
		},
	]);
};

/**
 * Applies `EditorProps.initialFocus` once the view has mounted (before first paint): caret at `pos` and focus
 * without scrolling. With `viewportTop`, the caret's line is scrolled there; either way the caret is then
 * scrolled into view if it is off screen. Both are held while node views settle.
 */
export const applyInitialFocus = (
	editorView: EditorView,
	initialFocus: InitialFocus,
	autoFocusGuard?: EditorProps['autoFocusGuard'],
): void => {
	if (autoFocusGuard?.(editorView.dom) === false) {
		return;
	}

	const { doc, tr } = editorView.state;
	const target = TextSelection.near(
		doc.resolve(Math.max(0, Math.min(initialFocus.pos, doc.content.size))),
	);
	const { viewportTop } = initialFocus;
	editorView.dispatch(tr.setSelection(target));
	// Focus first (ProseMirror focuses with preventScroll): it skips scrolling while the DOM selection is still
	// outside the editor, as it is when the click was on a read view.
	editorView.focus();
	const scrollContainer = getScrollContainer(editorView.dom);
	if (viewportTop !== undefined) {
		scrollLineTo(editorView, scrollContainer, editorView.state.selection.head, viewportTop);
	}
	keepCaretVisible(editorView, scrollContainer);
	holdCaret(editorView, { scrollContainer, viewportTop });
};
