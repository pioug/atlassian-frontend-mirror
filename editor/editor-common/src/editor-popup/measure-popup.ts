import type { EditorPopupMeasure, EditorPopupProps } from './EditorPopup';

/** Measure the unconstrained child, not the already capped scrolling surface. */
export function measurePopup({
	getSize,
	minimumHeight,
	surface,
}: Pick<EditorPopupProps, 'getSize' | 'minimumHeight'> & {
	surface: HTMLElement;
}): EditorPopupMeasure {
	if (getSize) {
		return getSize({ surface });
	}
	const { width, height } = (surface.firstElementChild ?? surface).getBoundingClientRect();
	return {
		preferredWidth: width,
		preferredHeight: height,
		minimumWidth: width,
		minimumHeight: minimumHeight ?? height,
	};
}
