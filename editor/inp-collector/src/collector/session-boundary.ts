import { BoundedMap } from '../collections/bounded-map';
import { eventKey } from './interaction-events';
import type { InteractionEntry } from './interaction-tracker';

/** Entries of one interaction arrive within it, so older than the last few hundred is not needed. */
const MAX_TRACKED = 256;

export type SessionBoundaryStart = {
	/**
	 * The last interaction inside the previous session. Without it, an entry still arriving for
	 * that session's interaction would look new here and be counted twice.
	 */
	lastOutsideInteractionId: number;
	/**
	 * When the session opened. No id can keep out an interaction started before the first session
	 * of a page: Event Timing produces the entry after the event was presented, so the click that
	 * made the owner start collecting reaches an observer which subscribed while its handler ran.
	 */
	startedAt: number;
};

/** Where an event or an entry is: in the session, or in an interaction that started before it. */
export type BoundarySide = 'inside' | 'outside';

/**
 * Decides what is of one session. An interaction belongs to the session its press started in, so
 * the session leaves out the ones the previous session saw and the ones started before it opened.
 */
export class SessionBoundary {
	/** Not there until an interaction is inside. */
	lastInsideInteractionId: number | undefined;

	private readonly startedAt: number;
	private readonly lastOutsideInteractionId: number;

	/** The events and interactions found outside so far, for what else arrives of them. */
	private readonly outsideEvents = new BoundedMap<string, true>(MAX_TRACKED);
	private readonly outsideInteractions = new BoundedMap<number, true>(MAX_TRACKED);

	constructor({ startedAt, lastOutsideInteractionId }: SessionBoundaryStart) {
		this.startedAt = startedAt;
		this.lastOutsideInteractionId = lastOutsideInteractionId;
	}

	/** The event that ends a press is where the press started, which is outside when not known. */
	locatePressEnd(event: Event, pressStartedAt: number | undefined): BoundarySide {
		if (pressStartedAt !== undefined && pressStartedAt >= this.startedAt) {
			return 'inside';
		}

		this.outsideEvents.set(eventKey(event.type, event.timeStamp), true);
		return 'outside';
	}

	locateEvent(event: Event): BoundarySide {
		return this.outsideEvents.get(eventKey(event.type, event.timeStamp)) ? 'outside' : 'inside';
	}

	/** An entry is where its interaction is. */
	locateEntry(entry: InteractionEntry): BoundarySide {
		const { interactionId } = entry;
		if (!interactionId) {
			return 'inside';
		}

		if (
			interactionId <= this.lastOutsideInteractionId ||
			this.outsideInteractions.get(interactionId)
		) {
			return 'outside';
		}

		// An entry is dated by its own event, so the later ones of the interaction are found by id.
		if (
			entry.startTime < this.startedAt ||
			this.outsideEvents.get(eventKey(entry.name, entry.startTime))
		) {
			this.outsideInteractions.set(interactionId, true);
			return 'outside';
		}

		this.lastInsideInteractionId = Math.max(this.lastInsideInteractionId ?? 0, interactionId);
		return 'inside';
	}
}
