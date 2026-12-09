import type React from 'react';
// eslint-disable-next-line no-duplicate-imports
import { useEffect, useRef } from 'react';

import { bind, bindAll } from 'bind-event-listener';

import noop from '@atlaskit/ds-lib/noop';
import { useLayoutEffect } from '@atlaskit/ds-lib/use-layout-effect';
import { useLayering } from '@atlaskit/layering/use-layering';

import { type CloseManagerHook } from './types';

export const useCloseManager = ({
	deactivateFocusTrap,
	isOpen,
	onClose,
	popupRef,
	triggerRef,
	shouldUseCaptureOnOutsideClick: capture,
	shouldIgnoreCloseEvent,
	shouldCloseOnTab,
}: CloseManagerHook): void => {
	const { isLayerDisabled, currentLevel } = useLayering();
	const mouseDownTarget = useRef<EventTarget | null>(null);

	const handlers = useRef<{
		onClick: (event: MouseEvent) => void;
		onKeyDown: (event: KeyboardEvent) => void;
		onBlur: (event: FocusEvent) => void;
	} | null>(null);

	useLayoutEffect(() => {
		if (!isOpen || !popupRef) {
			handlers.current = null;
			return;
		}

		const closePopup = (event: Event | React.MouseEvent | React.KeyboardEvent) => {
			if (shouldIgnoreCloseEvent?.(event)) {
				return;
			}

			if (onClose) {
				const isEscape = 'key' in event && (event.key === 'Escape' || event.key === 'Esc');
				if (isEscape) {
					// Let onClose restore focus outside the popup.
					deactivateFocusTrap();
				}
				let currentLevel: string | null = null;
				if (event.target instanceof HTMLElement) {
					currentLevel =
						event.target.closest(`[data-ds--level]`)?.getAttribute('data-ds--level') ?? null;
				}
				currentLevel ? onClose(event, Number(currentLevel)) : onClose(event);
				if (isEscape) {
					// Claim the Escape this popup handled, even when a controlled popup declines to
					// close, before deferred global shortcuts run. Claim after onClose so consumers can
					// still tell a nested component consumed the event.
					event.preventDefault();
				}
			}
		};

		// This check is required for cases where components like
		// Select or DDM are placed inside a Popup. A click
		// on a MenuItem or Option would close the Popup, without registering
		// a click on DDM/Select.
		// Users would have to call `onClose` manually to close the Popup in these cases.
		// You can see the bug in action here:
		// https://codesandbox.io/s/atlaskitpopup-default-forked-2eb87?file=/example.tsx:0-1788
		const onClick = (event: MouseEvent | React.MouseEvent) => {
			const { target } = event;
			const doesDomNodeExist = document.body.contains(target as Node);

			if (!doesDomNodeExist) {
				return;
			}

			if (target instanceof HTMLElement) {
				const layeredElement = target.closest?.(`[data-ds--level]`);
				if (layeredElement) {
					const closeType = layeredElement.getAttribute('data-ds--close--type');
					if (closeType === 'single' && isLayerDisabled()) {
						// if the close type is single, we won't close other disabled layers when clicking outside
						return;
					}
					const levelOfClickedLayer = layeredElement.getAttribute('data-ds--level');
					if (levelOfClickedLayer && Number(levelOfClickedLayer) > currentLevel) {
						// Don't close this popup when the click landed inside a higher-level layer
						// (e.g. a Drawer or Modal that portals to <body>). Such nodes are not DOM
						// descendants of popupRef, so the contains() checks below would wrongly
						// classify them as "outside" clicks and close the popup prematurely.
						return;
					}
				}
			}

			const isClickOnPopup = popupRef && popupRef.contains(target as Node);
			const isClickOnTrigger = triggerRef && triggerRef.contains(target as Node);
			const didClickStartInsidePopup =
				popupRef &&
				mouseDownTarget.current instanceof Node &&
				popupRef.contains(mouseDownTarget.current);

			if (!isClickOnPopup && !isClickOnTrigger && !didClickStartInsidePopup) {
				closePopup(event);
			}
		};

		const onKeyDown = (event: KeyboardEvent | React.KeyboardEvent) => {
			const key = event.key;

			if (key === 'Escape' || key === 'Esc') {
				const eventTarget = event.target instanceof HTMLElement ? event.target : null;
				const layeredAncestor = eventTarget?.closest?.('[data-ds--level]');
				const levelStr = layeredAncestor?.getAttribute('data-ds--level');
				if (levelStr && Number(levelStr) > currentLevel) {
					return;
				}
			}

			if (isLayerDisabled()) {
				return;
			}
			if (key === 'Escape' || key === 'Esc' || (shouldCloseOnTab && key === 'Tab')) {
				closePopup(event);
			}
		};

		const onBlur = (event: FocusEvent) => {
			if (!isLayerDisabled() && document.activeElement instanceof HTMLIFrameElement) {
				closePopup(event);
			}
		};

		handlers.current = { onClick, onKeyDown, onBlur };
	}, [
		deactivateFocusTrap,
		isOpen,
		onClose,
		popupRef,
		triggerRef,
		shouldIgnoreCloseEvent,
		isLayerDisabled,
		shouldCloseOnTab,
		currentLevel,
	]);

	useEffect(() => {
		if (!isOpen || !popupRef) {
			return noop;
		}

		const onMouseDown = (event: MouseEvent) => {
			/**
			 * Tracking the target of the mouse down event.
			 * This is used to prevent the popup from closing when the user mouses down inside the popup, but then
			 * moves the mouse outside the popup before releasing the mouse button.
			 *
			 * This is a common user interaction - users may have mistakenly clicked on something, or changed their mind,
			 * so they try to cancel their click by moving their mouse away from what they had moused down on.
			 *
			 * Blanket uses the same technique.
			 */
			mouseDownTarget.current = event.target;
		};

		// Defer the initial registration past the event that opened the popup.
		// Keep the listeners attached when a render only changes their handlers.
		let unbind = noop;
		const pendingBind = setTimeout(() => {
			unbind = bindAll(window, [
				{
					type: 'click',
					listener: (event) => handlers.current?.onClick(event),
					options: { capture },
				},
				{
					type: 'keydown',
					listener: (event) => handlers.current?.onKeyDown(event),
				},
				{
					type: 'mousedown',
					listener: onMouseDown,
				},
			]);
		}, 0);

		// Bind blur to dismiss the popup when focus moves to an outside iframe.
		const unbindBlur = bind(window, {
			type: 'blur',
			listener: (event) => handlers.current?.onBlur(event),
		});

		return () => {
			clearTimeout(pendingBind);
			unbind();
			unbindBlur();
		};
	}, [isOpen, popupRef, capture]);
};
