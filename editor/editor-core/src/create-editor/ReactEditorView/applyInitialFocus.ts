import { bindAll, type UnbindFn } from 'bind-event-listener';

import { TextSelection } from '@atlaskit/editor-prosemirror/state';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';

import type { InitialFocus } from '../../types/editor-props';

/** How long node views get to settle before the editor stops holding the caret. */
const HOLD_MS = 1500;
/** Anything the user does ends the hold, so it never fights them. Listened for on the document. */
const USER_INPUT_EVENTS = ['keydown', 'mousedown', 'pointerdown', 'touchstart', 'wheel'];
/**
 * Input and focus loss in the editor, including assistive technology that fires no key events. Listened for on
 * the editor, so focus moving into it from the read view (a focusout elsewhere) does not end the hold.
 */
const EDITOR_INPUT_EVENTS = ['beforeinput', 'compositionstart', 'focusout'];

const getScrollContainer = (element: HTMLElement): Element | null => {
	for (let current = element.parentElement; current; current = current.parentElement) {
		const { overflowY } = getComputedStyle(current);
		if (overflowY === 'auto' || overflowY === 'scroll') {
			return current;
		}
	}
	return element.ownerDocument.scrollingElement;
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
 * without user input (tables rewrite their node after mount, dropping a selection inside them), and scrolls it
 * back into view if content settling above it (node views sizing themselves after mount) pushes it off screen.
 */
const holdCaret = (editorView: EditorView, scrollContainer: Element | null): void => {
	const placedPos = editorView.state.selection.head;
	const placedDoc = editorView.state.doc;
	const placedTextBefore = placedDoc.textBetween(0, placedPos, '\n', '\n');
	/**
	 * Rewrites that only change attributes or node types (tables after mount) leave positions where they were;
	 * an edit (an incoming collaborative change, say) moves them, and ProseMirror has already mapped the caret.
	 */
	const keepsPositions = (doc: typeof placedDoc) =>
		doc === placedDoc ||
		(doc.content.size === placedDoc.content.size &&
			doc.textBetween(0, placedPos, '\n', '\n') === placedTextBefore);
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
			if (!isCaretVisible(editorView, scrollContainer)) {
				editorView.dispatch(editorView.state.tr.scrollIntoView());
			}
		});
		for (
			let element: Element | null = editorView.dom;
			element && element !== scrollContainer;
			element = element.parentElement
		) {
			resizeObserver.observe(element);
		}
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
 * Applies `EditorProps.initialFocus` once the view has mounted (before first paint): caret at `pos`, focus
 * without scrolling, a scroll only if the caret is off screen, then the caret held (in place and on screen)
 * while node views settle.
 */
export const applyInitialFocus = (editorView: EditorView, initialFocus: InitialFocus): void => {
	const { doc, tr } = editorView.state;
	const target = TextSelection.near(
		doc.resolve(Math.max(0, Math.min(initialFocus.pos, doc.content.size))),
	);
	editorView.dispatch(tr.setSelection(target));
	// Focus first (ProseMirror focuses with preventScroll): it skips scrolling while the DOM selection is still
	// outside the editor, as it is when the click was on a read view.
	editorView.focus();
	const scrollContainer = getScrollContainer(editorView.dom);
	if (!isCaretVisible(editorView, scrollContainer)) {
		editorView.dispatch(editorView.state.tr.scrollIntoView());
	}
	holdCaret(editorView, scrollContainer);
};
