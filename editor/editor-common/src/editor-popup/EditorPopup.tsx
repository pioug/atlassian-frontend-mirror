/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { type ReactNode, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';

import { cssMap, jsx } from '@atlaskit/css';
import { Popover } from '@atlaskit/top-layer/popover/popover';

import { findPopupScroller } from './find-popup-scroller';
import { getEditorPopupMount } from './get-popup-mount';
import { useEditorPopupLayout } from './use-editor-popup-layout';

export type EditorPopupSize = { maxHeight: number; maxWidth: number };

export type EditorPopupMeasure = {
	minimumHeight: number;
	minimumWidth: number;
	preferredHeight: number;
	preferredWidth: number;
};

export type EditorPopupProps = {
	anchor: HTMLElement;
	children: (size: EditorPopupSize | undefined) => ReactNode;
	getSize: (surface: HTMLElement) => EditorPopupMeasure;
	isOpen: boolean;
	placement: 'inline-end';
	pointerEvents?: 'auto' | 'none';
};

const styles = cssMap({
	surface: {
		boxSizing: 'border-box',
		position: 'fixed',
		width: 'max-content',
	},
	unmeasured: { visibility: 'hidden', left: 0, top: 0 },
});

/**
 * Positions an editor popup using the editor's toolbar and viewport. Uses an ADS top-layer Popover
 * when `platform-dst-top-layer` is enabled, and a fixed base-layer portal otherwise so base-layer
 * nested overlays continue to stack above it.
 */
export function EditorPopup({
	anchor,
	isOpen,
	children,
	placement,
	pointerEvents = 'auto',
	getSize,
}: EditorPopupProps): ReactNode {
	const [surface, setSurface] = useState<HTMLDivElement | null>(null);
	const { mount, useTopLayer, zIndex } = getEditorPopupMount(anchor);
	const scroller = useMemo(() => findPopupScroller(anchor), [anchor]);
	const layout = useEditorPopupLayout({
		anchor,
		getSize,
		placement,
		scroller,
		surface,
		isActive: isOpen,
	});
	const size = layout && { maxHeight: layout.maxHeight, maxWidth: layout.maxWidth };
	const positioned = layout !== undefined;

	const surfaceNode = (
		<div
			ref={setSurface}
			css={[styles.surface, !positioned && styles.unmeasured]}
			// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Layout, pointer handling and layer vary by popup.
			style={{ ...layout, pointerEvents, zIndex }}
			data-editor-popup
			data-editor-popup-variant="bounded"
		>
			{children(size)}
		</div>
	);

	if (!useTopLayer) {
		if (!isOpen) {
			return null;
		}
		return createPortal(surfaceNode, mount);
	}

	return createPortal(
		<Popover mode="manual" isOpen={isOpen}>
			{surfaceNode}
		</Popover>,
		mount,
	);
}
