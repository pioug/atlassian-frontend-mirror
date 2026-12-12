import { bindAll, type UnbindFn } from 'bind-event-listener';

import { getDocument } from '@atlaskit/browser-apis';

import { INTERACTION_EVENT_TYPES } from './interaction-events';
import type { InteractivityRegion } from './types';

type Registration = {
	count: number;
	unbind: UnbindFn;
};

export type RegionEventObserverOptions = {
	/** Called with a selector the browser cannot parse; it is not added. */
	onInvalidSelector: (selector: string) => void;
};

function isValidSelector(doc: Document, selector: string): boolean {
	try {
		doc.createDocumentFragment().querySelector(selector);
		return true;
	} catch {
		return false;
	}
}

/**
 * Reports the events the interactions with a region are made of, as the browser dispatched
 * them. What they mean is the tracker's business.
 *
 * Event Timing cannot answer which interactions were with a region, because it observes the
 * whole document, nor how many there were, because it reports none below 16 ms.
 *
 * An element has its listeners from the moment it is added until it is removed, and the document
 * has them while the region has a selector; they report only between `start` and `stop`.
 */
export class RegionEventObserver implements InteractivityRegion {
	/** Set only while observing. */
	private onEvent: ((event: Event) => void) | undefined;
	/** Weak, so an element its owner forgot to remove is not kept alive after it leaves the page. */
	private readonly registrations = new WeakMap<Element, Registration>();
	/** How many times each selector was added. */
	private readonly selectorCounts = new Map<string, number>();
	private unbindDocument: UnbindFn | undefined;
	/** An event passing through two elements of the region is one interaction with it. */
	private readonly reported = new WeakSet<Event>();
	private readonly onInvalidSelector: RegionEventObserverOptions['onInvalidSelector'];

	constructor(options: RegionEventObserverOptions) {
		this.onInvalidSelector = options.onInvalidSelector;
	}

	// An arrow property, so an owner can hand `region.addElement` on without the region.
	readonly addElement = (element: Element): (() => void) => {
		let registration = this.registrations.get(element);
		if (!registration) {
			registration = { count: 0, unbind: this.listen(element, this.report) };
			this.registrations.set(element, registration);
		}
		registration.count += 1;

		let removed = false;
		return () => {
			if (removed) {
				return;
			}
			removed = true;

			registration.count -= 1;
			if (registration.count === 0) {
				registration.unbind();
				this.registrations.delete(element);
			}
		};
	};

	readonly addSelector = (selector: string): (() => void) => {
		const doc = getDocument();
		if (!doc) {
			return () => {};
		}
		if (!isValidSelector(doc, selector)) {
			this.onInvalidSelector(selector);
			return () => {};
		}

		this.selectorCounts.set(selector, (this.selectorCounts.get(selector) ?? 0) + 1);
		this.unbindDocument ??= this.listen(doc, this.reportMatching);

		let removed = false;
		return () => {
			if (removed) {
				return;
			}
			removed = true;

			const count = (this.selectorCounts.get(selector) ?? 1) - 1;
			if (count > 0) {
				this.selectorCounts.set(selector, count);
				return;
			}
			this.selectorCounts.delete(selector);
			if (this.selectorCounts.size === 0) {
				this.unbindDocument?.();
				this.unbindDocument = undefined;
			}
		};
	};

	start(onEvent: (event: Event) => void): void {
		this.onEvent = onEvent;
	}

	/** Stops reporting; the elements stay in the region for when observing starts again. */
	stop(): void {
		this.onEvent = undefined;
	}

	private listen(target: Element | Document, listener: (event: Event) => void): UnbindFn {
		return bindAll(
			target,
			INTERACTION_EVENT_TYPES.map((type) => ({ type, listener })),
			// Capture, so a handler in the region cannot stop an interaction from being reported.
			{ capture: true, passive: true },
		);
	}

	private readonly reportMatching = (event: Event): void => {
		const { target } = event;
		// Nothing is looked up for a region that is not observing.
		if (!this.onEvent || !(target instanceof Element)) {
			return;
		}
		for (const selector of this.selectorCounts.keys()) {
			if (target.closest(selector)) {
				this.report(event);
				return;
			}
		}
	};

	private readonly report = (event: Event): void => {
		if (!this.onEvent || this.reported.has(event)) {
			return;
		}
		this.reported.add(event);
		this.onEvent(event);
	};
}
