import { bind, bindAll } from 'bind-event-listener';

import noop from '@atlaskit/ds-lib/noop';

import { isModalDialog } from './escape-ownership/is-modal-dialog';

/**
 * **AUI layers over a modal `<dialog>`**
 *
 * An AUI layer is a child of `<body>`, so an open modal `<dialog>` makes it inert. A layer that AUI
 * shows while a modal `<dialog>` blocks it moves into a modal `<dialog>` of its own (a host), and
 * back to `<body>` when AUI hides it. See `notes/decisions/aui-layer-over-modal-dialog.md`.
 */

type TCleanupFn = () => void;
type TAuiLayerManager = { indexOf: (element: Element) => number };
type TAuiWindow = Window & {
	AJS?: { LayerManager?: { global?: Partial<TAuiLayerManager> } };
};
type TParentWithMoveBefore = Element & { moveBefore?: (node: Node, child: Node | null) => void };

const hostAttribute = 'data-top-layer-aui-layer-host';

// AUI 6 and 7 mark a shown layer with `aria-hidden="false"`. AUI 9 uses `open` and `hidden`.
const shownStateAttributes = ['aria-hidden', 'hidden', 'open'];

const nameAttributes = ['aria-labelledby', 'aria-label'];

/**
 * The host has no box of its own: AUI positions its layers and its blanket. `absolute` in the top
 * layer is relative to the page, as it is for a child of `<body>`.
 */
const hostStyles: [property: string, value: string][] = [
	['position', 'absolute'],
	['top', '0'],
	['left', '0'],
	['right', 'auto'],
	['bottom', 'auto'],
	['width', '0'],
	['height', '0'],
	['margin', '0'],
	['padding', '0'],
	['border', 'none'],
	['overflow', 'visible'],
	['background', 'none'],
	['outline', 'none'],
	// The user agent `dialog` rule sets `CanvasText`. An AUI layer takes its colour from `<body>`.
	['color', 'inherit'],
];

// A type predicate cannot name a destructured parameter, so the guards take the node itself.
function isElementWithClass(node: unknown, className: string): node is Element {
	// Not `instanceof`: the document can be in another realm (an iframe).
	if (typeof node !== 'object' || node === null || !('classList' in node)) {
		return false;
	}
	const { classList } = node as Element;
	return typeof classList?.contains === 'function' && classList.contains(className);
}

function isAuiLayer(node: unknown): node is Element {
	return isElementWithClass(node, 'aui-layer');
}

function isAuiDialog(node: unknown): node is Element {
	return isElementWithClass(node, 'aui-dialog2');
}

function isAuiBlanket(node: unknown): node is Element {
	return isElementWithClass(node, 'aui-blanket');
}

// Where the layer is in AUI's layer stack, or -1. The stack is the source of truth in every version.
function getLayerIndex({ layer }: { layer: Element }): number {
	const ownerWindow: TAuiWindow | null = layer.ownerDocument.defaultView;
	const manager = ownerWindow?.AJS?.LayerManager?.global;
	if (typeof manager?.indexOf !== 'function' || !layer.isConnected) {
		return -1;
	}
	return manager.indexOf(layer);
}

function isLayerShown({ layer }: { layer: Element }): boolean {
	return getLayerIndex({ layer }) > -1;
}

/**
 * Whether an open modal `<dialog>` makes the layer inert: one is open, and the layer is in none.
 * The browser does not tell us the order of the top layer, so a layer in a modal `<dialog>` that
 * is under another one counts as usable.
 */
function isBlockedByModalDialog({ layer }: { layer: Element }): boolean {
	const dialogs = Array.from(layer.ownerDocument.querySelectorAll('dialog')).filter((dialog) =>
		isModalDialog({ element: dialog }),
	);
	return dialogs.length > 0 && !dialogs.some((dialog) => dialog.contains(layer));
}

function moveToEnd({ parent, node }: { parent: Element; node: Element }): void {
	if (node.parentNode === parent) {
		return;
	}
	const target: TParentWithMoveBefore = parent;
	// `moveBefore()` keeps an iframe in the layer loaded. `appendChild()` loads it again.
	if (typeof target.moveBefore === 'function') {
		try {
			target.moveBefore(node, null);
			return;
		} catch {
			// For example, the node is not in the document. Append it.
		}
	}
	parent.appendChild(node);
}

/**
 * `::backdrop` cannot take an inline style, and the user agent tints it. AUI's blanket dims the
 * page, so the backdrop of the host is clear. A constructed sheet is not an inline `<style>`, so a
 * Content Security Policy does not block it. Without one, the tint stays.
 */
