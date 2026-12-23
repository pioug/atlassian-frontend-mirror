import { bindAll, type UnbindFn } from 'bind-event-listener';

import { programmaticSelectionMetaKey } from '@atlaskit/editor-common/ufo/programmatic-selection-meta-key';
import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';
import { Selection, TextSelection } from '@atlaskit/editor-prosemirror/state';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

import type { EditorProps, InitialFocus } from '../../types/editor-props';
import { onUserInput } from './onUserInput';
import { markProgrammaticScroll } from './programmaticScroll';

/** How long node views get to settle before the editor stops holding the caret. */
const HOLD_MS = 1500;
/** The editor's frame: its toolbar sits at the frame's top, or sticks to the top of the scroll container. */
const EDITOR_FRAME_SELECTOR = '.akEditor';
const MAIN_TOOLBAR_SELECTOR = '[data-testid="ak-editor-main-toolbar"]';
/** Space kept between the toolbar's bottom edge and the caret's line: about a line, so the line reads as clear of it. */
const TOOLBAR_GAP = 24;
/** How long moving the line out from under the toolbar takes. */
const TOOLBAR_CLEARANCE_MS = 280;

const easeOut = (progress: number): number => 1 - (1 - progress) ** 3;

const prefersReducedMotion = (editorView: EditorView): boolean =>
	editorView.dom.ownerDocument.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)')
		?.matches ?? false;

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

/** Viewport bounds of what the scroll container shows: the viewport itself for the document scroller. */
const getVisibleBounds = (editorView: EditorView, scrollContainer: Element | null) => {
	const viewportHeight = editorView.dom.ownerDocument.defaultView?.innerHeight ?? 0;
	const isDocumentScroller =
		!scrollContainer || scrollContainer === editorView.dom.ownerDocument.scrollingElement;
	const containerBounds = isDocumentScroller
		? { top: 0, bottom: viewportHeight }
		: scrollContainer.getBoundingClientRect();
	return {
		top: Math.max(0, containerBounds.top),
		bottom: Math.min(viewportHeight, containerBounds.bottom),
	};
};

const getEditorFrame = (editorView: EditorView): HTMLElement | null =>
	editorView.dom.closest<HTMLElement>(EDITOR_FRAME_SELECTOR);

/**
 * Where the top of the editor's frame sits relative to the top of the visible area, once the frame has a
 * layout (on mount it can still be unsized, which reads as a rectangle at 0). For the document scroller the
 * visible top is the viewport's top, so a host's fixed header is not accounted for.
 */
const getEditorTopOffset = (
	editorView: EditorView,
	scrollContainer: Element | null,
): number | undefined => {
	const frameRect = getEditorFrame(editorView)?.getBoundingClientRect();
	if (!frameRect || frameRect.height === 0) {
		return undefined;
	}
	return frameRect.top - getVisibleBounds(editorView, scrollContainer).top;
};

/**
 * Bottom edge of the editor's toolbar where it will be stuck over the content once the container has scrolled by
 * `scrollBy`. A toolbar already stuck (its top below the frame's) stays where it is. One still at the frame's
 * top sticks at the visible top once the scroll takes the frame's top past it; before that it sits above the
 * content and covers nothing.
 */
const getStuckToolbarBottom = (
	editorView: EditorView,
	scrollContainer: Element | null,
	scrollBy: number,
): number | undefined => {
	const frame = getEditorFrame(editorView);
	const toolbar = frame?.querySelector(MAIN_TOOLBAR_SELECTOR);
	if (!frame || !toolbar) {
		return undefined;
	}
	const frameRect = frame.getBoundingClientRect();
	const toolbarRect = toolbar.getBoundingClientRect();
	if (toolbarRect.top > frameRect.top + 1) {
		return toolbarRect.bottom;
	}
	const visibleTop = getVisibleBounds(editorView, scrollContainer).top;
	if (frameRect.top - scrollBy < visibleTop - 1) {
		return visibleTop + toolbarRect.height;
	}
	return undefined;
};

