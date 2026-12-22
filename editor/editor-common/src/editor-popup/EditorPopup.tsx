/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { type ReactNode, type RefObject, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { cssMap, jsx } from '@atlaskit/css';
import { Popover } from '@atlaskit/top-layer/popover/popover';
import type { TPopoverCloseReason } from '@atlaskit/top-layer/popover/types';
import { useManualLightDismiss } from '@atlaskit/top-layer/use-manual-light-dismiss';

import { findPopupScroller } from './find-popup-scroller';
import type { EditorPopupPlacement } from './geometry';
import { getEditorPopupMount } from './get-popup-mount';
import type { EditorPopupRect } from './intersect-popup-rects';
import { useEditorPopupLayout } from './use-editor-popup-layout';

export type EditorPopupCloseReason =
	| Exclude<TPopoverCloseReason, 'light-dismiss'>
	| 'click-outside'
	| 'anchor-hidden';

export type EditorPopupSize = { maxHeight: number; maxWidth: number };

type PopupOffset = {
	/** Distance from the anchor in the opening direction. Defaults to 8px and flips with the popup. */
	mainAxis?: number;
	/** Shift along the anchor edge. For a popup opening below, positive moves right in LTR, left in RTL. */
	crossAxis?: number;
};

export type EditorPopupMeasure = {
	minimumHeight: number;
	minimumWidth: number;
	preferredHeight: number;
	preferredWidth: number;
};

type PopupContent =
	| {
			/** The popup measures its content and scrolls when constrained. */
			children: ReactNode;
			getSize?: never;
			minimumHeight?: number;
	  }
	| {
			/** The caller applies the available size and owns scrolling. */
			children: (options: { size: EditorPopupSize | undefined }) => ReactNode;
			/** Report the preferred size before constraints, so shrinking the popup is reversible. */
			getSize: (options: { surface: HTMLElement }) => EditorPopupMeasure;
			minimumHeight?: never;
	  };

export type EditorPopupProps = PopupContent & {
	/** Related controls or portals that own their click behaviour outside the popup. */
	additionalInsideRefs?: readonly RefObject<HTMLElement | null>[];
	anchor: HTMLElement;
	/**
	 * Preferred bounds for the first fit. The boundary sets the horizontal bounds. Its top, or the
	 * active editor's toolbar bottom when that is lower, is a floor for the first fit, and its bottom
	 * extends to the viewport. When neither side fits, the popup uses the whole viewport.
	 */
	boundary?: HTMLElement | null;
	/** Top layer only. Invalid targets and base-layer popups use the enclosing dialog or popover, otherwise the document body. */
	mountTo?: HTMLElement | null;
	/** In pixels. The callback runs during positioning; use the supplied rect instead of reading the DOM. */
	offset?: PopupOffset | ((options: { anchor: EditorPopupRect }) => PopupOffset);
	onClose?: (options: { reason: EditorPopupCloseReason }) => void;
	/** Set initial focus only after the surface becomes visible, for keyboard-opened menus. */
	onInitialFocus?: () => void;
	/** Preferred side. Flips if the popup doesn't fit and the opposite side has more room. */
	placement?: EditorPopupPlacement;
	pointerEvents?: 'auto' | 'none';
	scrollContainer?: HTMLElement | null;
};

const styles = cssMap({
	surface: {
		boxSizing: 'border-box',
		position: 'fixed',
		width: 'max-content',
	},
	unmeasured: { visibility: 'hidden', left: 0, top: 0 },
	intrinsic: { width: 'max-content' },
});

/**
 * Positions an editor popup using the editor's toolbar and viewport. Uses an ADS top-layer Popover
 * when `platform-dst-top-layer` is enabled, and a fixed base-layer portal otherwise so base-layer
 * nested overlays continue to stack above it.
 */
export function EditorPopup({
	additionalInsideRefs = [],
	anchor,
	children,
	onClose,
	onInitialFocus,
	boundary,
	scrollContainer,
	mountTo,
	placement = 'block-end',
	pointerEvents = 'auto',
	getSize,
	minimumHeight,
	offset,
}: EditorPopupProps): ReactNode {
	const [surface, setSurface] = useState<HTMLDivElement | null>(null);
	const popoverRef = useRef<HTMLDivElement>(null);
	const { mount, useTopLayer, zIndex } = getEditorPopupMount(anchor, mountTo);
	const scroller = useMemo(
		() => scrollContainer ?? findPopupScroller(anchor),
		[anchor, scrollContainer],
	);
	const surfaceRef = useMemo(() => ({ current: surface }), [surface]);
	const layout = useEditorPopupLayout({
		anchor,
		boundary,
		getSize,
		minimumHeight,
		offset,
		onClose,
		placement,
		scroller,
		surface,
	});
	const size = layout && { maxHeight: layout.maxHeight, maxWidth: layout.maxWidth };
	const positioned = layout !== undefined;
	const dismiss = ({ reason }: { reason: TPopoverCloseReason }) =>
		onClose?.({ reason: reason === 'light-dismiss' ? 'click-outside' : reason });

	useManualLightDismiss({
		isOpen: positioned && Boolean(onClose),
		mode: useTopLayer ? 'popover' : 'page-surface',
		popoverRef: useTopLayer ? popoverRef : surfaceRef,
		additionalInsideElementRefs: [{ current: anchor }, ...additionalInsideRefs],
		onClose: dismiss,
	});

	const didFocus = useRef(false);
	// ADS binds Escape in a passive effect. Focus must enter the menu after that listener is ready.
	useEffect(() => {
		if (positioned && onInitialFocus && !didFocus.current) {
			didFocus.current = true;
			onInitialFocus();
		}
	}, [onInitialFocus, positioned]);

	const surfaceNode = (
		<div
			ref={setSurface}
			css={[styles.surface, !positioned && styles.unmeasured]}
			// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Layout, pointer handling and layer vary by popup.
			style={{ ...layout, pointerEvents, zIndex }}
			data-editor-popup
			data-editor-popup-variant="bounded"
		>
			{typeof children === 'function' ? (
				children({ size })
			) : (
				<div css={styles.intrinsic}>{children}</div>
			)}
		</div>
	);

	if (!useTopLayer) {
		return createPortal(surfaceNode, mount);
	}

	return createPortal(
		<Popover ref={popoverRef} mode="manual" isOpen onClose={onClose ? dismiss : undefined}>
			{surfaceNode}
		</Popover>,
		mount,
	);
}
