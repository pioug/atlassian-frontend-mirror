import { getDocument } from '@atlaskit/browser-apis';

import { combine } from '../internal/combine';

export type TCleanupFn = () => void;

/**
 * Set a `style` property on a `HTMLElement`
 *
 * @returns a `cleanup` function to restore the `style` property to its original state
 */
function setStyle({
	element,
	property,
	rule,
	priority = '',
}: {
	element: HTMLElement;
	property: string;
	rule: string;
	priority?: 'important' | '';
}): TCleanupFn {
	const originalValue = element.style.getPropertyValue(property);
	const originalPriority = element.style.getPropertyPriority(property);
	element.style.setProperty(property, rule, priority);
	return function cleanup() {
		element.style.setProperty(property, originalValue, originalPriority);
	};
}

function parseUrl({ href }: { href: string }): URL | null {
	try {
		return new URL(href);
	} catch {
		// failed to parse the href
		return null;
	}
}

function hasSameOrigin({ href1, href2 }: { href1: string; href2: string }): boolean {
	const url1 = parseUrl({ href: href1 });
	const url2 = parseUrl({ href: href2 });

	if (!url1 || !url2) {
		return false;
	}

	// https://developer.mozilla.org/en-US/docs/Web/Security/Same-origin_policy
	return url1.protocol === url2.protocol && url1.host === url2.host && url1.port === url2.port;
}

function isIframeOnAnotherDomain({ iframe }: { iframe: HTMLIFrameElement }): boolean {
	/**
	 * iframe with contents defined inline. Runs on the current origin.
	 * `<iframe srcdoc="<!doctype html><body>Hello</body>" />`
	 */
	if (iframe.srcdoc) {
		return false;
	}

	/**
	 * iframe with contents defined inline. Runs on the current origin.
	 * `<iframe src={`data:text/html;charset=utf-8,${encodeURI('<!doctype html><body>Hello</body>')}`} />`
	 */
	if (iframe.src.startsWith('data:')) {
		return false;
	}

	return !hasSameOrigin({ href1: window.location.href, href2: iframe.src });
}

type TRegistryEntry = { count: number; reset: TCleanupFn };

const registry = new Map<HTMLIFrameElement, TRegistryEntry>();

/**
 * Records one more request for the fix on an iframe. The first request applies
 * `pointer-events: none` to the iframe.
 */
function addRequest({ iframe }: { iframe: HTMLIFrameElement }): TRegistryEntry {
	const existing = registry.get(iframe);

	if (existing) {
		// pointer-events:none already applied to the iframe
		// increment how many things requested the fix
		existing.count++;
		return existing;
	}

	const entry: TRegistryEntry = {
		reset: setStyle({
			element: iframe,
			property: 'pointer-events',
			rule: 'none',
			priority: 'important',
		}),
		count: 1,
	};
	registry.set(iframe, entry);
	return entry;
}

function applyFix({
	watchForInteractionEnd,
}: {
	watchForInteractionEnd: ({ stop }: { stop: () => void }) => TCleanupFn;
}): void {
	const iframes = Array.from(getDocument()?.querySelectorAll('iframe') ?? []).filter((iframe) =>
		isIframeOnAnotherDomain({ iframe }),
	);

	const cleanups = iframes.map((iframe) => {
		const entry = addRequest({ iframe });

		return function cleanup() {
			entry.count--;

			if (entry.count < 1) {
				entry.reset();
				registry.delete(iframe);
			}
		};
	});

	function stop() {
		cleanupWatcher();
		combine(...cleanups)();
	}

	const cleanupWatcher = watchForInteractionEnd({ stop });
}

export function makeFixForAdapter({
	watchForInteractionStart,
	watchForInteractionEnd,
}: {
	watchForInteractionStart: ({ start }: { start: () => void }) => TCleanupFn;
	watchForInteractionEnd: ({ stop }: { stop: () => void }) => TCleanupFn;
}): {
	registerUsage: () => TCleanupFn;
} {
	let registrationCount = 0;
	let stopWatchingInteractionStart: TCleanupFn | null = null;

	function start() {
		applyFix({ watchForInteractionEnd });
	}

	function registerUsage(): TCleanupFn {
		if (registrationCount === 0) {
			stopWatchingInteractionStart = watchForInteractionStart({ start });
		}

		registrationCount++;

		return function unregisterUsage() {
			registrationCount--;
			if (registrationCount !== 0) {
				return;
			}
			stopWatchingInteractionStart?.();
			stopWatchingInteractionStart = null;
		};
	}

	return { registerUsage };
}
