import { useCallback, useEffect, useRef } from 'react';

// eslint-disable-next-line @atlaskit/design-system/no-third-party-focus-traps -- existing usage from before this rule was added
import createFocusTrap, { type FocusTrap } from 'focus-trap';

import noop from '@atlaskit/ds-lib/noop';
import { useLayoutEffect } from '@atlaskit/ds-lib/use-layout-effect';
import { useExitingPersistence } from '@atlaskit/motion/exiting-persistence/use-exiting-persistence';

import { type FocusManagerHook } from './types';
import { useAnimationFrame } from './utils/use-animation-frame';

export const useFocusManager = ({
	initialFocusRef,
	popupRef,
	triggerRef,
	shouldCloseOnTab,
	shouldReturnFocus,
}: FocusManagerHook): (() => void) => {
	const { isExiting } = useExitingPersistence();
	const isExitingRef = useRef(isExiting);
	const focusTrapRef = useRef<FocusTrap | null>(null);
	// True while the trap resumes after a controlled popup declines Escape.
	const isResumingRef = useRef(false);
	const { requestFrame, cancelAllFrames } = useAnimationFrame();

	useLayoutEffect(() => {
		isExitingRef.current = isExiting;
	}, [isExiting]);

	useEffect(() => {
		if (!popupRef || shouldCloseOnTab) {
			return noop;
		}

		isResumingRef.current = false;
		const trapConfig = {
			clickOutsideDeactivates: true,
			escapeDeactivates: false,
			// When resuming, keep focus on the element inside the popup that already has it, so the
			// trap does not move it to the initial focus target.
			initialFocus: (): HTMLElement => {
				const activeElement = document.activeElement;
				if (
					isResumingRef.current &&
					activeElement instanceof HTMLElement &&
					popupRef.contains(activeElement)
				) {
					return activeElement;
				}
				return initialFocusRef || popupRef;
			},
			fallbackFocus: popupRef,
			returnFocusOnDeactivate: shouldReturnFocus,
		};

		const focusTrap = createFocusTrap(popupRef, trapConfig);
		focusTrapRef.current = focusTrap;

		// Wait for the popup to reposition itself before we focus
		requestFrame(() => {
			focusTrap.activate();
		});

		return () => {
			cancelAllFrames();
			focusTrapRef.current = null;
			focusTrap.deactivate();
			if (shouldReturnFocus) {
				requestFrame(() => {
					if (
						triggerRef?.isConnected &&
						(document.activeElement === document.body ||
							document.activeElement === document.documentElement ||
							!document.activeElement)
					) {
						triggerRef.focus();
					}
				});
			}
		};
	}, [
		popupRef,
		triggerRef,
		initialFocusRef,
		shouldCloseOnTab,
		requestFrame,
		cancelAllFrames,
		shouldReturnFocus,
	]);

	return useCallback(() => {
		const focusTrap = focusTrapRef.current;
		if (!focusTrap) {
			return;
		}

		// Pause rather than deactivate, so the trap neither blocks onClose from moving focus nor
		// returns focus to the trigger before the consumer decides whether to close.
		focusTrap.pause();
		// The consumer can decline to close. Exiting content stays mounted during motion.
		requestFrame(() => {
			if (isExitingRef.current || focusTrapRef.current !== focusTrap) {
				return;
			}
			isResumingRef.current = true;
			focusTrap.unpause();
		});
	}, [requestFrame]);
};
