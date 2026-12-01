import type { IntlShape } from 'react-intl';

import { getDocument } from '@atlaskit/browser-apis';
import { messages as fullPageMessages } from '@atlaskit/editor-common/messages/full-page';
import { logException } from '@atlaskit/editor-common/monitoring/error';
import type { ExtractInjectionAPI } from '@atlaskit/editor-common/types/next-editor-plugin';
import { EDIT_AREA_ID } from '@atlaskit/editor-common/ui-toolbar';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';
import { toolbarMenuElements } from '@atlaskit/editor-toolbar/toolbar-menu-elements';
import type { ToolbarKeyboardNavigationProviderConfig } from '@atlaskit/editor-toolbar/types';

import type { ToolbarPlugin } from '../../toolbarPluginType';
import { getFocusableElements, isShortcutToFocusToolbar } from '../utils/toolbar';

type KeyboardNavigationOptions = {
	ariaLabel?: string;
	toolbarSelector?: string;
};

export const getKeyboardNavigationConfig = (
	editorView: EditorView,
	intl: IntlShape,
	api?: ExtractInjectionAPI<ToolbarPlugin>,
	{
		toolbarSelector = "[data-testid='editor-floating-toolbar']",
		ariaLabel = intl.formatMessage(fullPageMessages.toolbarLabel),
	}: KeyboardNavigationOptions = {},
): ToolbarKeyboardNavigationProviderConfig | undefined => {
	if (!(editorView.dom instanceof HTMLElement)) {
		return;
	}

	return {
		childComponentSelector: toolbarSelector,
		dom: editorView.dom,
		isShortcutToFocusToolbar: isShortcutToFocusToolbar,
		handleFocus: (event: KeyboardEvent) => {
			try {
				const toolbar = getDocument()?.querySelector(toolbarSelector);
				if (!(toolbar instanceof HTMLElement)) {
					return;
				}
				const filteredFocusableElements = getFocusableElements(toolbar);
				filteredFocusableElements[0]?.focus();

				// the button element removes the focus ring so this class adds it back
				if (filteredFocusableElements[0]?.tagName === 'BUTTON') {
					filteredFocusableElements[0].classList.add('first-floating-toolbar-button');
				}
				filteredFocusableElements[0]?.scrollIntoView({
					behavior: 'smooth',
					block: 'center',
					inline: 'nearest',
				});
				event.preventDefault();
				event.stopPropagation();
			} catch (error: unknown) {
				if (error instanceof Error) {
					logException(error, { location: 'editor-plugin-toolbar/selectionToolbar' });
				}
			}
		},
		handleEscape: (event: KeyboardEvent) => {
			try {
				const isDropdownOpen = toolbarMenuElements.hasOpenDropdown(
					editorView.dom.ownerDocument,
					toolbarSelector,
				);
				if (isDropdownOpen) {
					return;
				}
				api?.core.actions.focus();
				event.preventDefault();
				event.stopPropagation();
			} catch (error: unknown) {
				if (error instanceof Error) {
					logException(error, { location: 'editor-plugin-toolbar/selectionToolbar' });
				}
			}
		},
		ariaControls: EDIT_AREA_ID,
		ariaLabel,
	};
};
