import React, { createRef } from 'react';

import { act, render } from '@atlassian/testing-library/testing-library/react';

import type { AnimatedIconRef } from '../../../types';
import { AnimatedIconContext, type AnimatedIconContextValue } from '../../animated-icon-context';
import {
	type AnimatedIconPlaybackOptions,
	type MotionStep,
	useAnimatedIconPlayback,
} from '../../use-animated-icon-playback';

const SINGLE = [{ phase: 'playing', durationMs: 400 }] as const;

const MULTI = [
	{ phase: 'shade', durationMs: 700 },
	{ phase: 'hold', durationMs: 100 },
	{ phase: 'redraw', durationMs: 600 },
] as const;
const MULTI_TOTAL = 1400;

/**
 * What a test passes for the trigger. `reset` is called once when the icon says it is done, which is
 * what `start()` hands back as `done`.
 */
type MotionValue = { isActive: boolean; reset: () => void } | undefined;

// A real trigger keeps `start` stable between renders, and the hook re-runs its effect if it changes.
const startByReset = new WeakMap<() => void, AnimatedIconContextValue['start']>();
const toContextValue = (value: MotionValue): AnimatedIconContextValue | undefined => {
	if (!value) {
		return undefined;
	}
	let start = startByReset.get(value.reset);
	if (!start) {
		const { reset } = value;
		start = () => ({ done: reset, cancel: () => {} });
		startByReset.set(reset, start);
	}
	return { isActive: value.isActive, start };
};

/**
 * Renders the hook inside an `AnimatedIconContext` and exposes what it returns through `result.current`.
 * `rerender` swaps the context value without remounting, as an `AnimatedIconTrigger` would.
 */
const setup = <P extends string>(
	timeline: readonly MotionStep<P>[],
	initial?: MotionValue,
	options?: AnimatedIconPlaybackOptions,
) => {
	const ref = createRef<AnimatedIconRef>();
	const result: { current: P | undefined } = { current: undefined };
	const lastMotionPhase: { current: P | undefined } = { current: undefined };

	const Harness = () => {
		[result.current, lastMotionPhase.current] = useAnimatedIconPlayback(ref, timeline, options);
		return null;
	};
	const tree = (value: MotionValue) => (
		<AnimatedIconContext.Provider value={toContextValue(value)}>
			<Harness />
		</AnimatedIconContext.Provider>
	);

	const view = render(tree(initial));
	return {
		ref,
		result,
		lastMotionPhase,
		rerender: (value: MotionValue) => view.rerender(tree(value)),
		unmount: view.unmount,
	};
};

const advance = (ms: number) => {
	act(() => {
		jest.advanceTimersByTime(ms);
	});
};

