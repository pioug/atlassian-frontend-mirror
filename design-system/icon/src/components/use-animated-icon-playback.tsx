import {
	type Ref,
	useCallback,
	useEffect,
	useImperativeHandle,
	useMemo,
	useRef,
	useState,
} from 'react';

import type { AnimatedIconRef } from '../types';
import { useAnimatedIconTrigger } from './use-animated-icon-trigger';

const prefersReducedMotion = (): boolean =>
	typeof window !== 'undefined' &&
	typeof window.matchMedia === 'function' &&
	window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * One step of a motion timeline: `phase` is returned by the hook for `durationMs`.
 */
export type MotionStep<P extends string> = {
	phase: P;
	durationMs: number;
};

/**
 * Independent timelines, one per animated element. All tracks start together, each runs its own steps back to
 * back, and the motion is finished when the slowest track ends.
 */
export type MotionTracks<K extends string, P extends string> = Readonly<
	Record<K, readonly MotionStep<P>[]>
>;

export type AnimatedIconPlaybackOptions = {
	/**
	 * Whether the motion can be interrupted when the trigger goes inactive part way (the pointer leaves, for example).
	 *
	 * - `true` (default): the motion is cancelled at once, or replaced by the `exit` if the icon has one.
	 * - `false`: the whole motion plays and the trigger's `reset()` is called once it ends.
	 * - `{ untilMs }`: only the first `untilMs` milliseconds can be interrupted. From then on the rest plays out, as
	 *   with `false`. For a motion whose second half just settles back to rest, where stopping part way would leave
	 *   things half done for the next hover to start from. A trigger that arrives while the rest plays out waits for
	 *   it, like any other.
	 */
	interruptible?: boolean | { untilMs: number };
};

type PlaybackState<K extends string> = {
	phases: Partial<Record<K, string>>;
	lastMotionPhases: Partial<Record<K, string>>;
};

// Goes idle while remembering which phase was active. Returns the same state if the track is already idle,
// so no render.
const trackToIdle = <K extends string>(state: PlaybackState<K>, key: K): PlaybackState<K> => {
	const active = state.phases[key];
	if (active === undefined) {
		return state;
	}
	return {
		phases: { ...state.phases, [key]: undefined },
		lastMotionPhases: { ...state.lastMotionPhases, [key]: active },
	};
};

const allToIdle = <K extends string>(state: PlaybackState<K>): PlaybackState<K> =>
	(Object.keys(state.phases) as K[]).reduce((next, key) => trackToIdle(next, key), state);

// What every track is doing from `time` (ms from the start of the motion) until the next boundary, and whether
// that is the last step of the track.
type Boundary<K extends string, P extends string> = {
	time: number;
	phases: Record<K, P | undefined>;
	final: Record<K, boolean>;
};

// Every instant at which any track starts or ends a step, in order. The hook walks these with one timer, so
// changes that happen at the same instant on different tracks are applied together, in one render.
const toSchedule = <K extends string, P extends string>(
	tracks: MotionTracks<K, P>,
): Boundary<K, P>[] => {
	const times = new Set<number>([0]);
	const timed = (Object.keys(tracks) as K[]).map((key) => {
		let end = 0;
		const steps = tracks[key].map((step, index, all) => {
			const start = end;
			end += step.durationMs;
			times.add(end);
			return { start, end, phase: step.phase, isLast: index === all.length - 1 };
		});
		return { key, steps };
	});
	return [...times]
		.sort((a, b) => a - b)
		.map((time) => {
			const phases = {} as Record<K, P | undefined>;
			const final = {} as Record<K, boolean>;
			for (const { key, steps } of timed) {
				const step = steps.find((candidate) => candidate.start <= time && time < candidate.end);
				phases[key] = step?.phase;
				final[key] = step?.isLast ?? false;
			}
			return { time, phases, final };
		});
};

const toPhases = <K extends string, P extends string>(
	state: PlaybackState<K>,
	phases: Record<K, P | undefined>,
): PlaybackState<K> => {
	const lastMotionPhases = { ...state.lastMotionPhases };
	for (const key of Object.keys(phases) as K[]) {
		const phase = phases[key];
		if (phase !== undefined) {
			lastMotionPhases[key] = phase;
		}
	}
	return { phases, lastMotionPhases };
};

const SINGLE_TRACK = 'timeline';

