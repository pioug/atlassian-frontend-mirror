import { akEditorFloatingDialogZIndex } from '@atlaskit/editor-shared-styles/constants';
import { fg } from '@atlaskit/platform-feature-flags/fg';

/** Shared by the popup and observers that need to know where the menu will appear. */
export function getEditorPopupMount(
	anchor: HTMLElement,
	mountTo?: HTMLElement | null,
): { mount: HTMLElement; useTopLayer: boolean; zIndex?: number } {
	const useTopLayer = fg('platform-dst-top-layer') && typeof anchor.showPopover === 'function';
	const enclosingLayer = anchor.closest<HTMLElement>(':is(:popover-open, dialog[open])');
	// A transformed editor mount would apply its transform again to base-layer viewport coordinates.
	const mount =
		useTopLayer &&
		mountTo?.isConnected &&
		mountTo.ownerDocument === anchor.ownerDocument &&
		(!enclosingLayer || enclosingLayer.contains(mountTo))
			? mountTo
			: (enclosingLayer ?? anchor.ownerDocument.body);

	return { mount, useTopLayer, zIndex: useTopLayer ? undefined : akEditorFloatingDialogZIndex };
}