function clearHostBackdrop({ ownerDocument }: { ownerDocument: Document }): void {
	const ownerWindow = ownerDocument.defaultView;
	if (
		!ownerWindow ||
		!('adoptedStyleSheets' in ownerDocument) ||
		typeof ownerWindow.CSSStyleSheet !== 'function'
	) {
		return;
	}
	const sheet = new ownerWindow.CSSStyleSheet();
	sheet.replaceSync(`dialog[${hostAttribute}]::backdrop { background: transparent; }`);
	ownerDocument.adoptedStyleSheets = [...ownerDocument.adoptedStyleSheets, sheet];
}

/**
 * A `<dialog>` needs a name, and the host has no content of its own to name it. So it takes the
 * name of the first layer in it. A layer with no name leaves the host with no name.
 */
function nameHostAfterLayer({ host }: { host: HTMLDialogElement }): void {
	const layer = Array.from(host.children).find(isAuiLayer);
	nameAttributes.forEach((name) => {
		const value = layer?.getAttribute(name);
		if (value) {
			host.setAttribute(name, value);
			return;
		}
		host.removeAttribute(name);
	});
}

function createHost({ ownerDocument }: { ownerDocument: Document }): HTMLDialogElement {
	const host = ownerDocument.createElement('dialog');
	host.setAttribute(hostAttribute, '');
	// The browser never closes the host. AUI closes its layers, and the host follows.
	host.setAttribute('closedby', 'none');
	hostStyles.forEach(([property, value]) => host.style.setProperty(property, value));
	return host;
}

type THost = { dialog: HTMLDialogElement; stopWatching: TCleanupFn };

function hasLayer({ host }: { host: THost }): boolean {
	return Array.from(host.dialog.children).some((child) => isAuiLayer(child));
}

