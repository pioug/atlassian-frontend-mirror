import { bindAll, type UnbindFn } from 'bind-event-listener';

import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';
import { Selection, TextSelection } from '@atlaskit/editor-prosemirror/state';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

import type { EditorProps, InitialFocus } from '../../types/editor-props';
import { onUserInput } from './onUserInput';

/** How long node views get to settle before the editor stops holding the caret. */
const HOLD_MS = 1500;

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

/** Viewport top of the area a scroll container shows: content above it (a toolbar) hides anything higher. */
const getVisibleTop = (scrollContainer: Element): number =>
	scrollContainer === scrollContainer.ownerDocument.scrollingElement
		? 0
		: scrollContainer.getBoundingClientRect().top;

const scrollLineTo = (
	editorView: EditorView,
	scrollContainer: Element | null,
	pos: number,
	viewportTop: number,
): void => {
	if (!scrollContainer || pos > editorView.state.doc.content.size) {
		return;
	}
	if (isExperimentEnabled('platform_editor_view_to_edit_keep_position')) {
		const lineTop = Math.max(viewportTop, getVisibleTop(scrollContainer));
		const delta = getCaretTop(editorView, pos) - lineTop;
		if (Math.abs(delta) >= 1) {
			// A `scrollTop` write animates in a `scroll-behavior: smooth` container (the full-page editor's).
			scrollContainer.scrollTo({ top: scrollContainer.scrollTop + delta, behavior: 'instant' });
		}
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
		onUserInput(editorView, stop),
		// Focus loss too, listened for on the editor, so focus moving into it from the read view (a focusout
		// elsewhere) does not end the hold.
		bindAll(editorView.dom, [{ type: 'focusout', listener: stop, options: { capture: true } }]),
	);
	const timer = setTimeout(stop, HOLD_MS);
	return stop;
};

/**
 * Until the user interacts (or HOLD_MS passes): puts the caret back if a node view rewrite moves the selection
 * without user input (tables rewrite their node after mount, dropping a selection inside them), and when the
 * editor or an ancestor resizes (node views sizing themselves after mount; ResizeObserver runs after layout and
 * before paint), re-aligns the caret's line to `viewportTop` and, with `keepCaretOnScreen`, scrolls the caret back
 * into view if it is off screen. Once an edit moves positions, the line is no longer re-aligned (the position now holds other content).
 */
const holdCaret = (
	editorView: EditorView,
	{
		scrollContainer,
		viewportTop,
		alignPos,
		keepCaretOnScreen,
	}: {
		/** The position whose line is kept at `viewportTop`; the caret's when not given. */
		alignPos?: number;
		keepCaretOnScreen: boolean;
		scrollContainer: Element | null;
		viewportTop?: number;
	},
): void => {
	const placedPos = editorView.state.selection.head;
	const alignedPos = alignPos ?? placedPos;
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
				scrollLineTo(editorView, scrollContainer, alignedPos, viewportTop);
			}
			if (keepCaretOnScreen) {
				keepCaretVisible(editorView, scrollContainer);
			}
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
 * A caret at `pos`, or the nearest place one can be. After a leaf node only a text caret will do: a `near`
 * selection there selects the next node when that is a leaf too (two macros in a row).
 */
const resolveInitialSelection = (editorView: EditorView, resolved: ResolvedPos): Selection => {
	const { doc } = editorView.state;
	const $pos = doc.resolve(Math.max(0, Math.min(resolved.pos, doc.content.size)));
	if (resolved.leafPos === undefined) {
		return TextSelection.near($pos);
	}
	return (
		Selection.findFrom($pos, 1, true) ??
		Selection.findFrom($pos, -1, true) ??
		TextSelection.near($pos)
	);
};

const collapseWhitespace = (text: string): string => text.replace(/\s+/gu, ' ');

/** Whether the document still has `expectedText` at `pos` (whitespace runs compare equal). */
const hasExpectedText = (editorView: EditorView, pos: number, expectedText: string): boolean => {
	const { doc } = editorView.state;
	if (pos < 0 || pos > doc.content.size) {
		return false;
	}
	const text = doc.textBetween(pos, Math.min(doc.content.size, pos + expectedText.length));
	return collapseWhitespace(text) === collapseWhitespace(expectedText);
};

