/* global expect */
/**
 * Patches `toBeVisible()` to understand popover and dialog visibility.
 *
 * jest-dom's `toBeVisible()` does not know about the Popover API. In a browser, the user agent
 * style sheet hides a closed `[popover]` with `display: none`. jsdom has no such rule, so a closed
 * popover appears visible.
 *
 * Raw jest-dom results in jsdom:
 *
 *   closed popover / child  → true  (wrong: a browser gives false)
 *   open popover / child    → true  (correct)
 *   closed dialog / child   → false (correct: jsdom hides a closed <dialog>)
 *   open dialog / child     → true  (correct)
 *
 * The patch walks the element and its ancestors with jest-dom's own rules (`display`,
 * `visibility`, `opacity`, `hidden`, `<details>`), and adds the browser's user agent rules for
 * top-layer hosts:
 *   1. A closed popover or dialog hides its subtree.
 *   2. An open popover or dialog is not hidden by its own style. In jsdom that style can come from
 *      author CSS that a `:popover-open` rule (not supported in jsdom) would override, or from
 *      the JavaScript positioning fallback's inline `opacity: 0`, which a browser removes once
 *      the popover has a layout.
 *   3. Above an open popover or modal dialog, an ancestor's `opacity` does not apply: a top-layer
 *      element is painted outside the stacking contexts of its ancestors.
 *
 * Everything else still applies, as in a browser: an element hidden by its own style, or by an
 * ancestor below the host, is not visible. Above the host, `display: none`, `visibility` and
 * `hidden` still hide it (measured in Chromium, Firefox and WebKit).
 *
 * Must load via `setupFilesAfterEnv` (after jest-dom registers its matchers).
 * Polyfills live in `./polyfill` (loaded via `setupFiles`).
 */

// Delegating to jest-dom's matcher; types come from @testing-library/jest-dom.
import { toBeVisible as originalToBeVisible } from '@testing-library/jest-dom/matchers'; // oxlint-disable-line import-extra/no-extraneous-dependencies

type TTopLayerState = 'open' | 'closed' | null;

type TMatcherResult = {
	pass: boolean;
	message: () => string;
};

type TOriginalToBeVisible = (this: unknown, element: unknown) => TMatcherResult;

function callOriginalToBeVisible({
	context,
	element,
}: {
	context: unknown;
	element: unknown;
}): TMatcherResult {
	return (originalToBeVisible as unknown as TOriginalToBeVisible).call(context, element);
}

/**
 * Matches jest-dom's `checkHtmlElement` precondition so invalid inputs delegate directly to
 * `originalToBeVisible` and throw its `HtmlElementTypeError` without walking the DOM.
 */
function isHtmlOrSvgElement(element: unknown): element is HTMLElement | SVGElement {
	if (!element || typeof element !== 'object') {
		return false;
	}
	const ownerDocument = (element as { ownerDocument?: Document | null }).ownerDocument;
	const defaultView = ownerDocument?.defaultView;
	if (!defaultView) {
		return false;
	}
	return element instanceof defaultView.HTMLElement || element instanceof defaultView.SVGElement;
}

/**
 * The state of the element as a popover or dialog host: 'open', 'closed', or null if it is
 * neither.
 */
function getTopLayerState({ element }: { element: Element }): TTopLayerState {
	if (element.hasAttribute('popover')) {
		return element.hasAttribute('data-popover-open') ? 'open' : 'closed';
	}
	if (element.nodeName === 'DIALOG') {
		return element.hasAttribute('open') ? 'open' : 'closed';
	}
	return null;
}

/**
 * Whether an open host is in the top layer: an open popover, or a modal dialog. A dialog opened
 * with `show()` stays in its ancestors' stacking contexts.
 */
function isInTopLayer({ element }: { element: Element }): boolean {
	if (element.hasAttribute('popover')) {
		return true;
	}
	try {
		return element.matches(':modal');
	} catch {
		// `:modal` is answered by the testing polyfill; without it, assume a modal dialog.
		return true;
	}
}

function getTopLayerType({ element }: { element: Element }): 'popover' | 'dialog' {
	return element.hasAttribute('popover') ? 'popover' : 'dialog';
}

