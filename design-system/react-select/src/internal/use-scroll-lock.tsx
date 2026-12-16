import { useCallback, useEffect, useRef } from 'react';

const STYLE_KEYS = ['boxSizing', 'height', 'overflow', 'paddingRight', 'position'] as const;

const LOCK_STYLES = {
	boxSizing: 'border-box', // account for possible declaration `width: 100%;` on body
	overflow: 'hidden',
	position: 'relative',
	height: '100%',
};

function preventTouchMove(e: TouchEvent) {
	e.preventDefault();
}

function allowTouchMove(e: TouchEvent) {
	e.stopPropagation();
}

function preventInertiaScroll(this: HTMLElement) {
	const top = this.scrollTop;
	const totalScroll = this.scrollHeight;
	const currentScroll = top + this.offsetHeight;

	if (top === 0) {
		this.scrollTop = 1;
	} else if (currentScroll === totalScroll) {
		this.scrollTop = top - 1;
	}
}

// `ontouchstart` check works on most browsers
// `maxTouchPoints` works on IE10/11 and Surface
function isTouchDevice() {
	return 'ontouchstart' in window || navigator.maxTouchPoints;
}

const canUseDOM = !!(
	typeof window !== 'undefined' &&
	window.document &&
	window.document.createElement
);

let activeScrollLocks = 0;

interface Options {
	readonly isEnabled: boolean;
	readonly accountForScrollbars?: boolean;
}

const listenerOptions = {
	capture: false,
	passive: false,
};

export default function useScrollLock({ isEnabled, accountForScrollbars = true }: Options) {
	const originalStyles = useRef<{ [key: string]: string }>({});
	const scrollTarget = useRef<HTMLElement | null>(null);

	const addScrollLock = useCallback(
		(touchScrollTarget: HTMLElement | null) => {
			if (!canUseDOM) {
				return;
			}

			const target = document.body;
			const targetStyle = target && target.style;

			if (accountForScrollbars) {
				// store any styles already applied to the body
				STYLE_KEYS.forEach((key) => {
					const val = targetStyle && targetStyle[key];
					originalStyles.current[key] = val;
				});
			}

			// apply the lock styles and padding if this is the first scroll lock
			if (accountForScrollbars && activeScrollLocks < 1) {
				// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
				const currentPadding = parseInt(originalStyles.current.paddingRight, 10) || 0;
				const clientWidth = document.body ? document.body.clientWidth : 0;
				const adjustedPadding = window.innerWidth - clientWidth + currentPadding || 0;

				Object.keys(LOCK_STYLES).forEach((key) => {
					const val = LOCK_STYLES[key as keyof typeof LOCK_STYLES];
					if (targetStyle) {
						targetStyle[key as keyof typeof LOCK_STYLES] = val;
					}
				});

				if (targetStyle) {
					targetStyle.paddingRight = `${adjustedPadding}px`;
				}
			}

			// account for touch devices
			if (target && isTouchDevice()) {
				// Mobile Safari ignores { overflow: hidden } declaration on the body.
				// eslint-disable-next-line @repo/internal/dom-events/no-unsafe-event-listeners
				target.addEventListener('touchmove', preventTouchMove, listenerOptions);

				// Allow scroll on provided target
				if (touchScrollTarget) {
					// eslint-disable-next-line @repo/internal/dom-events/no-unsafe-event-listeners
					touchScrollTarget.addEventListener('touchstart', preventInertiaScroll, listenerOptions);
					// eslint-disable-next-line @repo/internal/dom-events/no-unsafe-event-listeners
					touchScrollTarget.addEventListener('touchmove', allowTouchMove, listenerOptions);
				}
			}

			// increment active scroll locks
			activeScrollLocks += 1;
		},
		[accountForScrollbars],
	);

	const removeScrollLock = useCallback(
		(touchScrollTarget: HTMLElement | null) => {
			if (!canUseDOM) {
				return;
			}

			const target = document.body;
			const targetStyle = target && target.style;

			// safely decrement active scroll locks
			activeScrollLocks = Math.max(activeScrollLocks - 1, 0);

			// reapply original body styles, if any
			if (accountForScrollbars && activeScrollLocks < 1) {
				STYLE_KEYS.forEach((key) => {
					const val = originalStyles.current[key];
					if (targetStyle) {
						// @ts-expect-error - FUN-1770 TS2322: noUncheckedIndexedAccess diagnostics at this line
						targetStyle[key] = val;
					}
				});
			}

			// remove touch listeners
			if (target && isTouchDevice()) {
				// eslint-disable-next-line @repo/internal/dom-events/no-unsafe-event-listeners
				target.removeEventListener('touchmove', preventTouchMove, listenerOptions);

				if (touchScrollTarget) {
					// eslint-disable-next-line @repo/internal/dom-events/no-unsafe-event-listeners
					touchScrollTarget.removeEventListener(
						'touchstart',
						preventInertiaScroll,
						listenerOptions,
					);
					// eslint-disable-next-line @repo/internal/dom-events/no-unsafe-event-listeners
					touchScrollTarget.removeEventListener('touchmove', allowTouchMove, listenerOptions);
				}
			}
		},
		[accountForScrollbars],
	);

	useEffect(() => {
		if (!isEnabled) {
			return;
		}

		const element = scrollTarget.current;
		addScrollLock(element);

		return () => {
			removeScrollLock(element);
		};
	}, [isEnabled, addScrollLock, removeScrollLock]);

	return (element: HTMLElement | null): void => {
		scrollTarget.current = element;
	};
}
