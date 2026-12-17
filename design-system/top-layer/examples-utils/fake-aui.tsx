import { bindAll } from 'bind-event-listener';

/**
 * A small copy of the AUI layer manager, for tests and examples of `hostAuiLayersOverModalDialog`.
 * Real AUI needs jQuery and the network.
 *
 * It keeps the order of the real `Layer.show()` and `Layer.hide()` (AUI `src/js/aui/layer.js`,
 * `blanket.js`, `focus-manager.js` and `dialog2.js`), because hosting depends on that order:
 *
 * Show:
 * 1. Send the cancelable `aui-layer-show` and `aui-show` events on the layer.
 * 2. Append the layer to `<body>`, if it is not a child of it.
 * 3. Mark the layer as shown, and remember the element that has focus.
 * 4. Give focus to the first control in the layer (version 6 now, version 9 in a timer).
 * 5. Dim the page: a new blanket at the end of `<body>`. Version 6 also sets `aria-hidden` on each
 *    child of `<body>` that is not a layer.
 * 6. Push the layer onto the stack.
 *
 * Hide:
 * 1. Send the cancelable `aui-layer-hide` and `aui-hide` events on the layer.
 * 2. Blur the focused element in the layer, and give focus back to the remembered element.
 * 3. Mark the layer as hidden, and take it off the stack.
 * 4. Hide the blanket, or dim again for the next layer down.
 *
 * `version: 6` is AUI 6.0.5 and 7.10.6 (Jira and Confluence). `version: 9` is AUI 9.12.2.
 *
 * Unlike real AUI, Escape is cancelled only when a layer is open. That is real AUI with
 * `installAuiTopLayerInterop`.
 */
export type TFakeAuiVersion = 6 | 9;

export type TFakeAui = {
	LayerManager: {
		global: {
			indexOf: (element: Element) => number;
			getTopLayer: () => Element | null;
		};
	};
	layer: (element: HTMLElement) => { show: () => void; hide: () => void };
};

const blanketStyles: [property: string, value: string][] = [
	['position', 'fixed'],
	['top', '0'],
	['left', '0'],
	['width', '100%'],
	['height', '100%'],
	['background', 'rgba(0, 0, 0, 0.5)'],
];

const controlSelector = 'a[href], button, input, textarea, select, [tabindex]:not([tabindex="-1"])';

function sendBeforeEvent({ layer, name }: { layer: HTMLElement; name: 'show' | 'hide' }): boolean {
	const view = layer.ownerDocument.defaultView;
	if (!view) {
		return false;
	}
	const events = [`aui-layer-${name}`, `aui-${name}`].map(
		(type) => new view.CustomEvent(type, { bubbles: true, cancelable: true }),
	);
	events.forEach((event) => layer.dispatchEvent(event));
	return events.every((event) => !event.defaultPrevented);
}

/**
 * Installs the fake as `window.AJS`. Returns the fake, and a function that removes it and its
 * listeners.
 */