// jest-dom's style rule. `opacity` is skipped above a top-layer host (rule 3 above).
function isStyleVisible({
	element,
	view,
	isAboveOpenHost,
}: {
	element: Element;
	view: Window | null;
	isAboveOpenHost: boolean;
}): boolean {
	if (!view) {
		return true;
	}
	const { display, visibility, opacity } = view.getComputedStyle(element);
	return (
		display !== 'none' &&
		visibility !== 'hidden' &&
		visibility !== 'collapse' &&
		(isAboveOpenHost || (opacity !== '0' && (opacity as unknown) !== 0))
	);
}

// jest-dom's attribute rule: `hidden`, and a closed `<details>` hides all but its `<summary>`.
function isAttributeVisible({
	element,
	previousElement,
}: {
	element: Element;
	previousElement: Element | null;
}): boolean {
	if (element.hasAttribute('hidden')) {
		return false;
	}
	if (element.nodeName !== 'DETAILS' || previousElement?.nodeName === 'SUMMARY') {
		return true;
	}
	return element.hasAttribute('open');
}

type TVisibility = { isVisible: true } | { isVisible: false; closedHost: Element | null };

/**
 * Visibility as a browser would report it. `closedHost` is the closed popover or dialog that
 * hides the element, if that is the reason.
 */
function getVisibility({ element }: { element: Element }): TVisibility {
	if (element.ownerDocument !== element.getRootNode({ composed: true })) {
		return { isVisible: false, closedHost: null };
	}
	const view = element.ownerDocument.defaultView;
	let previousElement: Element | null = null;
	let isAboveOpenHost = false;
	for (
		let current: Element | null = element;
		current;
		previousElement = current, current = current.parentElement
	) {
		const topLayerState = getTopLayerState({ element: current });
		if (topLayerState === 'closed') {
			return { isVisible: false, closedHost: current };
		}
		if (!isAttributeVisible({ element: current, previousElement })) {
			return { isVisible: false, closedHost: null };
		}
		// An open host's own style is not checked (rule 2 above).
		if (topLayerState === 'open') {
			isAboveOpenHost = isAboveOpenHost || isInTopLayer({ element: current });
		} else if (!isStyleVisible({ element: current, view, isAboveOpenHost })) {
			return { isVisible: false, closedHost: null };
		}
	}
	return { isVisible: true };
}

/**
 * The nearest open popover or dialog that contains the element, for the message.
 */
function getNearestOpenHost({ element }: { element: Element }): Element | null {
	for (let current: Element | null = element; current; current = current.parentElement) {
		if (getTopLayerState({ element: current }) === 'open') {
			return current;
		}
	}
	return null;
}

// `expect` is registered globally by jest before this file runs.
declare const expect: {
	extend(matchers: Record<string, unknown>): void;
};

expect.extend({
	toBeVisible(this: unknown, element: unknown) {
		if (!isHtmlOrSvgElement(element)) {
			return callOriginalToBeVisible({ context: this, element });
		}

		const visibility = getVisibility({ element });

		return {
			pass: visibility.isVisible,
			message: () => {
				// Delegate to jest-dom only when formatting a failure so passing assertions do a single
				// ancestor walk instead of running `getComputedStyle()` twice per element.
				const originalResult = callOriginalToBeVisible({ context: this, element });
				if (visibility.isVisible === originalResult.pass) {
					return originalResult.message();
				}

				if (!visibility.isVisible) {
					// Only a closed top-layer host makes jsdom say "visible" when a browser would not.
					const { closedHost } = visibility;
					const hostType = closedHost
						? getTopLayerType({ element: closedHost })
						: 'top-layer element';
					return `expected element to be visible, but it is inside a closed ${hostType}`;
				}

				// jsdom hides an open top-layer host with a style that a browser would not apply.
				const openHost = getNearestOpenHost({ element });
				const hostType = openHost ? getTopLayerType({ element: openHost }) : 'top-layer element';
				return `expected element not to be visible, but it is inside an open ${hostType}`;
			},
		};
	},
});
