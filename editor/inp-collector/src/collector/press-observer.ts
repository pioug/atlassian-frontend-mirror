import { bindAll, type UnbindFn } from 'bind-event-listener';

import { BoundedMap } from '../collections/bounded-map';

/** The events a press starts with, and the ones that can follow them in the same interaction. */
const PRESS_START_EVENT_TYPES = ['keydown', 'pointerdown'];
const PRESS_END_EVENT_TYPES = ['keyup', 'pointerup', 'click', 'contextmenu'];

/** A key or pointer is one press at a time, so far more than can be held at once. */
const MAX_PRESSES = 64;

/** The pointer of a click that no pointer made, such as the one a key makes. */
const NO_POINTER_ID = -1;

/** What ties the events of one press together: the key, or the pointer. */
function pressKey(event: Event): string | undefined {
	if ('pointerId' in event && typeof event.pointerId === 'number') {
		return event.pointerId === NO_POINTER_ID ? undefined : `pointer|${event.pointerId}`;
	}
	if ('code' in event && typeof event.code === 'string') {
		return `key|${event.code}`;
	}
	return undefined;
}

/**
 * Reports the events that start a press, and the ones that end it with when the press started. It
 * is not known for a press that started before the observer did.
 *
 * Event Timing cannot answer that: an entry is dated by its own event, and the one for the start of
 * the press never arrives when it took less than 16 ms.
 */
export class PressObserver {
	private readonly onPressStart: (event: Event) => void;
	private readonly onPressEnd: (event: Event, pressStartedAt: number | undefined) => void;
	private unbind: UnbindFn | undefined;
	/** Kept across `stop`, so a press held through a restart is still known. */
	private readonly pressStartedAtByKey = new BoundedMap<string, number>(MAX_PRESSES);

	constructor(
		onPressStart: (event: Event) => void,
		onPressEnd: (event: Event, pressStartedAt: number | undefined) => void,
	) {
		this.onPressStart = onPressStart;
		this.onPressEnd = onPressEnd;
	}

	start(): void {
		if (this.unbind) {
			return;
		}

		this.unbind = bindAll(
			window,
			[
				...PRESS_START_EVENT_TYPES.map((type) => ({ type, listener: this.recordStart })),
				...PRESS_END_EVENT_TYPES.map((type) => ({ type, listener: this.reportEnd })),
			],
			// Capture, so no handler of the page can stop the event, and it gets here before a region.
			{ capture: true, passive: true },
		);
	}

	stop(): void {
		this.unbind?.();
		this.unbind = undefined;
	}

	private readonly recordStart = (event: Event): void => {
		const key = pressKey(event);
		// An event a script dispatched is no interaction: the browser counts none of them either.
		if (key === undefined || !event.isTrusted) {
			return;
		}
		// A held key repeats its `keydown`, and the browser opens a new interaction for every repeat.
		this.pressStartedAtByKey.set(key, event.timeStamp);
		this.onPressStart(event);
	};

	private readonly reportEnd = (event: Event): void => {
		const key = pressKey(event);
		if (key === undefined || !event.isTrusted) {
			return;
		}
		this.onPressEnd(event, this.pressStartedAtByKey.get(key));
	};
}
