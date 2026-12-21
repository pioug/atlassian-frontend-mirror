import { getDocument } from '@atlaskit/browser-apis';

import { SCHEMA_VERSION } from './bucket-boundaries';
import { interactionEventKind } from './interaction-events';
import { InteractionObserver } from './interaction-observer';
import type { InteractionEntry } from './interaction-tracker';
import { InteractivitySession } from './interactivity-session';
import { LifecycleObserver } from './lifecycle-observer';
import { PressObserver } from './press-observer';
import { RegionEventObserver } from './region-event-observer';
import { SnapshotScheduler } from './snapshot-scheduler';
import type {
	InteractivityRegion,
	InteractivitySnapshot,
	InterimReason,
	RegionSnapshot,
	SessionKeys,
	SnapshotSendHints,
} from './types';

export type InteractivityCollectorOptions<
	RegionName extends string,
	Keys extends SessionKeys,
	EndReason extends string,
> = {
	/** Called as the snapshot is taken, so what the owner reads then is of the same moment. */
	emit: (
		snapshot: InteractivitySnapshot<RegionName, Keys, EndReason>,
		sendHints: SnapshotSendHints,
	) => void;
	/**
	 * What the owner can end a session with: a changed session key, or a stop. Fixed for the
	 * collector, like the regions. A reason not declared here still ends the session, is reported as
	 * given, and goes to `onError`. Not an `InterimReason`, or a snapshot's `reason` would not tell
	 * whether the session ended.
	 *
	 * Written out as literals: a `string[]` built at runtime does not compile, because with it any
	 * string would pass as an end reason.
	 */
	endReasons: string extends EndReason ? never : readonly Exclude<EndReason, InterimReason>[];
	/**
	 * Called with what the collector could not do as asked, where it carries on instead of throwing:
	 * an undeclared region, session key or end reason, a region selector the browser cannot parse,
	 * or an `emit` that threw. Each one is reported once per collector.
	 */
	onError: (error: Error) => void;
	/**
	 * The parts of the page whose interactions are counted on their own. Fixed for the collector.
	 *
	 * Written out as literals: a `string[]` built at runtime does not compile, because with it any
	 * string would pass as a region.
	 */
	regions: string extends RegionName ? never : readonly RegionName[];
	/**
	 * Every session key with the value it has now, `undefined` when not known yet. A key's type is
	 * that of its value here, so one not known yet needs a type that also allows the known ones,
	 * like a function returning `string | undefined`.
	 *
	 * Written out as an object literal: a `Record<string, …>` does not compile, because with it any
	 * string would pass as a session key.
	 */
	sessionKeys: string extends keyof Keys ? never : Keys;
};

/** The session keys whose type allows not knowing the value. */
type UnknowableKey<Keys extends SessionKeys> = {
	[Key in keyof Keys]: undefined extends Keys[Key] ? Key : never;
}[keyof Keys];

export type SessionKeysChange<Keys extends SessionKeys, EndReason extends string> = {
	/** What the session ends with if any of the values is a different known one. */
	endReason: EndReason;
	/** The keys the next session does not know yet. Only a change that ends the session uses them. */
	unknownKeys?: readonly UnknowableKey<Keys>[];
	/** The keys that may have changed. `undefined` is no information, never a change. */
	values: Partial<Keys>;
};

const UNDECLARED_REGION: InteractivityRegion = {
	addElement: () => () => {},
	addSelector: () => () => {},
};

/** Declared as end reasons by an untyped owner, they would make a session's end look like it goes on. */
const INTERIM_REASONS: ReadonlySet<string> = new Set<InterimReason>([
	'timer',
	'hidden',
	'pagehide',
]);

/** Enough to see what is wrong; a name built at runtime would otherwise grow it without end. */
const MAX_REPORTED_ERRORS = 100;

