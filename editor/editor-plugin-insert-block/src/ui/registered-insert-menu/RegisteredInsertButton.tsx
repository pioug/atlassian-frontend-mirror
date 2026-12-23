import React, { useCallback, useRef, useState } from 'react';

import { useIntl } from 'react-intl';
import { mergeRefs } from 'use-callback-ref';

import { isOfflineMode } from '@atlaskit/editor-common/connectivity/isOfflineMode';
import {
	getAriaKeyshortcuts,
	insertElements,
	ToolTipContent,
} from '@atlaskit/editor-common/keymaps';
import { toolbarInsertBlockMessages as messages } from '@atlaskit/editor-common/messages/insert-block';
import Popup from '@atlaskit/editor-common/Popup';
import { useMenuPopupSizing } from '@atlaskit/editor-common/registered-menu/popup-sizing';
import { useEditorToolbar } from '@atlaskit/editor-common/toolbar/context';
import { TOOLBAR_BUTTON_TEST_ID } from '@atlaskit/editor-common/toolbar/keys';
import type { ExtractInjectionAPI } from '@atlaskit/editor-common/types/next-editor-plugin';
import { useSharedPluginStateWithSelector } from '@atlaskit/editor-common/useSharedPluginStateWithSelector';
import { akEditorMenuZIndex } from '@atlaskit/editor-shared-styles/constants';
import { AddIcon } from '@atlaskit/editor-toolbar/add-icon';
import { ToolbarButton } from '@atlaskit/editor-toolbar/toolbar-button';
import { ToolbarTooltip } from '@atlaskit/editor-toolbar/toolbar-tooltip';
import { useToolbarUI } from '@atlaskit/editor-toolbar/ui-context';
import { componentWithFG } from '@atlaskit/platform-feature-flags-react/component-with-fg';
import { Popup as ADSPopup } from '@atlaskit/popup/popup';
import type { TriggerProps } from '@atlaskit/popup/types';

import type { InsertBlockPlugin } from '../../insertBlockPluginType';
import { RegisteredInsertMenuContent } from './RegisteredInsertMenuContent';

const DEFAULT_MENU_MAX_HEIGHT = 520;
const POPUP_OFFSET: [number, number] = [0, 3];

type Props = {
	api?: ExtractInjectionAPI<InsertBlockPlugin>;
};

/**
 * The toolbar owns its popup lifecycle, but renders the same registered items
 * and menu model as slash command.
 */
const LegacyRegisteredInsertButton = ({ api }: Props): React.JSX.Element | null => {
	const { editorView } = useEditorToolbar();
	const { formatMessage } = useIntl();
	const { isDisabled, popupsBoundariesElement, popupsMountPoint, popupsScrollableElement } =
		useToolbarUI();
	const [isOpen, setIsOpen] = useState(false);
	const buttonRef = useRef<HTMLButtonElement | null>(null);
	const menuHeight = useMenuPopupSizing({
		target: buttonRef.current,
		boundariesElement: popupsBoundariesElement,
		scrollableElement: popupsScrollableElement,
		maxHeight: DEFAULT_MENU_MAX_HEIGHT,
		offset: POPUP_OFFSET[1],
		isOpen,
	});
	const { connectivityMode, isAllowed } = useSharedPluginStateWithSelector(
		api,
		['connectivity', 'typeAhead'],
		(states) => ({
			connectivityMode: states.connectivityState?.mode,
			isAllowed: states.typeAheadState?.isAllowed,
		}),
	);

	const close = useCallback((restoreFocus = false) => {
		setIsOpen(false);
		if (restoreFocus) {
			requestAnimationFrame(() => buttonRef.current?.focus());
		}
	}, []);
	const open = useCallback(() => {
		// Early clicks must not queue a popup to open when the editor becomes ready.
		if (!editorView) {
			return;
		}
		setIsOpen(true);
	}, [editorView]);
	const onPopupUnmount = useCallback(() => {
		// Outside dismissal must not move focus away from the element that was clicked.
		setIsOpen(false);
	}, []);
	const closeAndRestoreFocus = useCallback(() => close(true), [close]);
	const closeForSelection = useCallback(() => close(false), [close]);

	if (!api?.insertBlock || !editorView) {
		return null;
	}

	return (
		<>
			<ToolbarTooltip
				content={
					<ToolTipContent
						description={formatMessage(messages.insertMenu)}
						keymap={insertElements}
					/>
				}
			>
				<ToolbarButton
					ariaKeyshortcuts={getAriaKeyshortcuts(insertElements)}
					iconBefore={<AddIcon size="small" label={formatMessage(messages.insertMenu)} />}
					isDisabled={isDisabled || !isAllowed}
					isSelected={isOpen}
					onClick={isOpen ? () => close(true) : open}
					ref={buttonRef}
					testId={TOOLBAR_BUTTON_TEST_ID.INSERT}
				/>
			</ToolbarTooltip>
			{isOpen && buttonRef.current && editorView && (
				<Popup
					alignX="right"
					boundariesElement={popupsBoundariesElement}
					fitHeight={menuHeight}
					fitWidth={350}
					mountTo={popupsMountPoint}
					offset={POPUP_OFFSET}
					onUnmount={onPopupUnmount}
					preventOverflow
					scrollableElement={popupsScrollableElement}
					target={buttonRef.current}
					zIndex={akEditorMenuZIndex}
				>
					<RegisteredInsertMenuContent
						api={api}
						maxHeight={menuHeight}
						editorView={editorView}
						isOffline={isOfflineMode(connectivityMode)}
						onClose={closeAndRestoreFocus}
						onDismiss={closeForSelection}
						onSelect={closeForSelection}
						target={buttonRef.current}
					/>
				</Popup>
			)}
		</>
	);
};

