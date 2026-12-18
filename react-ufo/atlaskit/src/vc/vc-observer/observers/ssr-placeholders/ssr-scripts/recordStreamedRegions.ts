import type { SSRStreamedRegion } from '../../../../../common/vc/types';

// react-dom/server writes segment ids as `S:` plus a hex counter (`S:0` … `S:9`, `S:a` …).
const STREAM_SEGMENT_ID = /^S:[0-9a-f]+$/;
const NON_VISUAL_TAGS = new Set(['SCRIPT', 'TEMPLATE', 'STYLE', 'LINK', 'META', 'NOSCRIPT']);
// How far to look below a moved node that has no box of its own (`display: contents`, an empty
// wrapper) for the descendants that do.
const MAX_BOX_DEPTH = 3;

// React moves a segment's child nodes as they are: elements, and bare text when a boundary's
// content is only text (`<Suspense fallback={…}>{title}</Suspense>`).
type VisualNode = Element | Text;

type PendingRegion = {
	id: string;
	swapTime: number;
	nodes: VisualNode[];
};

type Bounds = { left: number; top: number; right: number; bottom: number };

function isStreamSegment(node: Node): node is Element {
	return node instanceof Element && STREAM_SEGMENT_ID.test(node.id);
}

function isVisualNode(node: Node): node is VisualNode {
	if (!node.isConnected) {
		return false;
	}
	if (node instanceof Element) {
		return !NON_VISUAL_TAGS.has(node.tagName) && node.closest('[hidden]') === null;
	}
	return (
		node instanceof Text &&
		node.data.trim() !== '' &&
		node.parentElement !== null &&
		node.parentElement.closest('[hidden]') === null
	);
}

function getRect(node: VisualNode): DOMRect | undefined {
	if (node instanceof Element) {
		return node.getBoundingClientRect();
	}
	// Text has no box of its own; a range around it measures the line boxes it renders into.
	const range = node.ownerDocument.createRange();
	range.selectNodeContents(node);
	return range.getBoundingClientRect?.();
}

function addBox(node: VisualNode, bounds: Bounds, depth: number) {
	const rect = getRect(node);
	if (rect && (rect.width > 0 || rect.height > 0)) {
		bounds.left = Math.min(bounds.left, rect.left);
		bounds.top = Math.min(bounds.top, rect.top);
		bounds.right = Math.max(bounds.right, rect.right);
		bounds.bottom = Math.max(bounds.bottom, rect.bottom);
		return;
	}
	if (node instanceof Element && depth < MAX_BOX_DEPTH) {
		Array.from(node.children).forEach((child) => {
			if (!NON_VISUAL_TAGS.has(child.tagName)) {
				addBox(child, bounds, depth + 1);
			}
		});
	}
}

function unionRect(nodes: VisualNode[]): SSRStreamedRegion['rect'] | null {
	const bounds: Bounds = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity };
	nodes.forEach((node) => addBox(node, bounds, 0));
	if (bounds.left === Infinity) {
		return null;
	}
	return {
		x: bounds.left,
		y: bounds.top,
		width: bounds.right - bounds.left,
		height: bounds.bottom - bounds.top,
	};
}

/**
 * Finds the segments React revealed in this batch of mutations, with the nodes it moved out of
 * each one. React moves every child of the hidden segment into the boundary, so the segment's own
 * removal records list exactly what was revealed, whatever else changed in the same task.
 *
 * Returns undefined, without allocating, when no segment was revealed: the common case while the
 * parser inserts nodes.
 */
function getRevealedSegments(records: MutationRecord[]): Map<Element, VisualNode[]> | undefined {
	let revealed: Map<Element, VisualNode[]> | undefined;
	for (const record of records) {
		for (let i = 0; i < record.removedNodes.length; i++) {
			const node = record.removedNodes[i];
			// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
			if (isStreamSegment(node)) {
				if (!revealed) {
					revealed = new Map();
				}
				if (!revealed.has(node)) {
					revealed.set(node, []);
				}
			}
		}
	}
	if (!revealed) {
		return undefined;
	}
	for (const record of records) {
		const moved = revealed.get(record.target as Element);
		if (moved) {
			Array.from(record.removedNodes)
				.filter(isVisualNode)
				.forEach((node) => moved.push(node));
		}
	}
	return revealed;
}