/**
 * Shared playback control for animated icons: "play once, guarded, interruptible".
 *
 * **Lifecycle.** An icon is at `rest`: every phase is `undefined` and its base styles show. Its `motion` plays once,
 * started by `reanimate()` on the ref or by an `AnimatedIconTrigger` above becoming active. When the motion ends the
 * icon tells the trigger it is done (`complete`) and is at rest again. If the trigger goes inactive part way, the
 * motion is interrupted (see `interruptible`) and the icon returns to rest at once, or through its `exit`.
 *
 * ```
 * rest -> motion -> complete -> rest
 * rest -> motion -> interrupt -> exit -> rest
 * ```
 *
 * **Motion.** A motion is a timeline of steps that run back to back. The hook returns the name of the current step's
 * phase, or `undefined` at rest, and the icon maps each phase to styles. The second value, `lastMotionPhase`, is the
 * motion phase that was active when the motion finished or was interrupted (`undefined` before the first motion), for
 * the rare icon that must keep part of a phase's styles after going idle. Most icons only need `[phase]`. A hold is
 * just a step whose phase the icon styles the same as the one before it.
 *
 * ```ts
 * const MOTION = [
 * 	{ phase: 'shade', durationMs: 700 },
 * 	{ phase: 'hold', durationMs: 100 },
 * 	{ phase: 'redraw', durationMs: 600 },
 * ] as const;
 * ```
 *
 * **Several elements, one ref.** When elements need their own timing, pass a record of timelines (tracks)
 * instead of an array. Every track starts at the same moment and runs its own steps; the hook returns the
 * current phase of each track, and the motion (and the trigger's `done`) completes when the slowest track ends.
 * Delay a track by starting it with a step whose phase you style as the resting state. All tracks share one
 * clock: steps that change at the same instant on different tracks are applied in the same render, so parts
 * that must change together (for example hiding one part as another snaps back) are never seen out of step.
 *
 * ```ts
 * const MOTION = {
 * 	ring: [{ phase: 'out', durationMs: 700 }, { phase: 'reset', durationMs: 100 }],
 * 	star: [{ phase: 'small', durationMs: 700 }],
 * } as const;
 *
 * const [{ ring, star }] = useAnimatedIconPlayback(ref, MOTION);
 * ```
 *
 * **Exit.** Pass `{ exit }` with tracks that use the same keys to give an interrupted motion a way back to rest.
 * When the trigger goes inactive mid-motion, the hook plays the exit instead of snapping to rest, then goes idle.
 * While it plays, the returned phases are the exit's, and the tracks form's second value, `lastMotionPhases`, still
 * holds the motion phase each track was in when it was interrupted. An icon can keep that phase's style applied
 * while the exit starts, so a part that is mid-move stays on its way instead of jumping. The last step of a track is
 * taken to be its rest hold: a track that has reached it is settled, has nothing left to undo and skips the exit, so
 * end every track of an icon that has an exit with a step at rest. A trigger or `reanimate()` that arrives during the
 * exit waits for it to finish.
 *
 * ```ts
 * const [phases, lastMotionPhases] = useAnimatedIconPlayback(ref, MOTION, { exit: EXIT });
 * ```
 *
 * **Interruptibility.** `interruptible` defaults to `true`. Pass `false` for a motion that should always play through,
 * or `{ untilMs }` to make only its first part interruptible.
 *
 * Keep steps longer than a frame (about 16ms). A shorter step can be batched away by React or never be styled by
 * the browser. To snap a value instantly, leave it out of the destination style's `transition-property` instead.
 *
 * When the user prefers reduced motion nothing plays: every phase stays `undefined`, so icons never need their
 * own reduced motion CSS. The trigger is still told the icon is done straight away so it doesn't stay active.
 *
 * Call this once per icon. A second call with the same ref overwrites `reanimate()` and starts a second timer;
 * model overlapping effects as phases of one timeline, or as tracks, instead.
 *
 * `motion` (and `exit`) must be module-level constants. A new array or object on every render would change
 * `play`, re-run the trigger effect and cancel the motion.
 *
 * To write a new animated icon: define the glyph, the motion, and a style for each phase.
 */
export function useAnimatedIconPlayback<P extends string>(
	ref: Ref<AnimatedIconRef> | undefined,
	motion: readonly MotionStep<P>[],
	options?: AnimatedIconPlaybackOptions,
): readonly [phase: P | undefined, lastMotionPhase: P | undefined];
export function useAnimatedIconPlayback<
	T extends Readonly<Record<string, readonly MotionStep<string>[]>>,
	E extends Readonly<Record<string, readonly MotionStep<string>[]>> = Record<never, never>,