const TopLayerRegisteredInsertButton = ({ api }: Props): React.JSX.Element | null => {
	const { editorView } = useEditorToolbar();
	const { formatMessage } = useIntl();
	const { isDisabled } = useToolbarUI();
	const [isOpen, setIsOpen] = useState(false);
	const buttonRef = useRef<HTMLButtonElement | null>(null);
	const menuHeight = useMenuPopupSizing({
		target: buttonRef.current,
		boundariesElement: buttonRef.current?.ownerDocument.documentElement,
		maxHeight: DEFAULT_MENU_MAX_HEIGHT,
		offset: POPUP_OFFSET[1],
		isOpen,
	});
	const { connectivityMode, isAllowed } = useSharedPluginStateWithSelector(
		api,
		['connectivity', 'typeAhead'],
		(states) => ({
			connectivityMode: states.connectivityState?.mode,
			isAllowed: states.typeAheadState?.isAllowed,
		}),
	);
	const open = useCallback(() => setIsOpen(true), []);
	const close = useCallback(() => setIsOpen(false), []);
	const closeAndRestoreFocus = useCallback(() => {
		setIsOpen(false);
		requestAnimationFrame(() => buttonRef.current?.focus());
	}, []);

	const label = formatMessage(messages.insertMenu);
	const trigger = useCallback(
		(popup: TriggerProps) => (
			<ToolbarTooltip content={<ToolTipContent description={label} keymap={insertElements} />}>
				<ToolbarButton
					ariaKeyshortcuts={getAriaKeyshortcuts(insertElements)}
					iconBefore={<AddIcon size="small" label={label} />}
					isDisabled={isDisabled || !isAllowed}
					isSelected={isOpen}
					onClick={isOpen ? closeAndRestoreFocus : open}
					aria-expanded={popup['aria-expanded']}
					aria-controls={popup['aria-controls']}
					ref={mergeRefs([popup.ref, buttonRef])}
					testId={TOOLBAR_BUTTON_TEST_ID.INSERT}
				/>
			</ToolbarTooltip>
		),
		[closeAndRestoreFocus, isAllowed, isDisabled, isOpen, label, open],
	);
	const content = useCallback(
		() =>
			editorView && (
				<RegisteredInsertMenuContent
					api={api}
					maxHeight={menuHeight}
					editorView={editorView}
					isOffline={isOfflineMode(connectivityMode)}
					onClose={closeAndRestoreFocus}
					onDismiss={close}
					onSelect={close}
					target={buttonRef.current}
				/>
			),
		[api, close, closeAndRestoreFocus, connectivityMode, editorView, menuHeight],
	);

	if (!api?.insertBlock || !editorView) {
		return null;
	}

	return (
		<ADSPopup
			trigger={trigger}
			isOpen={isOpen}
			content={content}
			testId="popup-wrapper"
			placement="bottom-start"
			offset={POPUP_OFFSET}
			shouldFitViewport
			onClose={close}
		/>
	);
};

export const RegisteredInsertButton: React.ComponentType<Props> = componentWithFG(
	'platform-dst-top-layer',
	TopLayerRegisteredInsertButton,
	LegacyRegisteredInsertButton,
);