export function installFakeAui({
	ownerDocument,
	version,
}: {
	ownerDocument: Document;
	version: TFakeAuiVersion;
}): { aui: TFakeAui; uninstall: () => void } {
	const stack: HTMLElement[] = [];
	const focusBeforeShow = new WeakMap<HTMLElement, Element | null>();
	let blanket: HTMLElement | null = null;
	let hiddenByDim: Element[] = [];

	function setShown({ layer, isShown }: { layer: HTMLElement; isShown: boolean }): void {
		// Real AUI hides a layer with its style sheet (and version 6 also sets `display` after the
		// fade). The fake has no style sheet, so it sets `display`.
		layer.style.setProperty('display', isShown ? '' : 'none');
		if (version === 6) {
			layer.setAttribute('aria-hidden', String(!isShown));
			return;
		}
		if (isShown) {
			layer.removeAttribute('hidden');
			layer.setAttribute('open', '');
			return;
		}
		layer.removeAttribute('open');
	}

	function dim({ zIndex }: { zIndex: number }): void {
		if (version === 6) {
			Array.from(ownerDocument.body.children).forEach((element) => {
				if (!element.getAttribute('aria-hidden') && !element.classList.contains('aui-layer')) {
					element.setAttribute('aria-hidden', 'true');
					hiddenByDim.push(element);
				}
			});
		}
		blanket?.remove();
		const created = ownerDocument.createElement('div');
		created.className = 'aui-blanket';
		if (version === 6) {
			// Real AUI 6: "required, or the last element's focusout event will go to the browser".
			created.setAttribute('tabindex', '0');
			created.setAttribute('aria-hidden', 'false');
		}
		// Real AUI styles the blanket with its style sheet. The fake has none.
		blanketStyles.forEach(([property, value]) => created.style.setProperty(property, value));
		created.style.setProperty('z-index', String(zIndex));
		ownerDocument.body.appendChild(created);
		blanket = created;
	}

	function undim(): void {
		hiddenByDim.forEach((element) => element.removeAttribute('aria-hidden'));
		hiddenByDim = [];
		if (!blanket) {
			return;
		}
		// Real AUI hides the blanket with its style sheet. The fake has none.
		blanket.style.setProperty('visibility', 'hidden');
		if (version === 6) {
			blanket.setAttribute('aria-hidden', 'true');
			return;
		}
		blanket.setAttribute('hidden', '');
	}

	function focusFirstControl({ layer }: { layer: HTMLElement }): void {
		const control = layer.querySelector<HTMLElement>(controlSelector);
		if (!control) {
			return;
		}
		if (version === 6) {
			control.focus();
			return;
		}
		setTimeout(() => control.focus(), 0);
	}

	function show({ layer }: { layer: HTMLElement }): void {
		if (stack.includes(layer) || !sendBeforeEvent({ layer, name: 'show' })) {
			return;
		}
		if (layer.parentNode !== ownerDocument.body) {
			ownerDocument.body.appendChild(layer);
		}
		// Real AUI starts at 3000 and steps by 100. Only the order matters here.
		const zIndex = 2 + stack.length * 2;
		layer.style.setProperty('z-index', String(zIndex));
		setShown({ layer, isShown: true });
		focusBeforeShow.set(layer, ownerDocument.activeElement);
		focusFirstControl({ layer });
		dim({ zIndex: zIndex - 1 });
		stack.push(layer);
	}

	function hide({ layer }: { layer: HTMLElement }): void {
		if (!stack.includes(layer) || !sendBeforeEvent({ layer, name: 'hide' })) {
			return;
		}
		const { activeElement } = ownerDocument;
		const hadFocus = layer.contains(activeElement);
		if (hadFocus && activeElement instanceof HTMLElement) {
			activeElement.blur();
		}
		const opener = focusBeforeShow.get(layer);
		if (opener instanceof HTMLElement && (version === 6 || hadFocus)) {
			opener.focus();
		}
		setShown({ layer, isShown: false });
		stack.splice(stack.indexOf(layer), 1);
		const next = stack[stack.length - 1];
		if (next) {
			dim({ zIndex: Number(next.style.getPropertyValue('z-index')) - 1 });
			return;
		}
		undim();
	}

	function hideTopLayer(): void {
		const top = stack[stack.length - 1];
		if (top) {
			hide({ layer: top });
		}
	}

	const unbind = bindAll(ownerDocument, [
		{
			type: 'keydown',
			listener(event) {
				if (event.key === 'Escape' && stack.length > 0) {
					hideTopLayer();
					event.preventDefault();
				}
			},
		},
		{
			type: 'click',
			listener(event) {
				const { target } = event;
				if (target instanceof Element && target.classList.contains('aui-blanket')) {
					hideTopLayer();
				}
			},
		},
	]);

	const aui: TFakeAui = {
		LayerManager: {
			global: {
				indexOf: (element) => stack.findIndex((layer) => layer === element),
				getTopLayer: () => stack[stack.length - 1] ?? null,
			},
		},
		layer: (element) => ({
			show: () => show({ layer: element }),
			hide: () => hide({ layer: element }),
		}),
	};
	const view: (Window & { AJS?: TFakeAui }) | null = ownerDocument.defaultView;
	if (view) {
		Object.defineProperty(view, 'AJS', { value: aui, configurable: true, writable: true });
	}

	return {
		aui,
		uninstall() {
			unbind();
			stack.splice(0).forEach((layer) => setShown({ layer, isShown: false }));
			undim();
			blanket?.remove();
			if (view) {
				delete view.AJS;
			}
		},
	};
}
