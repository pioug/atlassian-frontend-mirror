import { RendererCssClassName } from '../consts';
import { CODE_BLOCK_START_POS_ATTRIBUTE } from '../react/nodes/codeBlock/components/codeBlockStartPos';
import { getPosFromRange } from './index';

export type PositionFromPoint = {
	/** Document position of the character at the point. */
	pos: number;
	/** Viewport top of the line at the point, in px. */
	viewportTop: number;
};

type CaretPoint = { node: Node; offset: number };

const getCaretPoint = (doc: Document, x: number, y: number): CaretPoint | null => {
	// Browsers implement one or both; the DOM typings declare both as always present.
	if (typeof doc.caretPositionFromPoint === 'function') {
		const position = doc.caretPositionFromPoint(x, y);
		return position ? { node: position.offsetNode, offset: position.offset } : null;
	}
	if (typeof doc.caretRangeFromPoint === 'function') {
		const range = doc.caretRangeFromPoint(x, y);
		return range ? { node: range.startContainer, offset: range.startOffset } : null;
	}
	return null;
};

/** Characters of text inside `root` before the caret. */
const countTextToCaret = (root: Element, caret: CaretPoint): number => {
	const range = root.ownerDocument.createRange();
	range.setStart(root, 0);
	range.setEnd(caret.node, caret.offset);
	return range.toString().length;
};

/**
 * Code block text is rendered by a syntax highlighter without positions. The container carries the code
 * block's start position, and the `code` element's text is the node's text (newlines included).
 */
const getCodeBlockPosition = (caretElement: Element, caret: CaretPoint): number | null => {
	const container = caretElement.closest(`[${CODE_BLOCK_START_POS_ATTRIBUTE}]`);
	const code = container?.querySelector('code');
	if (!container || !code || !code.contains(caret.node)) {
		return null;
	}
	const startPos = Number.parseInt(
		container.getAttribute(CODE_BLOCK_START_POS_ATTRIBUTE) ?? '',
		10,
	);
	return Number.isNaN(startPos) ? null : startPos + countTextToCaret(code, caret);
};

/**
 * Table row numbers are rendered in their own cell, outside the document, so they have no position. A point on
 * one stands for its row: move it to the start of the row's first cell.
 */
const redirectFromNumberColumn = (caretElement: Element, caret: CaretPoint): CaretPoint => {
	const numberCell = caretElement.closest(`.${RendererCssClassName.NUMBER_COLUMN}`);
	const firstCell = numberCell
		? Array.from(numberCell.parentElement?.children ?? []).find((cell) => cell !== numberCell)
		: undefined;
	if (!firstCell) {
		return caret;
	}
	const firstText = firstCell.ownerDocument
		.createTreeWalker(firstCell, NodeFilter.SHOW_TEXT)
		.nextNode();
	return firstText ? { node: firstText, offset: 0 } : caret;
};

const getLineTop = (doc: Document, caret: CaretPoint, fallbackTop: number): number => {
	const range = doc.createRange();
	range.setStart(caret.node, caret.offset);
	range.collapse(true);
	// A collapsed range's line box; environments without layout (jsdom) report nothing.
	const rect = range.getClientRects?.()[0] ?? range.getBoundingClientRect?.();
	return rect && rect.height > 0 ? rect.top : fallbackTop;
};

/**
 * Maps a viewport point over rendered ADF (for example a click on a read view that is about to be swapped for
 * the editor) to the document position of the character there, and the viewport top of its line. Uses the
 * same DOM-to-position rules as annotations (`getPosFromRange`). Returns null when the point is outside
 * `root` or on content without positions.
 *
 * Must run against the renderer's layout, before anything replaces it.
 */
export const getPositionFromPoint = (
	root: Element,
	clientX: number,
	clientY: number,
): PositionFromPoint | null => {
	const doc = root.ownerDocument;
	const pointCaret = getCaretPoint(doc, clientX, clientY);
	if (!pointCaret || !root.contains(pointCaret.node)) {
		return null;
	}
	const pointElement =
		pointCaret.node instanceof Element ? pointCaret.node : pointCaret.node.parentElement;
	if (!pointElement) {
		return null;
	}
	const caret = redirectFromNumberColumn(pointElement, pointCaret);
	const caretElement = caret.node instanceof Element ? caret.node : caret.node.parentElement;
	if (!caretElement) {
		return null;
	}
	let pos = getCodeBlockPosition(caretElement, caret);
	if (pos === null) {
		const range = doc.createRange();
		range.setStart(caret.node, caret.offset);
		range.collapse(true);
		const position = getPosFromRange(range);
		pos = position === false ? null : position.from;
	}
	return pos === null ? null : { pos, viewportTop: getLineTop(doc, caret, clientY) };
};