/**
 * The node with `localId` and its position. None when no node has it, or more than one does (a copied node
 * keeps its id until the editor gives it a new one): either could be the one meant.
 */
const findNodeByLocalId = (doc: PMNode, localId: string): { node: PMNode; pos: number } | null => {
	const matches: { node: PMNode; pos: number }[] = [];
	doc.descendants((node, pos) => {
		if (matches.length > 1) {
			return false;
		}
		if (node.attrs?.localId === localId) {
			matches.push({ node, pos });
		}
		return true;
	});
	return matches.length === 1 ? matches[0] : null;
};

/** A text node inside a node: where its text starts in the node's `textContent`, and its document position. */
type TextSegment = { pos: number; textStart: number };

const getTextSegments = (node: PMNode, nodePos: number): TextSegment[] => {
	const segments: TextSegment[] = [];
	let textStart = 0;
	node.descendants((child, childPos) => {
		if (child.isText) {
			segments.push({ pos: nodePos + 1 + childPos, textStart });
			textStart += child.text?.length ?? 0;
		}
		return true;
	});
	return segments;
};

const findAllIndexes = (text: string, search: string): number[] => {
	const indexes: number[] = [];
	for (let index = text.indexOf(search); index >= 0; index = text.indexOf(search, index + 1)) {
		indexes.push(index);
	}
	return indexes;
};

/**
 * Position of `expectedText` inside `node` (at `nodePos`), across its text nodes however marks split them. When
 * the node has the text more than once, the occurrence nearest to `textOffset` (the first without one).
 */
const findTextInNode = (
	node: PMNode,
	nodePos: number,
	expectedText: string,
	textOffset: number | undefined,
): number | null => {
	const indexes = findAllIndexes(node.textContent, expectedText);
	if (indexes.length === 0) {
		return null;
	}
	const distanceTo = (index: number) =>
		textOffset === undefined ? index : Math.abs(index - textOffset);
	const nearest = indexes.reduce((best, index) =>
		distanceTo(index) < distanceTo(best) ? index : best,
	);
	const segments = getTextSegments(node, nodePos);
	const segment =
		segments.filter((candidate) => candidate.textStart <= nearest).pop() ?? segments[0];
	return segment.pos + (nearest - segment.textStart);
};

/**
 * Where the caret goes, and, for a leaf node (an extension, a rule), the node's position: the caret cannot go
 * inside a leaf, so it goes after it and the node itself is aligned.
 */
type ResolvedPos = { leafPos?: number; pos: number };

type ResolvedInitialPos = ResolvedPos | { declined: 'textMismatch' | 'nodeNotFound' };

/**
 * The position `initialFocus` asks for: `pos` itself (declined when the document has other text there), or
 * `expectedText` inside the node with `localId`, else that node's start (declined when no one node has the id).
 */
const resolveInitialPos = (
	editorView: EditorView,
	initialFocus: InitialFocus,
): ResolvedInitialPos => {
	const { doc } = editorView.state;
	if ('localId' in initialFocus) {
		const found = findNodeByLocalId(doc, initialFocus.localId);
		if (!found) {
			return { declined: 'nodeNotFound' };
		}
		const textPos = initialFocus.expectedText
			? findTextInNode(found.node, found.pos, initialFocus.expectedText, initialFocus.textOffset)
			: null;
		if (textPos !== null) {
			return { pos: textPos };
		}
		return found.node.isLeaf
			? { pos: found.pos + found.node.nodeSize, leafPos: found.pos }
			: { pos: found.pos + 1 };
	}
	if (
		initialFocus.expectedText !== undefined &&
		!hasExpectedText(editorView, initialFocus.pos, initialFocus.expectedText)
	) {
		return { declined: 'textMismatch' };
	}
	return { pos: initialFocus.pos };
};

/** Input that scrolls a page the reader cannot type into. Listened for on the document while the editor is disabled. */
const READER_SCROLL_EVENTS = ['wheel', 'touchmove', 'keydown'];

/**
 * What a mount alignment (`placeCaret: false`) learns until the caret is placed: whether the reader scrolled
 * since. Kept by the caller per editor.
 */