/**
 * Collects interaction latencies and emits session-to-date snapshots.
 *
 * Every interaction is counted in `page`, and the ones with a region again in that region, in `all`
 * and in the group of its kind, which is what tells a slow region apart from a slow page around it.
 * An interaction with two regions is counted in each of them.
 *
 * `start` and `stop` bound the collecting, and every `start` opens a new session. Within it there
 * can be several more, because a session covers one value of each session key: the first known
 * value fills the session in, and a different one ends it and opens the next.
 */
export class InteractivityCollector<
	RegionName extends string = never,
	Keys extends SessionKeys = SessionKeys,
	EndReason extends string = never,
> {
	private readonly emit: InteractivityCollectorOptions<RegionName, Keys, EndReason>['emit'];
	private readonly regions: readonly string[];
	private readonly endReasons: ReadonlySet<string>;
	private readonly onError: InteractivityCollectorOptions<RegionName, Keys, EndReason>['onError'];
	private readonly reportedErrors = new Set<string>();
	/** The latest known value of each key, which a new session starts with. */
	private readonly sessionKeys: Keys;

	private readonly interactionObserver: InteractionObserver;
	private readonly regionEventObservers = new Map<string, RegionEventObserver>();
	private readonly pressObserver: PressObserver;
	private readonly snapshotScheduler: SnapshotScheduler;
	private readonly lifecycleObserver: LifecycleObserver;

	/** There only while collecting. */
	private session: InteractivitySession<Keys> | undefined;
	/** The last interaction the sessions so far collected, so the next one does not count it again. */
	private lastCollectedInteractionId = 0;

	/** Touches nothing of the page until `start`, so an owner can create it while rendering. */
	constructor(options: InteractivityCollectorOptions<RegionName, Keys, EndReason>) {
		this.emit = options.emit;
		// A region declared twice is still one region in the snapshot.
		this.regions = [...new Set(options.regions)];
		this.endReasons = new Set(options.endReasons);
		this.onError = options.onError;
		for (const endReason of this.endReasons) {
			if (INTERIM_REASONS.has(endReason)) {
				this.reportOnce(new Error(`Reserved interactivity end reason: ${endReason}`));
			}
		}
		this.sessionKeys = { ...options.sessionKeys };

		this.interactionObserver = new InteractionObserver((entries) => this.recordEntries(entries));
		for (const region of this.regions) {
			this.regionEventObservers.set(
				region,
				new RegionEventObserver({
					onInvalidSelector: (selector) =>
						this.reportOnce(new Error(`Invalid interactivity region selector: ${selector}`)),
				}),
			);
		}
		this.pressObserver = new PressObserver(
			(event) => this.recordPressStart(event),
			(event, pressStartedAt) => this.recordPressEnd(event, pressStartedAt),
		);
		this.snapshotScheduler = new SnapshotScheduler(() => this.onTimer());
		this.lifecycleObserver = new LifecycleObserver({
			onHidden: () => this.onHidden(),
			onVisible: () => this.onVisible(),
			onPageHide: () => this.onPageHide(),
			onPageShow: () => this.onPageShow(),
		});
	}

	/**
	 * Starts collecting in a new session. Calling it again while collecting changes nothing.
	 *
	 * @returns whether collecting is running; `false` when the browser cannot support it.
	 */
	start(): boolean {
		if (this.session) {
			return true;
		}

		if (!InteractionObserver.isSupported()) {
			return false;
		}

		this.session = this.createSession();
		this.interactionObserver.start();
		this.pressObserver.start();
		for (const [region, regionEventObserver] of this.regionEventObservers) {
			regionEventObserver.start((event) => this.recordRegionEvent(region, event));
		}
		this.snapshotScheduler.start();
		this.lifecycleObserver.start();

		return true;
	}

	/** Reports the session as ended by `endReason`, and stops collecting until the next `start`. */
	stop({ endReason }: { endReason: EndReason }): void {
		this.checkEndReason(endReason);
		if (!this.session) {
			return;
		}

		this.endSession(endReason, { immediate: true });
		this.interactionObserver.stop();
		this.pressObserver.stop();
		for (const regionEventObserver of this.regionEventObservers.values()) {
			regionEventObserver.stop();
		}
		this.snapshotScheduler.stop();
		this.lifecycleObserver.stop();
	}

	/**
	 * What the region is made of, for its owner to fill in; the same object every time. The session
	 * is not tied to it: interactions from before an element or a selector arrives are counted in
	 * `page` only.
	 */
	region(name: RegionName): InteractivityRegion {
		const regionEventObserver = this.regionEventObservers.get(name);
		if (!regionEventObserver) {
			this.reportOnce(new Error(`Undeclared interactivity region: ${name}`));
			return UNDECLARED_REGION;
		}
		return regionEventObserver;
	}

	/**
	 * The first known value of a key fills the session in. A different known one ends it with
	 * `endReason`, once, however many keys changed, and the next one starts without `unknownKeys`.
	 */
	setSessionKeys({
		values,
		unknownKeys = [],
		endReason,
	}: SessionKeysChange<Keys, EndReason>): void {
		this.checkEndReason(endReason);

		let rotates = false;
		for (const key in values) {
			if (this.updateSessionKey(key, values[key])) {
				rotates = true;
			}
		}
		for (const key of unknownKeys) {
			// A value given in the same change wins.
			if (this.isSessionKey(key) && rotates && values[key] === undefined) {
				Object.assign(this.sessionKeys, { [key]: undefined });
			}
		}

		// A stopped collector has no session to end: the next `start` opens one with these values.
		if (!this.session) {
			return;
		}

		if (rotates) {
			this.endSession(endReason, { immediate: false });
			this.session = this.createSession();
			this.snapshotScheduler.restart();
		} else {
			Object.assign(this.session.sessionKeys, this.sessionKeys);
		}
	}

	/**
	 * Keeps the key's value when it is a new known one.
	 *
	 * @returns whether the session has to end, because the key had a different known value.
	 */
	private updateSessionKey<Key extends keyof Keys>(key: Key, value: Partial<Keys>[Key]): boolean {
		if (!this.isSessionKey(key) || value === undefined || value === this.sessionKeys[key]) {
			return false;
		}

		const hadValue = this.sessionKeys[key] !== undefined;
		this.sessionKeys[key] = value;
		return hadValue;
	}

	private isSessionKey(key: keyof Keys): boolean {
		if (Object.prototype.hasOwnProperty.call(this.sessionKeys, key)) {
			return true;
		}
		this.reportOnce(new Error(`Undeclared interactivity session key: ${String(key)}`));
		return false;
	}

	private checkEndReason(endReason: EndReason): void {
		if (!this.endReasons.has(endReason)) {
			this.reportOnce(new Error(`Undeclared interactivity end reason: ${endReason}`));
		}
	}

	/** Reports an error once, however often it repeats: some come on every render or snapshot. */
	private reportOnce(error: Error): void {
		if (this.reportedErrors.has(error.message) || this.reportedErrors.size >= MAX_REPORTED_ERRORS) {
			return;
		}
		this.reportedErrors.add(error.message);
		try {
			this.onError(error);
		} catch {
			// An `onError` that throws leaves nowhere to report to, and the collector carries on.
		}
	}

	/**
	 * Its timings start now, with the collecting, and it counts only interactions after the ones
	 * the previous session saw, so entries still arriving for those are not counted twice.
	 */
	private createSession(): InteractivitySession<Keys> {
		return new InteractivitySession({
			hidden: getDocument()?.visibilityState === 'hidden',
			regions: this.regions,
			sessionKeys: { ...this.sessionKeys },
			lastOutsideInteractionId: this.lastCollectedInteractionId,
		});
	}

	/** Reports the session as ended by `endReason`, without a press still going on, and lets go of it. */
	private endSession(endReason: EndReason, { immediate }: SnapshotSendHints): void {
		// First, so a press the browser already holds an entry for is known to have ended.
		this.interactionObserver.drain();
		this.leaveOutUnmeasuredLastPress();
		this.takeSnapshot(endReason, { immediate });
		if (this.session) {
			this.lastCollectedInteractionId =
				this.session.boundary.lastInsideInteractionId ?? this.lastCollectedInteractionId;
		}
		this.session = undefined;
	}

	/**
	 * A press Event Timing has not measured by the end of the session is still going on: the press
	 * that started a navigation is measured once the next page has painted. Counted without a
	 * latency it would read as faster than 16 ms, so it is not counted at all. A press that really
	 * was that fast is never measured either, and is left out with it.
	 */
	private leaveOutUnmeasuredLastPress(): void {
		const session = this.session;
		const lastPress = session?.lastPress;
		if (!session || !lastPress || lastPress.measured) {
			return;
		}
		if (lastPress.pageInteractionCount + lastPress.regionCounts.length === 0) {
			return;
		}

		for (const { kind, region } of lastPress.regionCounts) {
			const regionGroups = session.regionGroups.get(region);
			regionGroups?.all.uncountTotal();
			regionGroups?.[kind].uncountTotal();
		}
		session.outsideInteractionCount += lastPress.pageInteractionCount;
		// Back to where it was before the press, unless a snapshot has reported the press: then the
		// session differs from that snapshot.
		session.revision = lastPress.emitted
			? session.revision + 1
			: session.revision - lastPress.regionCounts.length;
		session.lastPress = undefined;
	}

	private onTimer(): void {
		this.takeSnapshot('timer', { immediate: false });
	}

	private onHidden(): void {
		if (this.session && this.session.hiddenSince === undefined) {
			this.session.hiddenSince = performance.now();
		}
		this.takeSnapshot('hidden', { immediate: true });
	}

	private onVisible(): void {
		const session = this.session;
		if (!session) {
			return;
		}

		if (session.hiddenSince !== undefined) {
			session.hiddenMs += performance.now() - session.hiddenSince;
			session.hiddenSince = undefined;
		}
		session.lifecycleSnapshotEmitted = false;
	}

	private onPageHide(): void {
		this.takeSnapshot('pagehide', { immediate: true });
	}

	/**
	 * The page came back from the back/forward cache, which never raises a visibility change.
	 * The session continues, and the signal that suspended it has been reported, so the next
	 * one is due.
	 */
	private onPageShow(): void {
		if (this.session) {
			this.session.lifecycleSnapshotEmitted = false;
		}
	}

	private recordPressStart(event: Event): void {
		if (!this.session) {
			return;
		}

		this.session.lastPress = {
			startedAt: event.timeStamp,
			emitted: false,
			measured: false,
			// The page counts a key press when it starts.
			pageInteractionCount: interactionEventKind(event.type)?.counts ? 1 : 0,
			regionCounts: [],
		};
	}

	private recordPressEnd(event: Event, pressStartedAt: number | undefined): void {
		const session = this.session;
		if (!session) {
			return;
		}

		// The page counts a pointer press when it ends.
		const counts = interactionEventKind(event.type)?.counts;
		if (session.boundary.locatePressEnd(event, pressStartedAt) === 'outside') {
			if (counts) {
				session.outsideInteractionCount += 1;
			}
			return;
		}

		if (counts && session.lastPress && pressStartedAt === session.lastPress.startedAt) {
			session.lastPress.pageInteractionCount += 1;
		}
	}

	/**
	 * Counts an interaction with a region, including the ones Event Timing never reports because
	 * they were faster than its threshold — which is why a count alone moves the session on.
	 */
	private recordRegionEvent(region: string, event: Event): void {
		// An event a script dispatched is no interaction: the browser counts none of them either.
		const session = this.session;
		if (!session || !event.isTrusted || session.boundary.locateEvent(event) === 'outside') {
			return;
		}

		const kind = session.tracker.recordRegionEvent(region, event);
		const regionGroups = session.regionGroups.get(region);
		if (!kind || !regionGroups) {
			return;
		}

		regionGroups.all.countTotal();
		regionGroups[kind].countTotal();
		session.revision += 1;

		const { lastPress } = session;
		if (lastPress && event.timeStamp >= lastPress.startedAt) {
			lastPress.regionCounts.push({ kind, region });
		}
	}

	private recordEntries(entries: InteractionEntry[]): void {
		// Entries the browser hands over after `stop` belong to no session.
		const session = this.session;
		if (!session) {
			return;
		}

		for (const entry of entries) {
			if (session.boundary.locateEntry(entry) === 'outside') {
				continue;
			}

			const update = session.tracker.merge(entry);
			if (!update) {
				continue;
			}

			let changed = session.page.trackInteractionUpdate(update);
			if (update.attribution) {
				const { kind, regions } = update.attribution;
				for (const region of regions) {
					const regionGroups = session.regionGroups.get(region);
					if (!regionGroups) {
						continue;
					}
					changed = regionGroups.all.trackInteractionUpdate(update) || changed;
					changed = regionGroups[kind].trackInteractionUpdate(update) || changed;
				}
			}

			if (changed) {
				session.revision += 1;
			}

			const { lastPress } = session;
			if (lastPress && update.type === 'new' && entry.startTime >= lastPress.startedAt) {
				lastPress.measured = true;
			}
		}
	}

	private takeSnapshot(reason: InterimReason | EndReason, { immediate }: SnapshotSendHints): void {
		const session = this.session;
		if (!session) {
			return;
		}

		// Checked before anything is consumed: `visibilitychange` and `pagehide` fire back to
		// back on the same transition and it is reported once, and draining first would take
		// entries out of the browser's queue only to suppress the snapshot carrying them.
		const lifecycleSignal = reason === 'hidden' || reason === 'pagehide';
		if (lifecycleSignal && session.lifecycleSnapshotEmitted) {
			return;
		}

		// Must run before the change check: the browser may be holding entries that have not reached
		// the observer callback yet, and on `pagehide` there is no later chance to pick them up.
		this.interactionObserver.drain();

		if (session.revision === session.emittedRevision) {
			return;
		}

		if (lifecycleSignal) {
			session.lifecycleSnapshotEmitted = true;
		}

		session.seq += 1;
		session.emittedRevision = session.revision;
		if (session.lastPress) {
			session.lastPress.emitted = true;
		}

		const now = performance.now();
		const hiddenMs =
			session.hiddenMs + (session.hiddenSince === undefined ? 0 : now - session.hiddenSince);
		const pageTotalCount =
			InteractionObserver.readPageInteractionCount() -
			session.interactionCountAtStart -
			session.outsideInteractionCount;

		const regions: Record<string, RegionSnapshot> = {};
		for (const [region, regionGroups] of session.regionGroups) {
			regions[region] = {
				all: regionGroups.all.snapshot(),
				typing: regionGroups.typing.snapshot(),
				pointer: regionGroups.pointer.snapshot(),
				other: regionGroups.other.snapshot(),
			};
		}

		// `emit` runs from timers, page events and the owner's own callbacks, none of which expects a throw.
		try {
			this.emit(
				{
					schema: SCHEMA_VERSION,
					interactivitySessionId: session.id,
					seq: session.seq,
					reason,
					sessionKeys: { ...session.sessionKeys },
					activeMs: Math.round(Math.max(0, now - session.startedAt - hiddenMs)),
					hiddenMs: Math.round(hiddenMs),
					// Only `page` is told its total; each region has counted its own.
					page: session.page.snapshot(pageTotalCount),
					regions,
				},
				{ immediate },
			);
		} catch (error) {
			this.reportOnce(error instanceof Error ? error : new Error(String(error)));
		}
	}
}