type LineAligner = {
	/** Scrolls so the caret's line, at `pos`, is where it belongs; see `createLineAligner`. */
	align: (pos: number) => void;
	/** Ends any easing under way, leaving the scroll where it is. */
	cancel: () => void;
};

/**
 * Keeps the caret's line at `viewportTop`, within two limits: the top of the editor is not scrolled off screen
 * to get there (the content shifts down instead), and the line is kept below the editor's toolbar, which
 * sticks over the content once the editor's top has scrolled away. Holding the line is instant, so it never
 * appears to move; clearing the toolbar eases, so the line visibly settles below it. Everything is re-measured
 * on every `align`: the toolbar can still be growing when the editor mounts. Once the line has been moved clear
 * of the toolbar, that is where it is held: a later move of the content puts it back there instantly, and only
 * a further rise of the toolbar eases it again, even on a call where the toolbar cannot be measured (it
 * re-renders as it grows). The easing moves the line, each frame, by the share of what is left that the
 * ease-out assigns to it, measured afresh, so a raised goal or an outside scroll change (the browser anchoring
 * the scroll) converges on the goal instead of snapping.
 */
const createLineAligner = (
	editorView: EditorView,
	scrollContainer: Element | null,
	viewportTop: number,
	{
		eased = true,
	}: {
		/** Whether clearing the toolbar may ease over time; instant when nothing could cancel an easing. */
		eased?: boolean;
	} = {},
): LineAligner => {
	const keepsPositionAcrossScrollers = isExperimentEnabled(
		'platform_editor_view_to_edit_keep_position',
	);
	/** Content above the scroll container (a host's own toolbar) hides anything higher than the container's top. */
	const lowestVisibleTop = keepsPositionAcrossScrollers
		? getVisibleBounds(editorView, scrollContainer).top
		: Number.NEGATIVE_INFINITY;
	// Where the line rests: the clicked top, raised once the toolbar is found covering it. Never lowered again.
	let goalTop = Math.max(viewportTop, lowestVisibleTop);
	const scrollContainerBy = (container: Element, delta: number) => {
		markProgrammaticScroll();
		if (keepsPositionAcrossScrollers) {
			// A `scrollTop` write animates in a `scroll-behavior: smooth` container (the full-page editor's).
			container.scrollTo({ top: container.scrollTop + delta, behavior: 'instant' });
		} else {
			container.scrollTop += delta;
		}
	};
	/**
	 * Whether the start of the content was on screen before the editor replaced the read view, worked out from
	 * where the clicked line was then (`viewportTop`) and how far below the content's top it sits now. If it
	 * was, the editor's top (and the toolbar there) is kept on screen too, so the content shifts down instead of
	 * the start disappearing. The live scroll position cannot tell: the swap can collapse the container and reset
	 * it. Decided on the first alignment where the frame has a layout.
	 */
	let keepEditorTopVisible: boolean | undefined;

	/**
	 * How far the scroll container may scroll down: when the editor's top is kept visible, no further than keeps
	 * it so; negative when something (this aligner, or the browser anchoring the scroll while the toolbar grows)
	 * has already pushed it past, so this alignment brings it back. Unlimited otherwise, or until the frame has
	 * a layout.
	 */
	const getScrollDownLimit = (caretTop: number): number => {
		const offset = getEditorTopOffset(editorView, scrollContainer);
		if (offset === undefined) {
			return Number.POSITIVE_INFINITY;
		}
		if (keepEditorTopVisible === undefined) {
			const contentTop = editorView.dom.getBoundingClientRect().top;
			const contentTopBeforeSwap = viewportTop - (caretTop - contentTop);
			keepEditorTopVisible =
				contentTopBeforeSwap >= getVisibleBounds(editorView, scrollContainer).top;
		}
		return keepEditorTopVisible ? offset : Number.POSITIVE_INFINITY;
	};

	/** The easing under way: `remaining` is how far the line still had to move after its last frame. */
	let easing: { frame: number; pos: number; progress: number; remaining: number } | null = null;

	const cancel = () => {
		if (easing) {
			cancelAnimationFrame(easing.frame);
			easing = null;
		}
	};

	const easeLineToGoal = (container: Element, pos: number, remaining: number) => {
		const start = performance.now();
		const animation = { frame: 0, pos, progress: 0, remaining };
		const step = (now: number) => {
			// The position can stop existing while the easing runs (an incoming edit); `getCaretTop` would throw.
			if (editorView.isDestroyed || pos > editorView.state.doc.content.size) {
				cancel();
				return;
			}
			const elapsed = Math.min(1, Math.max(0, (now - start) / TOOLBAR_CLEARANCE_MS));
			const eased = easeOut(elapsed);
			const share = eased >= 1 ? 1 : (eased - animation.progress) / (1 - animation.progress);
			animation.progress = eased;
			const stillToMove = getCaretTop(editorView, pos) - goalTop;
			scrollContainerBy(container, stillToMove * share);
			animation.remaining = stillToMove * (1 - share);
			if (elapsed < 1) {
				animation.frame = requestAnimationFrame(step);
			} else {
				easing = null;
			}
		};
		animation.frame = requestAnimationFrame(step);
		easing = animation;
	};

	const align = (pos: number) => {
		if (!scrollContainer || pos > editorView.state.doc.content.size) {
			return;
		}
		const caretTop = getCaretTop(editorView, pos);
		const scrollDownLimit = getScrollDownLimit(caretTop);
		if (easing) {
			// A toolbar that grew raises the goal; the easing absorbs that. Anything else that moved the line off
			// its planned path (content above it resizing) is put straight back.
			const stuckToolbarBottom = getStuckToolbarBottom(editorView, scrollContainer, 0);
			const raised =
				stuckToolbarBottom === undefined
					? 0
					: Math.max(0, stuckToolbarBottom + TOOLBAR_GAP - goalTop);
			goalTop += raised;
			easing.remaining -= raised;
			const shift = Math.min(caretTop - goalTop - easing.remaining, scrollDownLimit);
			if (Math.abs(shift) >= 1) {
				scrollContainerBy(scrollContainer, shift);
			}
			return;
		}
		const keepDelta = Math.min(caretTop - goalTop, scrollDownLimit);
		const stuckToolbarBottom = getStuckToolbarBottom(editorView, scrollContainer, keepDelta);
		if (stuckToolbarBottom !== undefined) {
			goalTop = Math.max(goalTop, stuckToolbarBottom + TOOLBAR_GAP);
		}
		if (Math.abs(keepDelta) >= 1) {
			scrollContainerBy(scrollContainer, keepDelta);
		}
		const clearance = Math.max(0, goalTop - (caretTop - keepDelta));
		if (clearance < 1) {
			return;
		}
		if (!eased || prefersReducedMotion(editorView)) {
			scrollContainerBy(scrollContainer, -clearance);
			return;
		}
		easeLineToGoal(scrollContainer, pos, -clearance);
	};

	return { align, cancel };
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

/** Scrolls the caret into view when it is outside its scroll container or the viewport. */
const keepCaretVisible = (editorView: EditorView, scrollContainer: Element | null): void => {
	const { top, bottom } = getVisibleBounds(editorView, scrollContainer);
	const caret = editorView.coordsAtPos(editorView.state.selection.head);
	if (caret.top >= top && caret.bottom <= bottom) {
		return;
	}
	markProgrammaticScroll();
	const scrollsInnerContainer =
		scrollContainer !== null && scrollContainer !== editorView.dom.ownerDocument.scrollingElement;
	if (scrollsInnerContainer && isExperimentEnabled('platform_editor_view_to_edit_keep_position')) {
		// ProseMirror's scrollIntoView writes `scrollTop`, which a `scroll-behavior: smooth` container (the full-page
		// editor's) animates over several frames, firing a scroll event per frame: longer than the mark above lasts.
		const overshoot = caret.top < top ? caret.top - top : caret.bottom - bottom;
		scrollContainer.scrollTo({ top: scrollContainer.scrollTop + overshoot, behavior: 'instant' });
		return;
	}
	editorView.dispatch(editorView.state.tr.scrollIntoView());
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
 * before paint), re-aligns the caret's line with `lineAligner` and, with `keepCaretOnScreen`, scrolls the caret back
 * into view if it is off screen. Once an edit moves positions, the line is no longer re-aligned (the position now holds other content).
 */
const holdCaret = (
	editorView: EditorView,
	{
		scrollContainer,
		lineAligner,
		alignPos,
		keepCaretOnScreen,
	}: {
		/** The position whose line `lineAligner` keeps; the caret's when not given. */
		alignPos?: number;
		keepCaretOnScreen: boolean;
		lineAligner?: LineAligner;
		scrollContainer: Element | null;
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
		lineAligner?.cancel();
	});

	if (typeof ResizeObserver === 'function') {
		resizeObserver = new ResizeObserver(() => {
			if (editorView.isDestroyed) {
				stop();
				return;
			}
			if (lineAligner) {
				if (keepsPositions(editorView.state.doc)) {
					lineAligner.align(alignedPos);
				} else {
					lineAligner.cancel();
				}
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
		editorView.dispatch(
			state.tr
				.setSelection(TextSelection.near(state.doc.resolve(placedPos)))
				.setMeta(programmaticSelectionMetaKey, true),
		);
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
	// @ts-expect-error TS2322: current noUncheckedIndexedAccess diagnostic.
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
	// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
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
export type MountAlignment = {
	readerScrolled?: boolean;
	/** Ends the mount alignment's easing out from under the toolbar, if one is still under way. */
	stopAligning?: () => void;
	stopListening?: UnbindFn;
};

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
				mountAlignment.stopAligning?.();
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
			// Only `mountAlignment` can end an easing here (on reader input, or when the editor is enabled).
			const lineAligner = createLineAligner(editorView, scrollContainer, initialFocus.viewportTop, {
				eased: mountAlignment !== undefined,
			});
			if (mountAlignment) {
				mountAlignment.stopAligning?.();
				mountAlignment.stopAligning = lineAligner.cancel;
				listenForReaderScroll(editorView, mountAlignment);
			}
			lineAligner.align(alignPos);
		}
		return true;
	}
	if (autoFocusGuard?.(editorView.dom) === false) {
		initialFocus.onResult?.('focusRefused');
		return true;
	}
	mountAlignment?.stopListening?.();
	mountAlignment?.stopAligning?.();
	// Input, not the scroll position: browser scroll anchoring moves the container by itself as content settles.
	const readerScrolledSinceMount = mountAlignment?.readerScrolled === true;
	const viewportTop = readerScrolledSinceMount ? undefined : initialFocus.viewportTop;
	editorView.dispatch(
		editorView.state.tr.setSelection(target).setMeta(programmaticSelectionMetaKey, true),
	);
	// Focus first (ProseMirror focuses with preventScroll): it skips scrolling while the DOM selection is still
	// outside the editor, as it is when the click was on a read view.
	editorView.focus();
	const lineAligner =
		viewportTop === undefined
			? undefined
			: createLineAligner(editorView, scrollContainer, viewportTop);
	lineAligner?.align(alignPos);
	// A reader who scrolled while the editor was disabled keeps their scroll: the caret is placed, off screen. So
	// does a reader looking at a tall leaf node: the caret after it may be off screen.
	const keepCaretOnScreen = !readerScrolledSinceMount && !isLeafAligned;
	if (keepCaretOnScreen) {
		keepCaretVisible(editorView, scrollContainer);
	}
	holdCaret(editorView, { scrollContainer, lineAligner, alignPos, keepCaretOnScreen });
	initialFocus.onResult?.('applied');
	return true;
};