export type MountAlignment = { readerScrolled?: boolean; stopListening?: UnbindFn };

/** Records reader input in `mountAlignment` from now until the first input or `stopListening`. */
const listenForReaderScroll = (editorView: EditorView, mountAlignment: MountAlignment): void => {
	mountAlignment.stopListening?.();
	mountAlignment.readerScrolled = false;
	const unbind = bindAll(
		editorView.dom.ownerDocument,
		READER_SCROLL_EVENTS.map((type) => ({
			type,
			listener: () => {
				mountAlignment.readerScrolled = true;
				unbind();
			},
			options: { capture: true, passive: true },
		})),
	);
	mountAlignment.stopListening = unbind;
};

/**
 * Applies `EditorProps.initialFocus` once the view has mounted (before first paint): caret at `pos` and focus
 * without scrolling. With `viewportTop`, the caret's line is scrolled there; either way the caret is then
 * scrolled into view if it is off screen. Both are held while node views settle. Returns false, having applied
 * nothing, when the document does not have `expectedText` at `pos`, or no node has `localId`.
 *
 * With `placeCaret: false` (an editor mounted disabled), only the line is scrolled to `viewportTop`, so the
 * editor paints at the reader's line rather than the top, and `mountAlignment` hears whether the reader scrolls
 * since. Called again with the same `mountAlignment` when the editor is enabled, it places the caret and focus,
 * and keeps the reader's scroll instead of re-aligning the line if they scrolled.
 *
 * When `autoFocusGuard` refuses focus for the editor, the caret and focus are left alone (and true returned).
 * `initialFocus.onResult` hears what happened, once the caret is placed or declined (not for `placeCaret: false`).
 */
export const applyInitialFocus = (
	editorView: EditorView,
	initialFocus: InitialFocus,
	{
		placeCaret = true,
		mountAlignment,
		autoFocusGuard,
	}: {
		autoFocusGuard?: EditorProps['autoFocusGuard'];
		mountAlignment?: MountAlignment;
		placeCaret?: boolean;
	} = {},
): boolean => {
	const resolved = resolveInitialPos(editorView, initialFocus);
	if ('declined' in resolved) {
		if (placeCaret) {
			initialFocus.onResult?.(resolved.declined);
		}
		return false;
	}
	const target = resolveInitialSelection(editorView, resolved);
	// The line kept at `viewportTop`: the caret's, or a leaf node's own top.
	const alignPos = resolved.leafPos ?? target.head;
	const isLeafAligned = resolved.leafPos !== undefined;
	const scrollContainer = getScrollContainer(editorView.dom);
	if (!placeCaret) {
		if (initialFocus.viewportTop !== undefined && scrollContainer) {
			scrollLineTo(editorView, scrollContainer, alignPos, initialFocus.viewportTop);
			if (mountAlignment) {
				listenForReaderScroll(editorView, mountAlignment);
			}
		}
		return true;
	}
	if (autoFocusGuard?.(editorView.dom) === false) {
		initialFocus.onResult?.('focusRefused');
		return true;
	}
	mountAlignment?.stopListening?.();
	// Input, not the scroll position: browser scroll anchoring moves the container by itself as content settles.
	const readerScrolledSinceMount = mountAlignment?.readerScrolled === true;
	const viewportTop = readerScrolledSinceMount ? undefined : initialFocus.viewportTop;
	editorView.dispatch(editorView.state.tr.setSelection(target));
	// Focus first (ProseMirror focuses with preventScroll): it skips scrolling while the DOM selection is still
	// outside the editor, as it is when the click was on a read view.
	editorView.focus();
	if (viewportTop !== undefined) {
		scrollLineTo(editorView, scrollContainer, alignPos, viewportTop);
	}
	// A reader who scrolled while the editor was disabled keeps their scroll: the caret is placed, off screen. So
	// does a reader looking at a tall leaf node: the caret after it may be off screen.
	const keepCaretOnScreen = !readerScrolledSinceMount && !isLeafAligned;
	if (keepCaretOnScreen) {
		keepCaretVisible(editorView, scrollContainer);
	}
	holdCaret(editorView, { scrollContainer, viewportTop, alignPos, keepCaretOnScreen });
	initialFocus.onResult?.('applied');
	return true;
};
