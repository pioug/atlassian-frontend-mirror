import { useLayoutEffect, useState } from 'react';

import type { EditorPopupProps } from './EditorPopup';
import { getEditorPopupLayout, type EditorPopupLayout } from './geometry';
import { observePopupLayout } from './observe-popup-layout';
import { readPopupBounds, type PopupBounds } from './read-popup-bounds';

type PopupLayoutOptions = Pick<EditorPopupProps, 'anchor' | 'getSize' | 'placement'> & {
	isActive: boolean;
	scroller: HTMLElement | null;
	surface: HTMLElement | null;
};

/** Tracks the layout for the lifetime of an open popup. */
export function useEditorPopupLayout({
	anchor,
	getSize,
	isActive,
	placement,
	scroller,
	surface,
}: PopupLayoutOptions): EditorPopupLayout | undefined {
	const [layout, setLayout] = useState<EditorPopupLayout>();

	useLayoutEffect(() => {
		const view = anchor.ownerDocument.defaultView;
		if (!isActive || !surface || !view) {
			setLayout(undefined);
			return;
		}

		const elements = { anchor, scroller, surface, view };
		let bounds: PopupBounds | undefined;
		const resizeContent = () => {
			if (!bounds) {
				return;
			}
			const next = getEditorPopupLayout({
				...bounds,
				...getSize(surface),
				gap: 8,
				placement,
			});
			setLayout((previous) =>
				previous?.top === next.top &&
				previous.left === next.left &&
				previous.maxWidth === next.maxWidth &&
				previous.maxHeight === next.maxHeight
					? previous
					: next,
			);
		};
		const observer = observePopupLayout(elements, {
			resizeContent,
			measure: (anchorRect, toolbar, isClipped) => {
				bounds = isClipped ? undefined : readPopupBounds(elements, anchorRect, toolbar);
				if (!bounds) {
					setLayout(undefined);
					return false;
				}
				resizeContent();
				return true;
			},
		});
		return () => observer.disconnect();
	}, [anchor, getSize, isActive, placement, scroller, surface]);
	return layout;
}
