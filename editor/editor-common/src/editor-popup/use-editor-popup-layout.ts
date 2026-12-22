import { useLayoutEffect, useRef, useState } from 'react';

import type { EditorPopupMeasure, EditorPopupProps } from './EditorPopup';
import type { EditorPopupPlacement } from './geometry';
import { measurePopup } from './measure-popup';
import { observePopupLayout } from './observe-popup-layout';
import { positionPopup, type PopupStyle } from './position-popup';
import { readPopupBounds, type PopupBounds } from './read-popup-bounds';

type PopupLayoutOptions = Pick<
	EditorPopupProps,
	'anchor' | 'boundary' | 'getSize' | 'minimumHeight' | 'offset' | 'onClose'
> & {
	placement: EditorPopupPlacement;
	scroller: HTMLElement | null;
	surface: HTMLElement | null;
};

/** Tracks the layout for the lifetime of an open popup. */
export function useEditorPopupLayout({
	anchor,
	boundary,
	getSize,
	minimumHeight,
	offset,
	onClose,
	placement,
	scroller,
	surface,
}: PopupLayoutOptions): PopupStyle | undefined {
	const [layout, setLayout] = useState<PopupStyle>();
	const canClose = Boolean(onClose);
	const callbacks = useRef({ offset, getSize, onClose });
	const update = useRef<(contentChanged: boolean) => void>();

	useLayoutEffect(() => {
		const contentChanged = callbacks.current.getSize !== getSize;
		const offsetChanged = callbacks.current.offset !== offset;
		callbacks.current = { offset, getSize, onClose };
		if (contentChanged || offsetChanged) {
			update.current?.(contentChanged);
		}
	}, [offset, getSize, onClose]);

	useLayoutEffect(() => {
		const view = anchor.ownerDocument.defaultView;
		if (!surface || !view) {
			setLayout(undefined);
			return;
		}

		const elements = { anchor, boundary, scroller, surface, view };
		let bounds: PopupBounds | undefined;
		let size: EditorPopupMeasure | undefined;
		const position = (contentChanged: boolean) => {
			if (!bounds) {
				return;
			}
			const { getSize, offset } = callbacks.current;
			if (!size || contentChanged) {
				size = measurePopup({ surface, getSize, minimumHeight });
			}
			const next = positionPopup({
				bounds,
				offset,
				placement,
				size,
				scrolls: !getSize,
			});
			setLayout((previous) =>
				previous?.top === next.top &&
				previous.left === next.left &&
				previous.maxWidth === next.maxWidth &&
				previous.maxHeight === next.maxHeight &&
				previous.overflow === next.overflow
					? previous
					: next,
			);
		};
		let notifyOnHide = canClose;
		const observer = observePopupLayout(elements, {
			resizeContent: () => position(true),
			measure: ({ anchorRect, toolbar, isClipped, contentChanged }) => {
				bounds = isClipped ? undefined : readPopupBounds(elements, anchorRect, toolbar);
				if (!bounds) {
					size = undefined;
					setLayout(undefined);
					if (notifyOnHide) {
						callbacks.current.onClose?.({ reason: 'anchor-hidden' });
					}
					notifyOnHide = false;
					return false;
				}
				notifyOnHide = canClose;
				position(contentChanged);
				return true;
			},
		});
		update.current = position;
		return () => {
			update.current = undefined;
			observer.disconnect();
		};
	}, [anchor, boundary, canClose, minimumHeight, placement, scroller, surface]);
	return layout;
}
