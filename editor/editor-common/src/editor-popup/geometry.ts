import { intersectPopupRects, type EditorPopupRect } from './intersect-popup-rects';

export type EditorPopupPlacement = 'block-start' | 'block-end' | 'inline-start' | 'inline-end';

export type EditorPopupAlign = 'start' | 'center';

type EditorPopupGeometry = {
	align?: EditorPopupAlign;
	anchor: EditorPopupRect;
	boundary: EditorPopupRect;
	flip?: boolean;
	gap: number;
	isRtl: boolean;
	minimumHeight: number;
	minimumWidth: number;
	placement: EditorPopupPlacement;
	preferredHeight: number;
	preferredWidth: number;
	skid?: number;
	viewport: EditorPopupRect;
};

export type EditorPopupLayout = {
	left: number;
	maxHeight: number;
	maxWidth: number;
	top: number;
};

/** The popup opens along the main axis and aligns with the anchor along the cross axis. */
function getPlacementAxes(geometry: EditorPopupGeometry) {
	const { placement, isRtl, preferredHeight, preferredWidth, minimumHeight, minimumWidth } =
		geometry;
	const vertical = {
		start: 'top',
		end: 'bottom',
		preferred: preferredHeight,
		minimum: Math.min(minimumHeight, preferredHeight),
	} as const;
	const horizontal = {
		start: 'left',
		end: 'right',
		preferred: preferredWidth,
		minimum: Math.min(minimumWidth, preferredWidth),
	} as const;

	const opensVertically = placement === 'block-start' || placement === 'block-end';
	const rightPlacement = isRtl ? 'inline-start' : 'inline-end';
	return {
		opensVertically,
		main: opensVertically ? vertical : horizontal,
		cross: opensVertically ? horizontal : vertical,
		preferEnd: placement === 'block-end' || placement === rightPlacement,
		alignFromRight: opensVertically && isRtl,
	};
}

type PlacementAxes = ReturnType<typeof getPlacementAxes>;

function chooseSide(
	{ anchor, gap, flip = true }: EditorPopupGeometry,
	{ main, preferEnd }: PlacementAxes,
	bounds: EditorPopupRect,
) {
	// When the side is fixed, leave the same gap at the viewport edge as at the anchor.
	const edgeInset = flip ? 0 : gap;
	const start = bounds[main.start] + edgeInset;
	const end = bounds[main.end] - edgeInset;
	const beforeAnchor = anchor[main.start] - gap;
	const afterAnchor = anchor[main.end] + gap;
	const spaceBefore = Math.max(0, Math.min(end, beforeAnchor) - start);
	const spaceAfter = Math.max(0, end - Math.max(start, afterAnchor));

	const preferredSpace = preferEnd ? spaceAfter : spaceBefore;
	const oppositeSpace = preferEnd ? spaceBefore : spaceAfter;
	const shouldFlip = flip && preferredSpace < main.preferred && oppositeSpace > preferredSpace;
	return {
		start,
		end,
		atEnd: shouldFlip ? !preferEnd : preferEnd,
		available: shouldFlip ? oppositeSpace : preferredSpace,
	};
}

/** Fall back to the viewport if either axis is too small for a usable popup. */
function choosePlacement(geometry: EditorPopupGeometry, axes: PlacementAxes) {
	const { boundary, viewport } = geometry;
	const { main, cross } = axes;
	const editor = intersectPopupRects(boundary, viewport);
	const side = chooseSide(geometry, axes, editor);
	const crossSpace = editor[cross.end] - editor[cross.start];
	if (side.available >= main.minimum && crossSpace >= cross.minimum) {
		return { bounds: editor, side };
	}
	return { bounds: viewport, side: chooseSide(geometry, axes, viewport) };
}

function clampStart(position: number, start: number, end: number, size: number): number {
	const latestStart = end - size;
	return Math.max(start, Math.min(position, latestStart));
}

function positionOnMainAxis(
	{ anchor, gap }: EditorPopupGeometry,
	{ main }: PlacementAxes,
	{ start, end, atEnd, available }: ReturnType<typeof chooseSide>,
) {
	// If even the viewport can't fit the minimum on an allowed side, overlap the anchor.
	const room = available >= main.minimum ? available : end - start;
	const size = Math.min(main.preferred, Math.max(0, room));
	const position = atEnd ? anchor[main.end] + gap : anchor[main.start] - gap - size;
	return { position: clampStart(position, start, end, size), size };
}

function positionOnCrossAxis(
	{ anchor, align, skid = 0 }: EditorPopupGeometry,
	{ cross, alignFromRight }: PlacementAxes,
	bounds: EditorPopupRect,
) {
	const start = bounds[cross.start];
	const end = bounds[cross.end];
	const size = Math.min(cross.preferred, Math.max(0, end - start));
	const anchorStart = anchor[cross.start];
	const anchorEnd = anchor[cross.end];
	const offset = alignFromRight ? -skid : skid;

	let position = anchorStart;
	if (align === 'center') {
		position = Math.round((anchorStart + anchorEnd - size) / 2);
	} else if (alignFromRight) {
		position = anchorEnd - size;
	}
	return { position: clampStart(position + offset, start, end, size), size };
}

/** Resolve logical placement to viewport coordinates and the maximum usable popup size. */
export function getEditorPopupLayout(geometry: EditorPopupGeometry): EditorPopupLayout {
	const axes = getPlacementAxes(geometry);
	const { bounds, side } = choosePlacement(geometry, axes);
	const main = positionOnMainAxis(geometry, axes, side);
	const cross = positionOnCrossAxis(geometry, axes, bounds);

	const vertical = axes.opensVertically ? main : cross;
	const horizontal = axes.opensVertically ? cross : main;
	return {
		top: vertical.position,
		left: horizontal.position,
		maxHeight: vertical.size,
		maxWidth: horizontal.size,
	};
}
