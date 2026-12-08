/**
 * `native_embeds_ssr_whiteboard_iframe`: native-embed iframes started from server HTML.
 *
 * The host page's SSR placeholder renders a real `<iframe>` so the embed starts loading while the
 * host page is still parsing, instead of after hydration + manifest load + Smart Link resolution.
 * This module is the shared contract between:
 * - the SSR placeholder (renders the iframe with these attributes and deterministic bridge IDs),
 * - the placeholder's client-side hydration render (parks the iframe before React removes it when
 *   the renderer swaps SSR handlers for manifest handlers), and
 * - the native-embed client component (adopts the parked iframe instead of creating a new one,
 *   and parks it again when it unmounts, so a remount can adopt it again).
 *
 * Moving an iframe normally reloads it. `Element.prototype.moveBefore` (Chromium 133+) moves it
 * while keeping its browsing context, so parking/adoption only happens where it is supported;
 * elsewhere the SSR iframe is left for React to remove and the client creates its own (no gain,
 * but no breakage).
 *
 * Must stay free of bridge / experience-service imports: it is imported by SSR code.
 */

import { getDocument } from '@atlaskit/browser-apis';

/** Rollout gate shared by the platform and Confluence halves of the feature. */
export const NATIVE_EMBED_SSR_IFRAME_GATE = 'native_embeds_ssr_whiteboard_iframe';

/** Marks an SSR-started iframe. Value: the key of the embed it belongs to (`getSsrIframeKey`). */
export const SSR_IFRAME_ATTR = 'data-native-embed-ssr-iframe';
/** Bridge host (parent) client ID the SSR iframe was started with. */
export const SSR_IFRAME_HOST_ID_ATTR = 'data-native-embed-ssr-host-id';
/** Bridge child client ID the SSR iframe was started with. */
export const SSR_IFRAME_CHILD_ID_ATTR = 'data-native-embed-ssr-child-id';
/** Marks the container that holds parked iframes. */
export const SSR_IFRAME_PARKING_ATTR = 'data-native-embed-ssr-parking';
/**
 * Marks a slot that an SSR iframe was parked in outside this module's registry, e.g. by the editor
 * before ProseMirror replaces its server HTML (live docs). Value: the SSR iframe key
 * (`getSsrIframeKey`).
 */
export const SSR_IFRAME_PARKING_SLOT_ATTR = 'data-native-embed-ssr-parking-slot';
/**
 * Width and height in px that the embed's ADF resolves to (`resolveNativeEmbedInitialLayout`), set
 * on the SSR iframe so the editor can size its parking slot without measuring layout. The width is
 * absent when the embed has no stored or default width (it fills the column).
 */
export const SSR_IFRAME_WIDTH_ATTR = 'data-native-embed-ssr-width';
export const SSR_IFRAME_HEIGHT_ATTR = 'data-native-embed-ssr-height';

/**
 * The key that ties an SSR-started iframe to its embed, on the server and on the client: the
 * `SSR_IFRAME_ATTR` value, the base of the child client ID, and the ID parking and adoption use.
 *
 * The embed's macro ID, or its ADF `localId` when it has none. An embed made from a link (the
 * editor's card-to-native-embed transform) has no macro ID in a live doc's collab draft, which the
 * editor's server render reads. Confluence adds one only to the published body, and generates a new
 * one on every load. The editor's parking (`parkNativeEmbedSsrIframe` in editor-common) reads the
 * same key.
 */
export const getSsrIframeKey = ({
	localId,
	macroId,
}: {
	localId?: string | null;
	macroId?: string | null;
}): string | undefined => macroId || localId || undefined;

/**
 * Deterministic child client ID for an SSR-started embed, from its `getSsrIframeKey`. Only needs to
 * be unique among the embeds of one host window; macro IDs and local IDs are unique per page.
 */
export const getSsrEmbedChildClientId = (ssrIframeKey: string): string =>
	`native-embed-ssr-${ssrIframeKey}`;

/**
 * Deterministic host client ID for a page that SSR-started embeds. Includes the content ID so a
 * nested embedded page (its own window and host) never shares an ID with its parent host.
 */
export const getSsrEmbedHostClientId = (contentId: string): string =>
	`native-embed-ssr-host-${contentId}`;

type MoveBeforeElement = Element & { moveBefore: (node: Node, child: Node | null) => void };

export const isMoveBeforeSupported = (): boolean =>
	typeof Element !== 'undefined' && 'moveBefore' in Element.prototype;

const moveInto = (parent: Element, node: Element): void => {
	(parent as MoveBeforeElement).moveBefore(node, null);
};

