import React, { useCallback } from 'react';

import type { OnOpenChangeArgs } from '@atlaskit/dropdown-menu/types';
import type { ToolbarUIContextType } from '@atlaskit/editor-toolbar/ui-context';
import { ToolbarUIProvider } from '@atlaskit/editor-toolbar/ui-context';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import type { ExtractInjectionAPI, NextEditorPlugin } from '../types';

type Props = Pick<
	ToolbarUIContextType,
	| 'popupsMountPoint'
	| 'popupsBoundariesElement'
	| 'popupsScrollableElement'
	| 'fireAnalyticsEvent'
	| 'keyboardNavigation'
> & {
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	api: ExtractInjectionAPI<NextEditorPlugin<any, any>> | undefined;
	children: React.ReactNode;
	disabledWithoutInteractionLogic?: boolean;
	isDisabled?: boolean;
};
export const EditorToolbarUIProvider = ({
	children,
	api,
	isDisabled,
	disabledWithoutInteractionLogic,
	popupsMountPoint,
	popupsBoundariesElement,
	popupsScrollableElement,
	fireAnalyticsEvent,
	keyboardNavigation,
}: Props): React.JSX.Element => {
	const onDropdownOpenChanged = useCallback(
		({ isOpen, event }: OnOpenChangeArgs) => {
			if (!isOpen && fg('platform-dst-top-layer')) {
				// Escape, Tab and an outside press have no target, and the editor does not take focus.
				// The browser moves focus on Escape and Tab. On an outside press, focus goes where the
				// user pressed, for example the editor. After a toolbar action (an item pick, a trigger
				// click, a close from code), the editor takes focus back.
				//
				// Known difference, left on purpose (4 Dec 2026): when the picked item opens the
				// non-streaming AI modal, the table floating toolbar stays on screen beside the
				// modal. With the gate off it hides, but only through the order of the legacy
				// focus calls. The streaming AI path is the same on both gates.
				if (event === null || event.target instanceof Element) {
					// After the design system's focus return as the menu hides.
					setTimeout(
						() =>
							requestAnimationFrame(() => {
								api?.core.actions.focus({ scrollIntoView: false });
							}),
						1,
					);
				}
				return;
			}

			if (!isOpen) {
				// Only refocus the editor when the dropdown closes via mouse or programmatic close.
				// When closed via keyboard Escape, keep focus on the trigger for better keyboard UX.
				const isKeyboardEscape = event instanceof KeyboardEvent && event.key === 'Escape';
				const shouldFocusEditor = !isKeyboardEscape;

				if (
					event instanceof MouseEvent &&
					event.target instanceof Element &&
					!event.target.closest('[role="menu"]')
				) {
					return;
				}

				if (shouldFocusEditor) {
					// On Dropdown closed, focus is returned to trigger button by default in requestAnimationFrame
					// Hence, `.focus()` should also be called in requestAnimationFrame
					setTimeout(
						() =>
							requestAnimationFrame(() => {
								api?.core.actions.focus({ scrollIntoView: false });
							}),
						1,
					);
				}
			}
		},
		[api],
	);

	return (
		<ToolbarUIProvider
			onDropdownOpenChanged={onDropdownOpenChanged}
			preventDefaultOnMouseDown
			isDisabled={isDisabled}
			disabledWithoutInteractionLogic={disabledWithoutInteractionLogic}
			popupsMountPoint={popupsMountPoint}
			popupsBoundariesElement={popupsBoundariesElement}
			popupsScrollableElement={popupsScrollableElement}
			fireAnalyticsEvent={fireAnalyticsEvent}
			keyboardNavigation={keyboardNavigation}
		>
			{children}
		</ToolbarUIProvider>
	);
};