>(
	ref: Ref<AnimatedIconRef> | undefined,
	motion: T,
	options?: AnimatedIconPlaybackOptions & { exit?: E },
): readonly [
	phases: {
		readonly [K in keyof T]:
			| T[K][number]['phase']
			| (K extends keyof E ? E[K][number]['phase'] : never)
			| undefined;
	},
	lastMotionPhases: { readonly [K in keyof T]: T[K][number]['phase'] | undefined },
];
export function useAnimatedIconPlayback<K extends string, P extends string>(
	ref: Ref<AnimatedIconRef> | undefined,
	timelineOrTracks: readonly MotionStep<P>[] | MotionTracks<K, P>,
	{
		interruptible = true,
		exit,
	}: AnimatedIconPlaybackOptions & { exit?: MotionTracks<K, string> } = {},
):
	| readonly [P | undefined, P | undefined]
	| readonly [Readonly<Record<K, string | undefined>>, Readonly<Record<K, P | undefined>>] {
	const isSingleTimeline = Array.isArray(timelineOrTracks);
	// A single timeline is one track. `timelineOrTracks` is a module-level constant, so this is stable.
	const tracks = useMemo(
		() =>
			(isSingleTimeline ? { [SINGLE_TRACK]: timelineOrTracks } : timelineOrTracks) as MotionTracks<
				K,
				P
			>,
		[isSingleTimeline, timelineOrTracks],
	);

	const isInterruptible = interruptible !== false;
	const interruptibleUntilMs =
		typeof interruptible === 'object' ? interruptible.untilMs : undefined;

	const trigger = useAnimatedIconTrigger();
	const isTriggerActive = trigger?.isActive;
	const startMotion = trigger?.start;
	// `lastMotionPhases` holds, per track, the most recent phase that was active. It survives the phase going back to
	// `undefined` (the motion finished or was interrupted), and is replaced when the next motion starts. Both
	// change in the one state update, so tracking it costs no extra render.
	const [{ phases, lastMotionPhases }, setState] = useState<PlaybackState<K>>({
		phases: {},
		lastMotionPhases: {},
	});
	// Holds the timer to the next boundary. Defined for as long as a motion or its exit is playing.
	const timeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
	const schedule = useMemo(() => toSchedule(tracks), [tracks]);
	const exitSchedule = useMemo(() => (exit ? toSchedule(exit) : undefined), [exit]);
	// The boundary the motion is in, the tracks that skip the exit, and whether the exit is playing.
	const indexRef = useRef(0);
	const skippedRef = useRef<readonly K[]>([]);
	const isExitingRef = useRef(false);

	// Called when the motion that is currently playing finishes. Cleared if the motion is cancelled.
	const onCompleteRef = useRef<(() => void) | undefined>(undefined);

	const complete = useCallback(() => {
		const onComplete = onCompleteRef.current;
		onCompleteRef.current = undefined;
		onComplete?.();
	}, []);

	const runBoundary = useCallback(
		(index: number) => {
			indexRef.current = index;
			const boundary = schedule[index];
			const next = schedule[index + 1];
			if (!next) {
				timeoutRef.current = undefined;
				setState(allToIdle);
				complete();
				return;
			}
			// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
			setState((state) => toPhases(state, boundary.phases));
			// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
			timeoutRef.current = setTimeout(() => runBoundary(index + 1), next.time - boundary.time);
		},
		[schedule, complete],
	);

	const runExit = useCallback(
		(index: number) => {
			const boundary = exitSchedule?.[index];
			const next = exitSchedule?.[index + 1];
			if (!exitSchedule || !boundary) {
				return;
			}
			if (!next) {
				timeoutRef.current = undefined;
				isExitingRef.current = false;
				// Keeps `lastMotionPhases` as the motion left it: the exit's phases are not motion phases.
				setState((state) => ({ phases: {}, lastMotionPhases: state.lastMotionPhases }));
				// A trigger that arrived during the exit still has to be told the icon is done.
				complete();
				return;
			}
			const phases: Partial<Record<K, string | undefined>> = { ...boundary.phases };
			for (const key of skippedRef.current) {
				phases[key] = undefined;
			}
			setState((state) => ({ phases, lastMotionPhases: state.lastMotionPhases }));
			timeoutRef.current = setTimeout(() => runExit(index + 1), next.time - boundary.time);
		},
		[exitSchedule, complete],
	);

	const clearTimer = useCallback(() => {
		clearTimeout(timeoutRef.current);
		timeoutRef.current = undefined;
		isExitingRef.current = false;
	}, []);

	// Does nothing while a motion is already playing, so spamming `reanimate()` can't restart or stack
	// motions. A caller that supplies `onComplete` while one is playing still gets it called at the end.
	const play = useCallback(
		(onComplete?: () => void) => {
			if (prefersReducedMotion()) {
				onComplete?.();
				return;
			}
			if (onComplete) {
				onCompleteRef.current = onComplete;
			}
			if (timeoutRef.current !== undefined) {
				return;
			}
			runBoundary(0);
		},
		[runBoundary],
	);

	// Removes every phase immediately and clears the pending timer, which stops the rest of the timelines.
	const cancel = useCallback(() => {
		clearTimer();
		onCompleteRef.current = undefined;
		setState(allToIdle);
	}, [clearTimer]);

	// The trigger went inactive. Plays the exit, if there is one and a motion is part way, in place of `cancel`.
	const interrupt = useCallback(() => {
		if (isExitingRef.current) {
			return;
		}
		if (!exitSchedule || timeoutRef.current === undefined) {
			cancel();
			return;
		}
		// @ts-expect-error - FUN-1770 TS2339: noUncheckedIndexedAccess diagnostics at this line
		const { final } = schedule[indexRef.current];
		const keys = Object.keys(tracks) as K[];
		const skipped = keys.filter((key) => final[key]);
		if (skipped.length === keys.length) {
			cancel();
			return;
		}
		clearTimer();
		onCompleteRef.current = undefined;
		skippedRef.current = skipped;
		isExitingRef.current = true;
		runExit(0);
	}, [exitSchedule, schedule, tracks, cancel, clearTimer, runExit]);

	useImperativeHandle(ref, () => ({ reanimate: () => play() }), [play]);

	// The trigger's `done` for the motion this icon started, so it can be called if the icon unmounts first.
	const doneRef = useRef<(() => void) | undefined>(undefined);

	useEffect(() => {
		if (!isTriggerActive || !startMotion) {
			return;
		}
		// The trigger stays active until every icon it started has called its own `done`.
		const { done, cancel: cancelMotion } = startMotion();
		doneRef.current = done;
		play(done);
		// Runs when the trigger deactivates before the motion completes (and on unmount), so the
		// motion is interruptible rather than finishing after the pointer has left. The trigger stops
		// waiting for it without counting it as finished.
		// A non-interruptible motion keeps its timer and plays on; the effect below clears it on unmount.
		if (!isInterruptible) {
			return undefined;
		}
		return () => {
			// Past `interruptibleUntilMs` the rest of the motion plays out instead of being cancelled.
			const isPastInterruptible =
				interruptibleUntilMs !== undefined &&
				timeoutRef.current !== undefined &&
				// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
				schedule[indexRef.current].time >= interruptibleUntilMs;
			if (isPastInterruptible) {
				return;
			}
			interrupt();
			cancelMotion();
		};
	}, [
		isTriggerActive,
		play,
		interrupt,
		startMotion,
		isInterruptible,
		interruptibleUntilMs,
		schedule,
	]);

	// A ref-driven motion has no cleanup of its own, so clear its timer on unmount. An icon that unmounts
	// part way through must still tell the trigger it is done, or the trigger would wait for it forever.
	const isMountedRef = useRef(false);
	useEffect(() => {
		isMountedRef.current = true;
		return () => {
			isMountedRef.current = false;
			clearTimer();
			const done = doneRef.current;
			// React Strict Mode unmounts and remounts straight away. Waiting a microtask lets that remount
			// win, so the trigger isn't told the icon is done before it has played.
			void Promise.resolve().then(() => {
				if (!isMountedRef.current) {
					done?.();
				}
			});
		};
	}, [clearTimer]);

	return useMemo(() => {
		if (isSingleTimeline) {
			return [
				phases[SINGLE_TRACK as K] as P | undefined,
				lastMotionPhases[SINGLE_TRACK as K] as P | undefined,
			] as const;
		}
		const keys = Object.keys(tracks) as K[];
		const current = {} as Record<K, string | undefined>;
		const last = {} as Record<K, P | undefined>;
		for (const key of keys) {
			current[key] = phases[key];
			last[key] = lastMotionPhases[key] as P | undefined;
		}
		return [current, last] as const;
	}, [isSingleTimeline, phases, lastMotionPhases, tracks]);
}
