import type { EditorPopupMeasure, EditorPopupProps } from './EditorPopup';
import {
	getEditorPopupLayout,
	type EditorPopupLayout,
	type EditorPopupPlacement,
} from './geometry';
import type { PopupBounds } from './read-popup-bounds';

export type PopupStyle = EditorPopupLayout & { overflow?: 'auto' };

/** Movement changes the available space, not the content's preferred size. */
export function positionPopup({
	bounds,
	offset,
	placement,
	size,
	scrolls,
}: {
	bounds: PopupBounds;
	offset?: EditorPopupProps['offset'];
	placement: EditorPopupPlacement;
	size: EditorPopupMeasure;
	scrolls: boolean;
}): PopupStyle {
	const distance = typeof offset === 'function' ? offset({ anchor: bounds.anchor }) : offset;
	const layout = getEditorPopupLayout({
		...bounds,
		...size,
		placement,
		gap: distance?.mainAxis ?? 8,
		crossAxisOffset: distance?.crossAxis ?? 0,
	});
	const constrained =
		size.preferredWidth > layout.maxWidth || size.preferredHeight > layout.maxHeight;
	return scrolls && constrained ? { ...layout, overflow: 'auto' } : layout;
}