describe('useAnimatedIconPlayback', () => {
	beforeEach(() => {
		jest.useFakeTimers();
	});

	afterEach(() => {
		jest.useRealTimers();
	});

	describe('single step', () => {
		it('is idle by default', () => {
			const { result } = setup(SINGLE);
			expect(result.current).toBeUndefined();
		});

		it('plays for the duration when reanimate() is called, then stops', () => {
			const { result, ref } = setup(SINGLE);

			act(() => ref.current?.reanimate());
			expect(result.current).toBe('playing');

			advance(399);
			expect(result.current).toBe('playing');

			advance(1);
			expect(result.current).toBeUndefined();
		});

		it('ignores reanimate() while a motion is already playing', () => {
			const { result, ref } = setup(SINGLE);

			act(() => ref.current?.reanimate());
			advance(300);
			act(() => ref.current?.reanimate());
			act(() => ref.current?.reanimate());
			expect(jest.getTimerCount()).toBe(1);

			// The extra calls did not extend the original window.
			advance(100);
			expect(result.current).toBeUndefined();
		});

		it('plays again once the previous motion has completed', () => {
			const { result, ref } = setup(SINGLE);

			act(() => ref.current?.reanimate());
			advance(400);
			act(() => ref.current?.reanimate());

			expect(result.current).toBe('playing');
		});

		it('plays when the trigger becomes active and calls reset once at the end', () => {
			const reset = jest.fn();
			const { result } = setup(SINGLE, { isActive: true, reset });
			expect(result.current).toBe('playing');

			advance(400);
			expect(result.current).toBeUndefined();
			expect(reset).toHaveBeenCalledTimes(1);
		});

		it('cancels immediately, without calling reset, when the trigger goes inactive', () => {
			const reset = jest.fn();
			const { result, rerender } = setup(SINGLE, { isActive: true, reset });
			expect(result.current).toBe('playing');

			rerender({ isActive: false, reset });
			expect(result.current).toBeUndefined();
			expect(jest.getTimerCount()).toBe(0);

			advance(400);
			expect(reset).not.toHaveBeenCalled();
		});

		it('still calls reset when the trigger activates during a ref-driven motion', () => {
			const reset = jest.fn();
			const { ref, rerender } = setup(SINGLE, { isActive: false, reset });

			act(() => ref.current?.reanimate());
			advance(200);
			rerender({ isActive: true, reset });
			expect(jest.getTimerCount()).toBe(1);

			advance(200);
			expect(reset).toHaveBeenCalledTimes(1);
		});

		it('clears the timer on unmount', () => {
			const { ref, unmount } = setup(SINGLE);

			act(() => ref.current?.reanimate());
			expect(jest.getTimerCount()).toBe(1);

			unmount();
			expect(jest.getTimerCount()).toBe(0);
		});
	});

	describe('multiple steps', () => {
		it('moves through each phase in order, then goes idle', () => {
			const { result, ref } = setup(MULTI);
			expect(result.current).toBeUndefined();

			act(() => ref.current?.reanimate());
			expect(result.current).toBe('shade');

			advance(699);
			expect(result.current).toBe('shade');
			advance(1);
			expect(result.current).toBe('hold');

			advance(99);
			expect(result.current).toBe('hold');
			advance(1);
			expect(result.current).toBe('redraw');

			advance(599);
			expect(result.current).toBe('redraw');
			advance(1);
			expect(result.current).toBeUndefined();
			expect(jest.getTimerCount()).toBe(0);
		});

		it.each([
			['shade', 300],
			['hold', 750],
			['redraw', 1000],
		])('ignores reanimate() during %s', (phase, elapsed) => {
			const { result, ref } = setup(MULTI);

			act(() => ref.current?.reanimate());
			advance(elapsed);
			expect(result.current).toBe(phase);

			act(() => ref.current?.reanimate());
			expect(result.current).toBe(phase);
			expect(jest.getTimerCount()).toBe(1);

			// The ignored call did not restart the timeline or extend it.
			advance(MULTI_TOTAL - elapsed);
			expect(result.current).toBeUndefined();
		});

		it('plays the whole timeline again after it completes', () => {
			const { result, ref } = setup(MULTI);

			act(() => ref.current?.reanimate());
			advance(MULTI_TOTAL);
			expect(result.current).toBeUndefined();

			act(() => ref.current?.reanimate());
			expect(result.current).toBe('shade');
		});

		it('calls the trigger reset once, only after the last step', () => {
			const reset = jest.fn();
			const { result } = setup(MULTI, { isActive: true, reset });
			expect(result.current).toBe('shade');

			advance(700);
			expect(reset).not.toHaveBeenCalled();
			advance(100);
			expect(reset).not.toHaveBeenCalled();
			advance(599);
			expect(reset).not.toHaveBeenCalled();

			advance(1);
			expect(result.current).toBeUndefined();
			expect(reset).toHaveBeenCalledTimes(1);
		});

		it('cancels the rest of the timeline when the trigger goes inactive mid-timeline', () => {
			const reset = jest.fn();
			const { result, rerender } = setup(MULTI, { isActive: true, reset });

			advance(750);
			expect(result.current).toBe('hold');

			rerender({ isActive: false, reset });
			expect(result.current).toBeUndefined();
			expect(jest.getTimerCount()).toBe(0);

			advance(MULTI_TOTAL);
			expect(result.current).toBeUndefined();
			expect(reset).not.toHaveBeenCalled();
		});

		it('keeps the pending reset when the trigger activates during a ref-driven motion', () => {
			const reset = jest.fn();
			const { ref, rerender } = setup(MULTI, { isActive: false, reset });

			act(() => ref.current?.reanimate());
			advance(300);
			rerender({ isActive: true, reset });
			expect(jest.getTimerCount()).toBe(1);

			advance(MULTI_TOTAL - 300 - 1);
			expect(reset).not.toHaveBeenCalled();
			advance(1);
			expect(reset).toHaveBeenCalledTimes(1);
		});

		it('remembers the interrupted phase as lastMotionPhase until the next motion starts', () => {
			const reset = jest.fn();
			const { result, lastMotionPhase, rerender, ref } = setup(MULTI, { isActive: true, reset });
			expect(lastMotionPhase.current).toBe('shade');

			advance(750);
			rerender({ isActive: false, reset });
			expect(result.current).toBeUndefined();
			expect(lastMotionPhase.current).toBe('hold');

			act(() => ref.current?.reanimate());
			expect(lastMotionPhase.current).toBe('shade');
		});

		it('reports the final phase as lastMotionPhase after a completed motion', () => {
			const { result, lastMotionPhase, ref } = setup(MULTI);
			expect(lastMotionPhase.current).toBeUndefined();

			act(() => ref.current?.reanimate());
			advance(MULTI_TOTAL);
			expect(result.current).toBeUndefined();
			expect(lastMotionPhase.current).toBe('redraw');
		});

		it('clears the timer on unmount mid-timeline', () => {
			const { ref, unmount } = setup(MULTI);

			act(() => ref.current?.reanimate());
			advance(750);
			expect(jest.getTimerCount()).toBe(1);

			unmount();
			expect(jest.getTimerCount()).toBe(0);
		});
	});

	describe('interruptible: false', () => {
		const options = { interruptible: false };

		it('plays the whole timeline after the trigger goes inactive, then calls reset once', () => {
			const reset = jest.fn();
			const { result, rerender } = setup(MULTI, { isActive: true, reset }, options);

			advance(750);
			expect(result.current).toBe('hold');

			rerender({ isActive: false, reset });
			expect(result.current).toBe('hold');
			expect(jest.getTimerCount()).toBe(1);

			advance(50);
			expect(result.current).toBe('redraw');
			expect(reset).not.toHaveBeenCalled();

			advance(MULTI_TOTAL - 800);
			expect(result.current).toBeUndefined();
			expect(reset).toHaveBeenCalledTimes(1);
		});

		it('does not restart when the trigger activates again during the motion', () => {
			const reset = jest.fn();
			const { result, rerender } = setup(MULTI, { isActive: true, reset }, options);

			advance(300);
			rerender({ isActive: false, reset });
			rerender({ isActive: true, reset });
			expect(result.current).toBe('shade');
			expect(jest.getTimerCount()).toBe(1);

			advance(MULTI_TOTAL - 300);
			expect(result.current).toBeUndefined();
			expect(reset).toHaveBeenCalledTimes(1);
		});

		it('still clears the timer on unmount', () => {
			const { unmount } = setup(MULTI, { isActive: true, reset: jest.fn() }, options);

			advance(300);
			unmount();
			expect(jest.getTimerCount()).toBe(0);
		});
	});

	describe('when the user prefers reduced motion', () => {
		const originalMatchMedia = window.matchMedia;

		beforeEach(() => {
			window.matchMedia = jest.fn().mockImplementation((query: string) => ({
				matches: query === '(prefers-reduced-motion: reduce)',
			}));
		});

		afterEach(() => {
			window.matchMedia = originalMatchMedia;
		});

		it('never enters a phase when reanimate() is called', () => {
			const { result, ref } = setup(MULTI);

			act(() => ref.current?.reanimate());

			expect(result.current).toBeUndefined();
			expect(jest.getTimerCount()).toBe(0);
		});

		it('resets the trigger straight away without playing', () => {
			const reset = jest.fn();
			const { result } = setup(MULTI, { isActive: true, reset });

			expect(result.current).toBeUndefined();
			expect(jest.getTimerCount()).toBe(0);
			expect(reset).toHaveBeenCalledTimes(1);
		});
	});

	describe('tracks', () => {
		const TRACKS = {
			ring: [
				{ phase: 'out', durationMs: 300 },
				{ phase: 'reset', durationMs: 100 },
			],
			star: [{ phase: 'small', durationMs: 200 }],
		} as const;

		const setupTracks = (initial?: MotionValue) => {
			const ref = createRef<AnimatedIconRef>();
			const result: { current: { ring?: string; star?: string } } = { current: {} };
			const Harness = () => {
				[result.current] = useAnimatedIconPlayback(ref, TRACKS);
				return null;
			};
			const view = render(
				<AnimatedIconContext.Provider value={toContextValue(initial)}>
					<Harness />
				</AnimatedIconContext.Provider>,
			);
			return { ref, result, unmount: view.unmount };
		};

		it('starts every track together from one ref and runs each independently', () => {
			const { result, ref } = setupTracks();
			expect(result.current).toEqual({ ring: undefined, star: undefined });

			act(() => ref.current?.reanimate());
			expect(result.current).toEqual({ ring: 'out', star: 'small' });

			advance(200);
			expect(result.current).toEqual({ ring: 'out', star: undefined });

			advance(100);
			expect(result.current).toEqual({ ring: 'reset', star: undefined });

			advance(100);
			expect(result.current).toEqual({ ring: undefined, star: undefined });
			expect(jest.getTimerCount()).toBe(0);
		});

		it('ignores reanimate() while any track is still playing', () => {
			const { result, ref } = setupTracks();

			act(() => ref.current?.reanimate());
			advance(250);
			act(() => ref.current?.reanimate());
			expect(jest.getTimerCount()).toBe(1);

			advance(150);
			expect(result.current).toEqual({ ring: undefined, star: undefined });
		});

		it('tells the trigger it is done once, when the slowest track ends', () => {
			const reset = jest.fn();
			setupTracks({ isActive: true, reset });

			advance(399);
			expect(reset).not.toHaveBeenCalled();

			advance(1);
			expect(reset).toHaveBeenCalledTimes(1);
		});

		it('cancels every track when the trigger goes inactive', () => {
			const reset = jest.fn();
			const ref = createRef<AnimatedIconRef>();
			const result: { current: { ring?: string; star?: string } } = { current: {} };
			const Harness = () => {
				[result.current] = useAnimatedIconPlayback(ref, TRACKS);
				return null;
			};
			const tree = (value: MotionValue) => (
				<AnimatedIconContext.Provider value={toContextValue(value)}>
					<Harness />
				</AnimatedIconContext.Provider>
			);
			const view = render(tree({ isActive: true, reset }));
			advance(50);
			expect(result.current).toEqual({ ring: 'out', star: 'small' });

			view.rerender(tree({ isActive: false, reset }));
			expect(result.current).toEqual({ ring: undefined, star: undefined });
			expect(jest.getTimerCount()).toBe(0);
		});

		it('applies steps that change at the same instant on different tracks in one render', () => {
			const SYNCED = {
				a: [
					{ phase: 'a1', durationMs: 100 },
					{ phase: 'a2', durationMs: 100 },
				],
				b: [
					{ phase: 'b1', durationMs: 100 },
					{ phase: 'b2', durationMs: 100 },
				],
			} as const;
			const ref = createRef<AnimatedIconRef>();
			const seen: Array<{ a?: string; b?: string }> = [];
			const Harness = () => {
				const [phases] = useAnimatedIconPlayback(ref, SYNCED);
				seen.push({ a: phases.a, b: phases.b });
				return null;
			};
			render(<Harness />);

			act(() => ref.current?.reanimate());
			advance(100);

			// Never a render where one track has moved on and the other has not.
			expect(seen.every(({ a, b }) => (a === undefined) === (b === undefined))).toBe(true);
			expect(seen.some(({ a, b }) => a === 'a1' && b === 'b2')).toBe(false);
			expect(seen.some(({ a, b }) => a === 'a2' && b === 'b1')).toBe(false);
			expect(seen[seen.length - 1]).toEqual({ a: 'a2', b: 'b2' });
		});

		it('clears every timer on unmount', () => {
			const { ref, unmount } = setupTracks();
			act(() => ref.current?.reanimate());
			expect(jest.getTimerCount()).toBe(1);

			unmount();
			expect(jest.getTimerCount()).toBe(0);
		});
	});

	describe('exit', () => {
		const MOTION = {
			a: [
				{ phase: 'a0', durationMs: 100 },
				{ phase: 'a100', durationMs: 200 },
			],
			b: [
				{ phase: 'b0', durationMs: 150 },
				{ phase: 'b150', durationMs: 150 },
			],
		} as const;
		const EXIT = {
			a: [
				{ phase: 'exit-out', durationMs: 50 },
				{ phase: 'exit-in', durationMs: 50 },
			],
			b: [
				{ phase: 'exit-out', durationMs: 50 },
				{ phase: 'exit-in', durationMs: 50 },
			],
		} as const;

		type Seen = { phases: { a?: string; b?: string }; last: { a?: string; b?: string } };

		const setupExit = (initial?: MotionValue) => {
			const ref = createRef<AnimatedIconRef>();
			const seen: Seen = { phases: {}, last: {} };
			const Harness = () => {
				const [phases, last] = useAnimatedIconPlayback(ref, MOTION, { exit: EXIT });
				seen.phases = phases;
				seen.last = last;
				return null;
			};
			const tree = (value: MotionValue) => (
				<AnimatedIconContext.Provider value={toContextValue(value)}>
					<Harness />
				</AnimatedIconContext.Provider>
			);
			const view = render(tree(initial));
			return {
				ref,
				seen,
				rerender: (value: MotionValue) => view.rerender(tree(value)),
				unmount: view.unmount,
			};
		};

		it('plays the exit instead of snapping to rest when the trigger goes inactive mid-motion', () => {
			const reset = jest.fn();
			const { seen, rerender } = setupExit({ isActive: true, reset });
			advance(50);
			expect(seen.phases).toEqual({ a: 'a0', b: 'b0' });

			rerender({ isActive: false, reset });
			expect(seen.phases).toEqual({ a: 'exit-out', b: 'exit-out' });
			// The motion phase each track was in is still available while the exit plays.
			expect(seen.last).toEqual({ a: 'a0', b: 'b0' });

			advance(50);
			expect(seen.phases).toEqual({ a: 'exit-in', b: 'exit-in' });
			expect(seen.last).toEqual({ a: 'a0', b: 'b0' });

			advance(50);
			expect(seen.phases).toEqual({});
			expect(seen.last).toEqual({ a: 'a0', b: 'b0' });
			expect(jest.getTimerCount()).toBe(0);
			expect(reset).not.toHaveBeenCalled();
		});

		it('lets a track that is already on its last step skip the exit', () => {
			const reset = jest.fn();
			const { seen, rerender } = setupExit({ isActive: true, reset });
			// Both tracks are on their last step: a100 and b150.
			advance(150);
			expect(seen.phases).toEqual({ a: 'a100', b: 'b150' });

			rerender({ isActive: false, reset });
			// Nothing left to undo on either track: straight to idle, no exit.
			expect(seen.phases).toEqual({});
			expect(jest.getTimerCount()).toBe(0);
		});

		it('skips the exit only for the tracks that are on their last step', () => {
			const MIXED = {
				a: [
					{ phase: 'a0', durationMs: 100 },
					{ phase: 'a100', durationMs: 200 },
				],
				b: [
					{ phase: 'b0', durationMs: 100 },
					{ phase: 'b100', durationMs: 100 },
					{ phase: 'b200', durationMs: 100 },
				],
			} as const;
			const MIXED_EXIT = {
				a: [{ phase: 'exit', durationMs: 50 }],
				b: [{ phase: 'exit', durationMs: 50 }],
			} as const;
			const reset = jest.fn();
			const seen: { phases: { a?: string; b?: string } } = { phases: {} };
			const Harness = () => {
				[seen.phases] = useAnimatedIconPlayback(createRef<AnimatedIconRef>(), MIXED, {
					exit: MIXED_EXIT,
				});
				return null;
			};
			const tree = (value: MotionValue) => (
				<AnimatedIconContext.Provider value={toContextValue(value)}>
					<Harness />
				</AnimatedIconContext.Provider>
			);
			const view = render(tree({ isActive: true, reset }));
			advance(150);
			expect(seen.phases).toEqual({ a: 'a100', b: 'b100' });

			view.rerender(tree({ isActive: false, reset }));
			expect(seen.phases).toEqual({ b: 'exit' });
		});

		it('does not play the exit once the motion has completed', () => {
			const reset = jest.fn();
			const { seen, rerender } = setupExit({ isActive: true, reset });
			advance(300);
			expect(seen.phases).toEqual({});
			expect(reset).toHaveBeenCalledTimes(1);

			rerender({ isActive: false, reset });
			expect(seen.phases).toEqual({});
			expect(jest.getTimerCount()).toBe(0);
		});

		it('tells a trigger that arrives during the exit it is done once the exit ends', () => {
			const reset = jest.fn();
			const { seen, rerender } = setupExit({ isActive: true, reset });
			advance(50);
			rerender({ isActive: false, reset });
			expect(seen.phases).toEqual({ a: 'exit-out', b: 'exit-out' });

			// The pointer comes back while the exit is playing: the exit is not restarted or cut short.
			rerender({ isActive: true, reset });
			advance(50);
			expect(seen.phases).toEqual({ a: 'exit-in', b: 'exit-in' });
			expect(reset).not.toHaveBeenCalled();

			advance(50);
			expect(seen.phases).toEqual({});
			expect(reset).toHaveBeenCalledTimes(1);
		});

		it('clears the exit timer on unmount', () => {
			const reset = jest.fn();
			const { rerender, unmount } = setupExit({ isActive: true, reset });
			advance(50);
			rerender({ isActive: false, reset });
			expect(jest.getTimerCount()).toBe(1);

			unmount();
			expect(jest.getTimerCount()).toBe(0);
		});
	});

	describe('interruptible: { untilMs }', () => {
		const setupUntil = (initial: MotionValue) => {
			const ref = createRef<AnimatedIconRef>();
			const seen: { phase?: string } = {};
			const Harness = () => {
				[seen.phase] = useAnimatedIconPlayback(ref, MULTI, { interruptible: { untilMs: 700 } });
				return null;
			};
			const tree = (value: MotionValue) => (
				<AnimatedIconContext.Provider value={toContextValue(value)}>
					<Harness />
				</AnimatedIconContext.Provider>
			);
			const view = render(tree(initial));
			return {
				seen,
				rerender: (value: MotionValue) => view.rerender(tree(value)),
				unmount: view.unmount,
			};
		};

		it('cancels as usual while the motion is before the limit', () => {
			const reset = jest.fn();
			const { seen, rerender } = setupUntil({ isActive: true, reset });
			advance(400);
			expect(seen.phase).toBe('shade');

			rerender({ isActive: false, reset });
			expect(seen.phase).toBeUndefined();
			expect(jest.getTimerCount()).toBe(0);
		});

		it('lets the motion play out once it is past the limit', () => {
			const reset = jest.fn();
			const { seen, rerender } = setupUntil({ isActive: true, reset });
			advance(750);
			expect(seen.phase).toBe('hold');

			rerender({ isActive: false, reset });
			expect(seen.phase).toBe('hold');

			advance(MULTI_TOTAL - 750);
			expect(seen.phase).toBeUndefined();
		});

		it('does not restart when it is triggered again while the rest plays out, and tells the new trigger at the end', () => {
			const reset = jest.fn();
			const { seen, rerender } = setupUntil({ isActive: true, reset });
			advance(750);
			rerender({ isActive: false, reset });

			rerender({ isActive: true, reset });
			expect(seen.phase).toBe('hold');
			expect(jest.getTimerCount()).toBe(1);

			advance(MULTI_TOTAL - 750);
			expect(seen.phase).toBeUndefined();
			expect(reset).toHaveBeenCalledTimes(1);
		});

		it('clears the timer on unmount', () => {
			const reset = jest.fn();
			const { unmount, rerender } = setupUntil({ isActive: true, reset });
			advance(750);
			rerender({ isActive: false, reset });

			unmount();
			expect(jest.getTimerCount()).toBe(0);
		});
	});
});