const escapeAttr = (value: string): string =>
	typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
		? CSS.escape(value)
		: value.replace(/["\\]/g, '\\$&');

/**
 * How long an iframe parked by `reparkSsrIframe` waits for its embed to mount again. If nothing
 * adopts it by then, the embed was removed rather than remounted, and the iframe is removed.
 */
export const SSR_IFRAME_REPARK_TIMEOUT_MS = 30_000;

/** Iframes parked by `parkSsrIframe` or `reparkSsrIframe`, by SSR iframe key. */
const parked = new Map<string, HTMLIFrameElement>();
/** Removal timers of iframes parked by `reparkSsrIframe`, by SSR iframe key. */
const reparkTimers = new Map<string, ReturnType<typeof setTimeout>>();
let parkingLot: HTMLDivElement | null = null;

const clearReparkTimer = (ssrIframeKey: string): void => {
	const timer = reparkTimers.get(ssrIframeKey);
	if (timer !== undefined) {
		clearTimeout(timer);
		reparkTimers.delete(ssrIframeKey);
	}
};

const getParkingLot = (doc: Document): HTMLDivElement => {
	if (!parkingLot || !parkingLot.isConnected) {
		parkingLot = doc.createElement('div');
		parkingLot.setAttribute(SSR_IFRAME_PARKING_ATTR, '');
		parkingLot.style.cssText =
			'position:absolute;top:0;left:0;width:0;height:0;overflow:visible;pointer-events:none;';
		doc.body.appendChild(parkingLot);
	}
	return parkingLot;
};

/** Slot holding an SSR iframe that was parked outside this module's registry (by the editor). */
const getExternalParkingSlot = (iframe: HTMLIFrameElement): Element | null => {
	const parent = iframe.parentElement;
	return parent?.hasAttribute(SSR_IFRAME_PARKING_SLOT_ATTR) ? parent : null;
};

/** Finds the SSR iframe for an SSR iframe key: parked, or still inside its SSR placeholder. */
export function findSsrIframe(ssrIframeKey: string): HTMLIFrameElement | undefined {
	const parkedIframe = parked.get(ssrIframeKey);
	if (parkedIframe?.isConnected) {
		return parkedIframe;
	}
	return (
		getDocument()?.querySelector<HTMLIFrameElement>(
			`iframe[${SSR_IFRAME_ATTR}="${escapeAttr(ssrIframeKey)}"]`,
		) ?? undefined
	);
}

/**
 * Moves an SSR iframe out of its placeholder into an absolutely positioned slot at the same
 * document position and size, so it keeps loading (and stays visible) while React swaps the
 * placeholder for the native-embed component. Call before React removes the placeholder, e.g.
 * from a `useLayoutEffect` cleanup. Returns false when the iframe could not be parked.
 */
export function parkSsrIframe(ssrIframeKey: string, iframe: HTMLIFrameElement): boolean {
	const doc = getDocument();
	if (
		!doc ||
		!isMoveBeforeSupported() ||
		!iframe.isConnected ||
		parked.get(ssrIframeKey) === iframe
	) {
		return false;
	}
	const rect = iframe.getBoundingClientRect();
	const slot = doc.createElement('div');
	slot.style.cssText = `position:absolute;top:${rect.top + window.scrollY}px;left:${
		rect.left + window.scrollX
	}px;width:${rect.width}px;height:${rect.height}px;`;
	getParkingLot(doc).appendChild(slot);
	try {
		moveInto(slot, iframe);
	} catch {
		slot.remove();
		return false;
	}
	parked.set(ssrIframeKey, iframe);
	return true;
}

/**
 * Fallback slot size, matching the native-embed placeholder's default layout
 * (`NATIVE_EMBED_INITIAL_LAYOUT_FALLBACK_ASPECT_RATIO`) and the editor's parking slot.
 */
const REPARK_FALLBACK_WIDTH_PX = 760;
const REPARK_FALLBACK_ASPECT_RATIO = 760 / 600;

const readSizeAttr = (iframe: HTMLIFrameElement, attr: string): number | undefined => {
	const value = Number(iframe.getAttribute(attr));
	return Number.isFinite(value) && value > 0 ? value : undefined;
};

const toPositiveSize = (value: number | undefined): number | undefined =>
	value !== undefined && Number.isFinite(value) && value > 0 ? value : undefined;

/**
 * Parks an iframe that an embed adopted, when that embed unmounts, so the embed can adopt it again
 * if it remounts. On live docs the editor can remount every extension shortly after load (when its
 * extension provider changes), which would otherwise destroy the server-started iframe and make the
 * remounted embed load a new one. Call from the adopting component's `useLayoutEffect` cleanup,
 * while the iframe is still in the document.
 *
 * The slot is hidden, so an embed that was really removed doesn't leave its iframe on screen, and
 * has the embed's size, so the board doesn't lay out at zero size while it waits. The size comes
 * from `size` (the embed's own width and height), else from the size the server wrote on the
 * iframe, else the placeholder's default, so parking forces no layout. If nothing adopts the iframe
 * within `SSR_IFRAME_REPARK_TIMEOUT_MS`, it is removed. Returns false when the iframe could not be
 * parked.
 */
export function reparkSsrIframe(
	ssrIframeKey: string,
	iframe: HTMLIFrameElement,
	size?: { height?: number; width?: number },
): boolean {
	const doc = getDocument();
	if (
		!doc ||
		!isMoveBeforeSupported() ||
		!iframe.isConnected ||
		parked.get(ssrIframeKey) === iframe
	) {
		return false;
	}
	const width =
		toPositiveSize(size?.width) ??
		readSizeAttr(iframe, SSR_IFRAME_WIDTH_ATTR) ??
		REPARK_FALLBACK_WIDTH_PX;
	const height =
		toPositiveSize(size?.height) ??
		readSizeAttr(iframe, SSR_IFRAME_HEIGHT_ATTR) ??
		Math.round(width / REPARK_FALLBACK_ASPECT_RATIO);
	const slot = doc.createElement('div');
	// Fixed at the viewport origin: only the size matters while hidden, and a fixed box can't extend
	// the page's scroll area.
	slot.style.cssText = `position:fixed;top:0;left:0;width:${width}px;height:${height}px;overflow:hidden;pointer-events:none;visibility:hidden;`;
	getParkingLot(doc).appendChild(slot);
	try {
		moveInto(slot, iframe);
	} catch {
		slot.remove();
		return false;
	}
	clearReparkTimer(ssrIframeKey);
	parked.set(ssrIframeKey, iframe);
	reparkTimers.set(
		ssrIframeKey,
		setTimeout(() => {
			reparkTimers.delete(ssrIframeKey);
			// Adoption moves the iframe out and removes the slot, so this only removes an unadopted one.
			if (parked.get(ssrIframeKey) === iframe) {
				parked.delete(ssrIframeKey);
			}
			if (iframe.parentElement === slot) {
				iframe.remove();
			}
			slot.remove();
		}, SSR_IFRAME_REPARK_TIMEOUT_MS),
	);
	return true;
}

/**
 * Moves the SSR iframe for `ssrIframeKey` into `container` without reloading it. Returns the iframe,
 * or undefined when there is none or it cannot be moved without a reload.
 */
export function adoptSsrIframe(
	ssrIframeKey: string,
	container: Element,
): HTMLIFrameElement | undefined {
	if (!isMoveBeforeSupported()) {
		return undefined;
	}
	const iframe = findSsrIframe(ssrIframeKey);
	if (!iframe) {
		return undefined;
	}
	const slot =
		parked.get(ssrIframeKey) === iframe ? iframe.parentElement : getExternalParkingSlot(iframe);
	try {
		moveInto(container, iframe);
	} catch {
		return undefined;
	}
	parked.delete(ssrIframeKey);
	clearReparkTimer(ssrIframeKey);
	slot?.remove();
	return iframe;
}

/**
 * Removes a parked iframe nobody adopted (e.g. the embed fell back to another UI). Leaves an iframe
 * parked by `reparkSsrIframe` alone: it waits for its embed to remount, and its timer removes it.
 */
export function releaseSsrIframe(ssrIframeKey: string): void {
	if (reparkTimers.has(ssrIframeKey)) {
		return;
	}
	const registered = parked.get(ssrIframeKey);
	parked.delete(ssrIframeKey);
	const iframe = registered ?? findSsrIframe(ssrIframeKey);
	if (!iframe) {
		return;
	}
	// Only remove iframes that are parked; one still inside its SSR placeholder belongs to React.
	const slot = registered ? iframe.parentElement : getExternalParkingSlot(iframe);
	if (slot) {
		iframe.remove();
		slot.remove();
	}
}

/** Bridge IDs an SSR iframe was started with, read from its attributes. */
export function getSsrIframeBridgeIds(
	iframe: HTMLIFrameElement,
): { childClientId: string; hostClientId: string } | undefined {
	const childClientId = iframe.getAttribute(SSR_IFRAME_CHILD_ID_ATTR);
	const hostClientId = iframe.getAttribute(SSR_IFRAME_HOST_ID_ATTR);
	return childClientId && hostClientId ? { childClientId, hostClientId } : undefined;
}

/** Host client ID used by the SSR iframes on this page, if any were rendered. */
export function findSsrHostClientId(): string | undefined {
	return (
		getDocument()
			?.querySelector(`iframe[${SSR_IFRAME_ATTR}][${SSR_IFRAME_HOST_ID_ATTR}]`)
			?.getAttribute(SSR_IFRAME_HOST_ID_ATTR) ?? undefined
	);
}

/** Test-only: forget parked iframes. */
export function resetSsrIframeRegistryForTests(): void {
	reparkTimers.forEach((timer) => clearTimeout(timer));
	reparkTimers.clear();
	parked.clear();
	parkingLot?.remove();
	parkingLot = null;
}
