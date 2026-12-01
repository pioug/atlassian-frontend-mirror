import { type MutableRefObject, type RefObject, useRef } from 'react';

import { useLayoutEffect } from '@atlaskit/ds-lib/use-layout-effect';

import { chatPanelWidthVar } from './constants';
import type { LayoutAreaMode } from './layout-area-sizing-context';

type ChatPanelSize = {
	/**
	 * Rendered width of the surface.
	 */
	width: string;
	/**
	 * Width of the grid track the surface occupied, or `0px` while it overlays the layout.
	 */
	inlineWidth: string;
};

/**
 * Observes ChatPanel's rendered width for the two consumers that cannot read it from CSS:
 * legacy hoisted slot sizes, and the exit slide, which starts after the grid releases the track.
 */
export function useChatPanelSize({
	panelRef,
	layout,
	hoistWidth,
	rememberSize,
}: {
	panelRef: RefObject<HTMLElement>;
	layout: LayoutAreaMode | 'responsive';
	/**
	 * Publish the width on the document element.
	 */
	hoistWidth: boolean;
	/**
	 * Keep the last visible size. Disable once exiting so the released track is not recorded.
	 */
	rememberSize: boolean;
}): MutableRefObject<ChatPanelSize> {
	const lastSize = useRef<ChatPanelSize>({ width: '0px', inlineWidth: '0px' });

	useLayoutEffect(() => {
		const panel = panelRef.current;
		if (!panel || (!hoistWidth && !rememberSize)) {
			return;
		}

		let publishedWidth: number | undefined;
		const measure = (width: number) => {
			const pixels = `${width}px`;
			if (hoistWidth && width !== publishedWidth) {
				publishedWidth = width;
				panel.ownerDocument.documentElement.style.setProperty(chatPanelWidthVar, pixels);
			}
			if (rememberSize) {
				// Responsive mode is resolved by CSS, so ask the browser which area it chose.
				const isInline =
					layout === 'inline' ||
					(layout === 'responsive' && getComputedStyle(panel).gridArea === 'chat-panel');
				lastSize.current = { width: pixels, inlineWidth: isInline ? pixels : '0px' };
			}
		};
		measure(panel.getBoundingClientRect().width);
		const observer = new ResizeObserver(([entry]) => {
			measure(entry?.borderBoxSize?.[0]?.inlineSize ?? panel.getBoundingClientRect().width);
		});
		observer.observe(panel, { box: 'border-box' });
		return () => {
			observer.disconnect();
			if (hoistWidth) {
				panel.ownerDocument.documentElement.style.removeProperty(chatPanelWidthVar);
			}
		};
	}, [hoistWidth, layout, panelRef, rememberSize]);

	return lastSize;
}