/**
 * Hidden segments arrive after the shell. Observing each one directly means its children's moves
 * are reported after React has detached it, without relying on transient observer registrations.
 */
function observeNewSegments(records: MutationRecord[], observer: MutationObserver) {
	for (const record of records) {
		for (let i = 0; i < record.addedNodes.length; i++) {
			const node = record.addedNodes[i];
			// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
			if (isStreamSegment(node)) {
				observer.observe(node, { childList: true });
			}
		}
	}
}

/**
 * Records when and where each streamed Suspense segment is revealed during SSR streaming.
 *
 * React's streaming runtime reveals a segment by removing its hidden `<div id="S:n">` and moving
 * its children in place of the boundary fallback, all in one task. Those swaps happen while the
 * HTML is still parsing, before the UFO VC observer exists, so they leave no other trace.
 *
 * Must run before the first body chunk. Regions are measured in the next animation frame, which
 * also stands in for paint time: frames do not run while a render-blocking stylesheet is pending.
 * The first frame after the recorder starts stands in for the shell's paint. Recording stops at
 * DOMContentLoaded, when the stream has been fully parsed.
 *
 * Cost: the observer sees every node the parser inserts until DOMContentLoaded. Each callback is
 * a scan of the records' node lists, with no allocation unless a segment arrived or was revealed.
 */
export function recordStreamedRegions(document: Document, window: Window): void {
	if (
		typeof MutationObserver !== 'function' ||
		typeof window.requestAnimationFrame !== 'function' ||
		window.__SSR_STREAMED_REGIONS__ ||
		document.readyState !== 'loading'
	) {
		return;
	}

	const regions: SSRStreamedRegion[] = [];
	let pending: PendingRegion[] = [];
	let frameRequested = false;

	const state: NonNullable<Window['__SSR_STREAMED_REGIONS__']> = {
		installedAt: window.performance.now(),
		regions,
		pendingCount: 0,
		done: false,
	};
	window.__SSR_STREAMED_REGIONS__ = state;

	window.requestAnimationFrame((frameTime) => {
		state.shellPaintTime = Math.max(state.installedAt, frameTime);
	});

	const measurePending = (frameTime: number) => {
		frameRequested = false;
		const batch = pending;
		pending = [];
		batch.forEach(({ id, swapTime, nodes }) => {
			const rect = unionRect(nodes);
			if (rect) {
				// A frame's timestamp is when the frame began, which can be just before the swap.
				regions.push({ id, swapTime, paintTime: Math.max(swapTime, frameTime), rect });
			}
		});
		state.pendingCount = pending.length;
	};

	const observer = new MutationObserver((records) => {
		observeNewSegments(records, observer);
		const revealed = getRevealedSegments(records);
		if (!revealed) {
			return;
		}
		const swapTime = window.performance.now();
		revealed.forEach((nodes, segment) => {
			if (nodes.length > 0) {
				pending.push({ id: segment.id, swapTime, nodes });
			}
		});
		state.pendingCount = pending.length;
		if (pending.length > 0 && !frameRequested) {
			frameRequested = true;
			window.requestAnimationFrame(measurePending);
		}
	});

	observer.observe(document.documentElement, { childList: true, subtree: true });
	document
		.querySelectorAll('[hidden][id^="S:"]')
		.forEach(
			(segment) => isStreamSegment(segment) && observer.observe(segment, { childList: true }),
		);

	document.addEventListener(
		'DOMContentLoaded',
		() => {
			observer.disconnect();
			state.done = true;
		},
		{ once: true },
	);
}
