import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';

import {
	SSR_IFRAME_ATTR,
	SSR_IFRAME_HEIGHT_ATTR,
	SSR_IFRAME_PARKING_ATTR,
	SSR_IFRAME_PARKING_SLOT_ATTR,
	SSR_IFRAME_WIDTH_ATTR,
} from './nativeEmbedSsrIframeAttrs';

/**
 * `native_embeds_ssr_whiteboard_iframe`: keeps a native-embed iframe that the server started
 * inside the editor's SSR HTML (live docs) alive while ProseMirror replaces that HTML.
 *
 * The editor's server render can include a whiteboard embed `<iframe>` so the board starts loading
 * while the page is still parsing. On the client, ProseMirror builds fresh node views and discards
 * the server DOM before the native-embed component mounts, which would destroy the iframe. Called
 * from the extension node view while the server DOM is still in place, this moves the iframe into
 * a hidden slot, where the native-embed component adopts it (`adoptSsrIframe` in
 * `@atlaskit/native-embeds-common/ssr-iframe`).
 *
 * The slot is needed because the node view's own DOM isn't in the document yet when it is created,
 * and moving the iframe into a detached element would disconnect and reload it.
 */

// Do not fall back to insertBefore/appendChild: those disconnect the iframe and reload it.
type MoveTarget = Element & { moveBefore: (node: Node, child: Node | null) => void };

const isMoveBeforeSupported = (): boolean =>
	typeof Element !== 'undefined' && 'moveBefore' in Element.prototype;

const escapeAttr = (value: string): string =>
	typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
		? CSS.escape(value)
		: value.replace(/["\\]/gu, '\\$&');

/**
 * How long a parked iframe waits to be adopted. If the native-embed component never mounts (the
 * extension fails to load, the node is removed first, or the editor is torn down), nothing else
 * releases the iframe, so it is removed after this.
 */
export const SSR_IFRAME_PARKING_TIMEOUT_MS = 30_000;

const getNonEmptyString = (value: unknown): string | undefined =>
	typeof value === 'string' && value.length > 0 ? value : undefined;

/**
 * The key the server iframe was rendered with: the embed's macro ID, or its `localId` when it has
 * none (an embed made from a link has no macro ID in a live doc's collab draft). Mirrors
 * `getSsrIframeKey` in `@atlaskit/native-embeds-common/ssr-iframe`.
 */
const getSsrIframeKey = (node: PMNode): string | undefined =>
	getNonEmptyString(node.attrs?.parameters?.macroMetadata?.macroId?.value) ??
	getNonEmptyString(node.attrs?.localId);

/**
 * SSR iframe keys already tried, per editor root. A server iframe can only be parked on the editor's first
 * mount over its server HTML. Later node views for the same embed (drag and drop, undo, cut and paste,
 * layout changes) skip the DOM scan, and can't take an iframe that still carries the SSR attribute.
 */
const attemptedSsrIframeKeysByRoot = new WeakMap<Element, Set<string>>();

const markAttempted = (root: Element, ssrIframeKey: string): boolean => {
	let attempted = attemptedSsrIframeKeysByRoot.get(root);
	if (!attempted) {
		attempted = new Set<string>();
		attemptedSsrIframeKeysByRoot.set(root, attempted);
	}
	if (attempted.has(ssrIframeKey)) {
		return false;
	}
	attempted.add(ssrIframeKey);
	return true;
};

const getParkingLot = (doc: Document): Element => {
	const existing = doc.querySelector(`[${SSR_IFRAME_PARKING_ATTR}]`);
	if (existing) {
		return existing;
	}
	const lot = doc.createElement('div');
	lot.setAttribute(SSR_IFRAME_PARKING_ATTR, '');
	// Fixed and 0x0, so the lot and its slots never add to the page's size or scroll area. Hidden, so
	// parked iframes stay out of view, the accessibility tree and the focus order; a hidden iframe keeps
	// loading, and adoption moves it out of the lot, which makes it visible again.
	lot.style.cssText =
		'position:fixed;top:0;left:0;width:0;height:0;overflow:hidden;pointer-events:none;visibility:hidden;';
	doc.body.appendChild(lot);
	return lot;
};

/**
 * Size used when the server iframe carries none, matching the native-embed placeholder's fallback
 * (`NATIVE_EMBED_INITIAL_LAYOUT_FALLBACK_ASPECT_RATIO` in native-embeds-common).
 */
const FALLBACK_SLOT_WIDTH_PX = 760;
const FALLBACK_SLOT_ASPECT_RATIO = 760 / 600;

const readSizeAttr = (iframe: HTMLIFrameElement, attr: string): number | undefined => {
	const value = Number(iframe.getAttribute(attr));
	return Number.isFinite(value) && value > 0 ? value : undefined;
};

/**
 * The parked iframe fills its slot, so the slot needs the embed's real size: at 0x0 the board would
 * lay out and fit its viewport at zero size, then load off-centre once adopted. The size comes from
 * the ADF (written on the iframe by the server), not from measuring, so parking forces no layout.
 */
const getSlotStyle = (iframe: HTMLIFrameElement): string => {
	const width = readSizeAttr(iframe, SSR_IFRAME_WIDTH_ATTR) ?? FALLBACK_SLOT_WIDTH_PX;
	const height =
		readSizeAttr(iframe, SSR_IFRAME_HEIGHT_ATTR) ?? Math.round(width / FALLBACK_SLOT_ASPECT_RATIO);
	// Fixed at the viewport origin rather than at the embed's position: the slot is hidden, so only its
	// size matters, and a fixed box can't extend the page's scroll area or go stale as content reflows.
	// Hidden on the slot too, in case the lot was created by another parking module.
	return `position:fixed;top:0;left:0;width:${width}px;height:${height}px;overflow:hidden;pointer-events:none;visibility:hidden;`;
};

/**
 * Parks the server-started iframe for this native-embed node, if the editor's SSR DOM (`root`)
 * still contains one. Only the first call for an SSR iframe key in an editor scans the DOM. Returns
 * true when an iframe was parked.
 */
export const parkNativeEmbedSsrIframe = (root: Element, node: PMNode): boolean => {
	const ssrIframeKey = getSsrIframeKey(node);
	if (!ssrIframeKey || !isMoveBeforeSupported() || !markAttempted(root, ssrIframeKey)) {
		return false;
	}
	const iframe = root.querySelector<HTMLIFrameElement>(
		`iframe[${SSR_IFRAME_ATTR}="${escapeAttr(ssrIframeKey)}"]`,
	);
	const doc = root.ownerDocument;
	if (!iframe || !doc?.body) {
		return false;
	}
	const view = doc.defaultView;
	const slot = doc.createElement('div');
	slot.setAttribute(SSR_IFRAME_PARKING_SLOT_ATTR, ssrIframeKey);
	slot.style.cssText = getSlotStyle(iframe);
	getParkingLot(doc).appendChild(slot);
	try {
		(slot as MoveTarget).moveBefore(iframe, null);
	} catch {
		slot.remove();
		return false;
	}
	(view ?? globalThis).setTimeout(() => {
		// Adoption moves the iframe out and removes the slot, so this only removes an unadopted one.
		if (iframe.parentElement === slot) {
			iframe.remove();
		}
		slot.remove();
	}, SSR_IFRAME_PARKING_TIMEOUT_MS);
	return true;
};