function startHosting({ ownerDocument }: { ownerDocument: Document }): void {
	// Layers that AUI is about to show, or has just appended to `<body>`, while a modal `<dialog>`
	// blocks them. A layer that shows before a modal dialog opens stays under it.
	const pendingLayers = new Set<Element>();
	// In the order they show: the last one is on top.
	const hosts: THost[] = [];
	let stopWatchingPage: TCleanupFn = noop;
	let isReconcileQueued = false;
	let hasBackdropSheet = false;

	function closeHost({ host }: { host: THost }): void {
		const index = hosts.indexOf(host);
		if (index === -1) {
			return;
		}
		hosts.splice(index, 1);
		host.stopWatching();
		// AUI keeps its layers and its blanket, and shows them again from `<body>`.
		Array.from(host.dialog.children).forEach((child) =>
			moveToEnd({ parent: ownerDocument.body, node: child }),
		);
		// The browser returns focus to the element that had it before the host showed.
		if (host.dialog.open) {
			host.dialog.close();
		}
		host.dialog.remove();
	}

	function closeAllHosts(): void {
		[...hosts].reverse().forEach((host) => {
			try {
				closeHost({ host });
			} catch {
				// Close the others.
			}
		});
	}

	function addHost(): THost {
		const dialog = createHost({ ownerDocument });
		if (!hasBackdropSheet) {
			hasBackdropSheet = true;
			clearHostBackdrop({ ownerDocument });
		}
		ownerDocument.body.appendChild(dialog);

		const ownerWindow = ownerDocument.defaultView;
		const observer = ownerWindow ? new ownerWindow.MutationObserver(queueReconcile) : null;
		// AUI hides a layer (its shown state changes), or something removes it. Also: AUI 6 and 7
		// set `aria-hidden` on the host when they dim the page.
		observer?.observe(dialog, {
			childList: true,
			subtree: true,
			attributes: true,
			attributeFilter: shownStateAttributes,
		});
		// Something closed the host. `reconcile` shows it again while it has a layer.
		const unbindClose = bind(dialog, { type: 'close', listener: queueReconcile });
		const host: THost = {
			dialog,
			stopWatching() {
				observer?.disconnect();
				unbindClose();
			},
		};
		hosts.push(host);
		return host;
	}

	function isHosted({ layer }: { layer: Element }): boolean {
		return hosts.some((host) => host.dialog === layer.parentNode);
	}

	/**
	 * A dialog goes into a host of its own: `showModal()` gives it focus, and its close returns
	 * focus to the layer under it. Another layer (a dropdown2) joins the host of the layer that
	 * opened it.
	 */
	function getHostFor({ layer }: { layer: Element }): THost {
		const top = hosts[hosts.length - 1];
		if (top && !isAuiDialog(layer)) {
			return top;
		}
		return addHost();
	}

	function reconcile(): void {
		// A layer that AUI hid goes back to where AUI keeps it. First, so that a layer that shows in
		// its place gets a host of its own.
		[...hosts].reverse().forEach((host) => {
			Array.from(host.dialog.children)
				.filter((child) => isAuiLayer(child) && !isLayerShown({ layer: child }))
				.forEach((layer) => moveToEnd({ parent: ownerDocument.body, node: layer }));
			if (!hasLayer({ host })) {
				closeHost({ host });
			}
		});

		Array.from(pendingLayers)
			.filter(
				(layer) =>
					!isHosted({ layer }) && isLayerShown({ layer }) && isBlockedByModalDialog({ layer }),
			)
			// In AUI's order, so that the hosts show in that order.
			.sort((a, b) => getLayerIndex({ layer: a }) - getLayerIndex({ layer: b }))
			// The host is in the page before a layer moves in: `moveBefore()` needs that.
			.forEach((layer) => moveToEnd({ parent: getHostFor({ layer }).dialog, node: layer }));
		pendingLayers.clear();

		const top = hosts[hosts.length - 1];
		if (!top) {
			return;
		}

		// A new host, or one that something closed. The hosts show in their order, so each one from
		// the first closed one shows again. The browser gives focus to the first control in the last.
		const firstClosedIndex = hosts.findIndex((host) => !host.dialog.open);
		if (firstClosedIndex > -1) {
			const toShow = hosts.slice(firstClosedIndex);
			toShow.forEach((host) => {
				if (host.dialog.open) {
					host.dialog.close();
				}
			});
			toShow.forEach((host) => {
				nameHostAfterLayer({ host: host.dialog });
				host.dialog.showModal();
			});
		}

		// AUI makes a new blanket in `<body>` each time it dims the page. It goes after the layers of
		// the top host: AUI 6 and 7 make it focusable, to end the Tab order of the layer.
		Array.from(ownerDocument.body.children)
			.filter((child) => isAuiBlanket(child))
			.forEach((blanket) => moveToEnd({ parent: top.dialog, node: blanket }));

		hosts.forEach((host) => {
			// AUI 6 and 7 hide each child of `<body>` that is not a layer from assistive technology
			// when they dim the page. A host holds a layer, so it must not be hidden.
			if (host.dialog.hasAttribute('aria-hidden')) {
				host.dialog.removeAttribute('aria-hidden');
			}
			nameHostAfterLayer({ host: host.dialog });
		});
	}

	function runReconcile(): void {
		isReconcileQueued = false;
		try {
			reconcile();
		} catch {
			// A changed or unavailable AUI or DOM API. Stop for good, so that nothing runs in a loop,
			// and leave the layers where AUI puts them.
			stopWatchingPage();
			closeAllHosts();
		}
	}

	function queueReconcile(): void {
		if (isReconcileQueued) {
			return;
		}
		isReconcileQueued = true;
		// Not `queueMicrotask()`: fake timers replace it in tests.
		Promise.resolve().then(runReconcile);
	}

	function noteLayer({ layer }: { layer: Element }): void {
		if (isBlockedByModalDialog({ layer })) {
			pendingLayers.add(layer);
			queueReconcile();
		}
	}

	function onLayerShowRequest(event: Event): void {
		const { target } = event;
		if (isAuiLayer(target)) {
			noteLayer({ layer: target });
		}
	}

	function watchBody(): TCleanupFn {
		const ownerWindow = ownerDocument.defaultView;
		const { body } = ownerDocument;
		if (!ownerWindow || !body) {
			return noop;
		}
		const observer = new ownerWindow.MutationObserver((records) => {
			const added = records.flatMap((record) => Array.from(record.addedNodes));
			added.filter(isAuiLayer).forEach((layer) => noteLayer({ layer }));
			if (hosts.length > 0 && added.some(isAuiBlanket)) {
				queueReconcile();
			}
		});
		observer.observe(body, { childList: true });
		return () => observer.disconnect();
	}

	try {
		const unbindEvents = bindAll(ownerDocument, [
			{ type: 'aui-layer-show', listener: onLayerShowRequest, options: { capture: true } },
			{ type: 'aui-show', listener: onLayerShowRequest, options: { capture: true } },
		]);
		stopWatchingPage = unbindEvents;
		const stopWatchingBody = watchBody();
		stopWatchingPage = () => {
			unbindEvents();
			stopWatchingBody();
		};
	} catch {
		// Leave AUI unchanged.
		stopWatchingPage();
	}
}

// Share the setup across separately loaded copies of this module.
const initializationMarker = Symbol.for('@atlaskit/top-layer/host-aui-layers-over-modal-dialog');

/**
 * Hosts the AUI layers that a modal `<dialog>` blocks, for the lifetime of the page. Products call
 * it in their bootstrap, behind `platform-dst-top-layer`. Repeated calls for a document do nothing.
 * It does not throw.
 */
export function hostAuiLayersOverModalDialog({
	ownerDocument,
}: {
	ownerDocument: Document | null;
}): void {
	if (!ownerDocument || initializationMarker in ownerDocument) {
		return;
	}
	try {
		Object.defineProperty(ownerDocument, initializationMarker, { value: true });
	} catch {
		// If the document cannot hold the marker, leave AUI unchanged.
		return;
	}
	startHosting({ ownerDocument });
}
