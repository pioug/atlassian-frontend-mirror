import React, { useLayoutEffect, useRef, useState } from 'react';

import { bind } from 'bind-event-listener';

import { fg } from '@atlaskit/platform-feature-flags/fg';

import type { ColorPaletteArrowKeyNavigationProps } from '../types';
/**
 * This component is a wrapper for color picker which listens to keydown events of children
 * and handles arrow key navigation
 */
export const ColorPaletteArrowKeyNavigationProvider = ({
	children,
	selectedRowIndex,
	selectedColumnIndex,
	isOpenedByKeyboard,
	isPopupPositioned,
	handleClose,
	closeOnTab,
	editorRef,
	ignoreEscapeKey,
	listenOnPalette,
	popupsMountPoint,
}: React.PropsWithChildren<
	Omit<ColorPaletteArrowKeyNavigationProps, 'type'>
>): React.JSX.Element => {
	const wrapperRef = useRef<HTMLDivElement>(null);
	const currentSelectedColumnIndex = useRef(selectedColumnIndex === -1 ? 0 : selectedColumnIndex);
	const currentSelectedRowIndex = useRef(selectedRowIndex === -1 ? 0 : selectedRowIndex);
	const element = popupsMountPoint ?? editorRef?.current ?? null;
	const [listenerTargetElement] = useState<HTMLElement | null>(element);

	const usePaletteKeyboardNavigation =
		listenOnPalette && (fg('platform-dst-new-menu') || fg('platform-dst-top-layer'));

	const incrementRowIndex = (rowElements: HTMLElement[], columnElements: HTMLElement[]) => {
		if (currentSelectedRowIndex.current === rowElements.length - 1) {
			currentSelectedRowIndex.current = 0;
		} else {
			currentSelectedRowIndex.current = currentSelectedRowIndex.current + 1;
		}
	};

	const decrementRowIndex = (rowElements: HTMLElement[], columnElements: HTMLElement[]) => {
		if (currentSelectedRowIndex.current === 0) {
			currentSelectedRowIndex.current = rowElements.length - 1;
		} else {
			currentSelectedRowIndex.current = currentSelectedRowIndex.current - 1;
		}
	};

	useLayoutEffect(() => {
		const incrementColumnIndex = (rowElements: HTMLElement[], columnElements: HTMLElement[]) => {
			if (currentSelectedColumnIndex.current === columnElements.length - 1) {
				incrementRowIndex(rowElements, columnElements);
				currentSelectedColumnIndex.current = 0;
			} else {
				currentSelectedColumnIndex.current = currentSelectedColumnIndex.current + 1;
			}
		};

		const decrementColumnIndex = (rowElements: HTMLElement[], columnElements: HTMLElement[]) => {
			if (currentSelectedColumnIndex.current === 0) {
				decrementRowIndex(rowElements, columnElements);
				currentSelectedColumnIndex.current = columnElements.length - 1;
			} else {
				currentSelectedColumnIndex.current = currentSelectedColumnIndex.current - 1;
			}
		};

		const focusColorSwatch = () => {
			const colorSwatchesRowElements = getColorSwatchesRows(wrapperRef?.current);
			const currentSelectedColorSwatchRowElement =
				colorSwatchesRowElements[currentSelectedRowIndex.current];
			// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
			const focusableElements = getFocusableElements(currentSelectedColorSwatchRowElement);
			if (!focusableElements || focusableElements?.length === 0) {
				return;
			}
			focusableElements[currentSelectedColumnIndex.current]?.focus();
		};

		/**
		 * To handle the key events on the list
		 * @param event
		 */
		const handleKeyDown = (event: KeyboardEvent): void => {
			if (event.key === 'Tab' && closeOnTab) {
				// Ignored via go/ees005
				// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
				handleClose!(event);
				return;
			}

			const colorSwatchesRowElements = getColorSwatchesRows(wrapperRef?.current);
			const currentSelectedColorSwatchRowElement =
				colorSwatchesRowElements[currentSelectedRowIndex.current];
			// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
			const focusableElements = getFocusableElements(currentSelectedColorSwatchRowElement);

			switch (event.key) {
				case 'ArrowDown':
					incrementRowIndex(colorSwatchesRowElements, focusableElements);
					focusColorSwatch();
					event.preventDefault();
					break;

				case 'ArrowUp':
					decrementRowIndex(colorSwatchesRowElements, focusableElements);
					focusColorSwatch();
					event.preventDefault();
					break;

				case 'ArrowLeft':
					if (usePaletteKeyboardNavigation) {
						// The dropdown uses ArrowLeft to close its submenu.
						event.stopPropagation();
					}
					decrementColumnIndex(colorSwatchesRowElements, focusableElements);
					focusColorSwatch();
					event.preventDefault();
					break;

				case 'ArrowRight':
					incrementColumnIndex(colorSwatchesRowElements, focusableElements);
					focusColorSwatch();
					event.preventDefault();
					break;

				case 'Escape':
					if (!ignoreEscapeKey) {
						// Ignored via go/ees005
						// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
						handleClose!(event);
					}
					break;

				default:
					return;
			}
		};

		if (!usePaletteKeyboardNavigation) {
			// Ignored via go/ees005
			// eslint-disable-next-line @repo/internal/dom-events/no-unsafe-event-listeners
			listenerTargetElement?.addEventListener('keydown', handleKeyDown);
			if (isOpenedByKeyboard && isPopupPositioned) {
				// Wait until the palette is visible before moving focus.
				setTimeout(focusColorSwatch);
			}
			return () => {
				// Ignored via go/ees005
				// eslint-disable-next-line @repo/internal/dom-events/no-unsafe-event-listeners
				listenerTargetElement?.removeEventListener('keydown', handleKeyDown);
			};
		}

		const keyboardTarget = wrapperRef.current;
		const unbindKeyDown = keyboardTarget
			? bind(keyboardTarget, { type: 'keydown', listener: handleKeyDown })
			: undefined;
		let focusTimeout: ReturnType<typeof setTimeout> | undefined;
		let focusFrame: number | undefined;
		if (isOpenedByKeyboard && isPopupPositioned) {
			if (!fg('platform-dst-top-layer')) {
				// Let Popper activate its focus trap and apply its initial focus first.
				focusFrame = requestAnimationFrame(() => {
					focusFrame = requestAnimationFrame(focusColorSwatch);
				});
			} else {
				focusTimeout = setTimeout(focusColorSwatch);
			}
		}
		return () => {
			unbindKeyDown?.();
			if (focusFrame !== undefined) {
				cancelAnimationFrame(focusFrame);
			}
			clearTimeout(focusTimeout);
		};
	}, [
		currentSelectedColumnIndex,
		isOpenedByKeyboard,
		isPopupPositioned,
		wrapperRef,
		handleClose,
		closeOnTab,
		ignoreEscapeKey,
		listenerTargetElement,
		usePaletteKeyboardNavigation,
	]);

	return (
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- Ignored via go/DSP-18766
		<div className="custom-key-handler-wrapper" ref={wrapperRef}>
			{children}
		</div>
	);
};

function getColorSwatchesRows(rootNode: HTMLElement | null): Array<HTMLElement> {
	if (!rootNode) {
		return [];
	}

	const paletteRows = rootNode.querySelectorAll<HTMLElement>('[data-color-palette-row]');
	if (paletteRows.length) {
		return Array.from(paletteRows);
	}

	const colorSwatchesRowElements =
		(rootNode.querySelectorAll('div[role=radiogroup]') as NodeListOf<HTMLElement>) || [];

	return Array.from(colorSwatchesRowElements);
}

function getFocusableElements(rootNode: HTMLElement | null): Array<HTMLElement> {
	if (!rootNode) {
		return [];
	}
	const focusableModalElements = rootNode.querySelectorAll<HTMLElement>(
		'button:is([role=radio], [role=menuitemradio]):not([disabled])',
	);

	return Array.from(focusableModalElements);
}
