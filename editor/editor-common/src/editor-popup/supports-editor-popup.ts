import { getDocument } from '@atlaskit/browser-apis';

/** Checks that EditorPopup can mount and measure an anchor in the active document. */
export function supportsEditorPopup(anchor: HTMLElement | null | undefined): anchor is HTMLElement {
	return !!anchor && anchor.isConnected && anchor.ownerDocument === getDocument();
}
