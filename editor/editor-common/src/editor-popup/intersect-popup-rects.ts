export type EditorPopupRect = {
	bottom: number;
	left: number;
	right: number;
	top: number;
};

/** Computes the region visible inside both rectangles. */
export function intersectPopupRects(
	boundary: EditorPopupRect,
	viewport: EditorPopupRect,
): EditorPopupRect {
	return {
		top: Math.max(boundary.top, viewport.top),
		right: Math.min(boundary.right, viewport.right),
		bottom: Math.min(boundary.bottom, viewport.bottom),
		left: Math.max(boundary.left, viewport.left),
	};
}
