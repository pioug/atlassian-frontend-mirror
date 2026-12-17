import { useEffect, useReducer, useRef } from 'react';

import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

type Measured<T> = { element: Element; sizes: T[] };

const sameSizes = <T extends number | undefined>(a: T[], b: T[]) =>
	a.length === b.length && a.every((value, index) => value === b[index]);

// A listener measures and returns the state update to apply once every listener has measured.
type Listener = () => () => void;

const listeners = new Map<Element, Set<Listener>>();
let sharedObserver: ResizeObserver | undefined;
let committing = false;
const deferred = new Set<Element>();

const getObserver = () => {
	if (!sharedObserver) {
		sharedObserver = new ResizeObserver((entries) => {
			const errors: unknown[] = [];
			const updates: (() => void)[] = [];
			entries.forEach(({ target }) => {
				sharedObserver?.unobserve(target);
				listeners.get(target)?.forEach((listener) => {
					try {
						updates.push(listener());
					} catch (error) {
						errors.push(error);
					}
				});
			});
			committing = true;
			try {
				updates.forEach((update) => update());
			} finally {
				committing = false;
			}
			if (errors.length > 0) {
				throw errors[0];
			}
		});
	}
	return sharedObserver;
};

const subscribe = (element: Element, listener: Listener) => {
	const elementListeners = listeners.get(element) ?? new Set();
	elementListeners.add(listener);
	listeners.set(element, elementListeners);
	return () => {
		elementListeners.delete(listener);
		if (elementListeners.size > 0) {
			return;
		}
		listeners.delete(element);
		sharedObserver?.unobserve(element);
	};
};

/**
 * Re-observing queues a fresh notification after the next layout.
 *
 * The callback is synchronous, but an update applied in it can commit synchronously too: on a
 * legacy root each `rerender()` renders at once and first flushes the previous update's passive
 * effects, so a hook's re-arm effect runs inside the callback (also under `flushSync`). Observing
 * there raises "ResizeObserver loop completed with undelivered notifications", so those requests
 * wait for the next frame. On a concurrent root updates commit after the callback and
 * `committing` is always false here.
 */
const requestMeasure = (element: Element) => {
	if (committing) {
		if (deferred.size === 0) {
			requestAnimationFrame(() => {
				const elements = [...deferred];
				deferred.clear();
				elements.filter((el) => listeners.has(el)).forEach(requestMeasure);
			});
		}
		deferred.add(element);
		return;
	}
	const observer = getObserver();
	observer.unobserve(element);
	observer.observe(element);
};

/**
 * With platform_editor_agentic_inp_batch_1, returns the sizes measured in a ResizeObserver callback
 * after the browser's own layout, instead of forcing a synchronous layout during render. Every
 * render schedules one re-measure, so the value can lag a frame or two. Without an element nothing
 * is measured.
 */
export const useMeasuredAfterLayout = <T extends number | undefined>(
	element: Element | null | undefined,
	measure: () => T[],
): T[] => {
	const enabled =
		isExperimentEnabled('platform_editor_agentic_inp_batch_1') &&
		typeof ResizeObserver !== 'undefined';
	const [, rerender] = useReducer((count: number) => count + 1, 0);
	const measuredRef = useRef<Measured<T>>();
	const measureRef = useRef(measure);

	useEffect(() => {
		if (!enabled || !element) {
			return;
		}
		const unsubscribe = subscribe(element, () => {
			const sizes = measureRef.current();
			return () => {
				const prev = measuredRef.current;
				if (prev?.element === element && sameSizes(prev.sizes, sizes)) {
					return;
				}
				measuredRef.current = { element, sizes };
				rerender();
			};
		});
		return () => {
			unsubscribe();
			// Forget sizes of a hidden element so it is measured synchronously when shown again.
			if (measuredRef.current?.element === element) {
				measuredRef.current = undefined;
			}
		};
	}, [enabled, element]);

	useEffect(() => {
		measureRef.current = measure;
		if (enabled && element) {
			requestMeasure(element);
		}
	});

	if (!element) {
		return [];
	}
	if (!enabled) {
		return measure();
	}
	if (measuredRef.current?.element !== element) {
		measuredRef.current = { element, sizes: measure() };
	}
	return measuredRef.current.sizes;
};
