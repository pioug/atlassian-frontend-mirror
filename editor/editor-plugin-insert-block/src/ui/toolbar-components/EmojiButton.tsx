import React, { useCallback, useRef } from 'react';

import { useIntl } from 'react-intl';

import {
	ACTION,
	ACTION_SUBJECT,
	ACTION_SUBJECT_ID,
	EVENT_TYPE,
	INPUT_METHOD,
} from '@atlaskit/editor-common/analytics/types/enums';
import { ToolTipContent, insertEmoji } from '@atlaskit/editor-common/keymaps';
import { toolbarInsertBlockMessages as messages } from '@atlaskit/editor-common/messages/insert-block';
import { TOOLBAR_BUTTON_TEST_ID } from '@atlaskit/editor-common/toolbar/keys';
import { useSharedPluginStateWithSelector } from '@atlaskit/editor-common/useSharedPluginStateWithSelector';
import { EmojiIcon } from '@atlaskit/editor-toolbar/emoji-icon';
import { ToolbarButton } from '@atlaskit/editor-toolbar/toolbar-button';
import { ToolbarTooltip } from '@atlaskit/editor-toolbar/toolbar-tooltip';
import { useToolbarUI } from '@atlaskit/editor-toolbar/ui-context';
import { EmojiPicker, emojiPickerTitle } from '@atlaskit/emoji/emoji-picker';
import type { EmojiId } from '@atlaskit/emoji/types';
import { componentWithFG } from '@atlaskit/platform-feature-flags-react/component-with-fg';
import { Popup } from '@atlaskit/popup/popup';
import type { TriggerProps } from '@atlaskit/popup/types';

import { useEmojiPickerPopup } from './hooks/useEmojiPickerPopup';
import { EmojiPickerPopup } from './popups/EmojiPickerPopup';
import type { BaseToolbarButtonProps } from './shared/types';

const popupOffset: [number, number] = [0, 3];

const LegacyEmojiButton = ({ api }: BaseToolbarButtonProps): React.JSX.Element | null => {
	const { formatMessage } = useIntl();
	const emojiButtonRef = useRef<HTMLButtonElement | null>(null);
	const { popupsMountPoint, popupsBoundariesElement, popupsScrollableElement } = useToolbarUI();

	const { contentId, emojiProviderPromise, isTypeAheadAllowed } = useSharedPluginStateWithSelector(
		api,
		['emoji', 'typeAhead'],
		(states) => ({
			contentId: states.emojiState?.contentId,
			emojiProviderPromise: states.emojiState?.emojiProviderPromise,
			isTypeAheadAllowed: states.typeAheadState?.isAllowed,
		}),
	);

	const emojiPickerPopup = useEmojiPickerPopup({
		api,
		buttonRef: emojiButtonRef,
	});

	if (!api?.emoji) {
		return null;
	}

	return (
		<>
			<EmojiPickerPopup
				contentId={contentId}
				getAICreditStatus={api.emoji.actions.getAICreditStatus}
				isOpen={emojiPickerPopup.isOpen}
				targetRef={emojiButtonRef}
				emojiProvider={emojiProviderPromise}
				onSelection={emojiPickerPopup.handleSelectedEmoji}
				onClickOutside={emojiPickerPopup.handleClickOutside}
				onEscapeKeydown={emojiPickerPopup.handleEscapeKeydown}
				onUnmount={emojiPickerPopup.onPopupUnmount}
				popupsMountPoint={popupsMountPoint}
				popupsBoundariesElement={popupsBoundariesElement}
				popupsScrollableElement={popupsScrollableElement}
			/>
			<ToolbarTooltip
				content={
					<ToolTipContent description={formatMessage(messages.emoji)} keymap={insertEmoji} />
				}
			>
				<ToolbarButton
					iconBefore={<EmojiIcon label={formatMessage(messages.emoji)} size="small" />}
					ariaKeyshortcuts="Shift+;"
					ref={emojiButtonRef}
					// eslint-disable-next-line @atlassian/perf-linting/no-unstable-inline-props -- Ignored via go/ees017 (to be fixed)
					onClick={() => emojiPickerPopup.toggle()}
					isSelected={emojiPickerPopup.isOpen}
					isDisabled={!isTypeAheadAllowed || !emojiProviderPromise}
					testId={TOOLBAR_BUTTON_TEST_ID.EMOJI}
				/>
			</ToolbarTooltip>
		</>
	);
};

const TopLayerEmojiButton = ({ api }: BaseToolbarButtonProps) => {
	const { formatMessage } = useIntl();
	const [isOpen, setIsOpen] = React.useState(false);
	const { contentId, emojiProviderPromise, isTypeAheadAllowed } = useSharedPluginStateWithSelector(
		api,
		['emoji', 'typeAhead'],
		(states) => ({
			contentId: states.emojiState?.contentId,
			emojiProviderPromise: states.emojiState?.emojiProviderPromise,
			isTypeAheadAllowed: states.typeAheadState?.isAllowed,
		}),
	);
	const getAICreditStatus = api?.emoji?.actions.getAICreditStatus;
	const label = formatMessage(messages.emoji);
	const isDisabled = !isTypeAheadAllowed || !emojiProviderPromise;
	const handleClick = useCallback(() => {
		setIsOpen(!isOpen);
		if (!isOpen) {
			api?.analytics?.actions.fireAnalyticsEvent({
				action: ACTION.OPENED,
				actionSubject: ACTION_SUBJECT.PICKER,
				actionSubjectId: ACTION_SUBJECT_ID.PICKER_EMOJI,
				attributes: { inputMethod: INPUT_METHOD.TOOLBAR },
				eventType: EVENT_TYPE.UI,
			});
		}
	}, [api, isOpen]);
	const close = useCallback(() => setIsOpen(false), []);
	const handleSelectedEmoji = useCallback(
		(emojiId: EmojiId): true => {
			api?.core.actions.focus();
			api?.core.actions.execute(api?.emoji?.commands.insertEmoji(emojiId, INPUT_METHOD.PICKER));
			close();
			return true;
		},
		[api, close],
	);
	const renderTrigger = useCallback(
		(triggerProps: TriggerProps) => (
			<ToolbarTooltip content={<ToolTipContent description={label} keymap={insertEmoji} />}>
				<ToolbarButton
					iconBefore={<EmojiIcon label={label} size="small" />}
					ariaKeyshortcuts="Shift+;"
					ref={triggerProps.ref}
					aria-controls={triggerProps['aria-controls']}
					aria-expanded={triggerProps['aria-expanded']}
					aria-haspopup={triggerProps['aria-haspopup']}
					onClick={handleClick}
					isSelected={isOpen}
					isDisabled={isDisabled}
					testId={TOOLBAR_BUTTON_TEST_ID.EMOJI}
				/>
			</ToolbarTooltip>
		),
		[label, handleClick, isOpen, isDisabled],
	);

	const renderContent = useCallback(
		() =>
			emojiProviderPromise && (
				<EmojiPicker
					hasOwningPopup
					contentId={contentId}
					getAICreditStatus={getAICreditStatus}
					emojiProvider={emojiProviderPromise}
					onSelection={handleSelectedEmoji}
				/>
			),
		[emojiProviderPromise, contentId, getAICreditStatus, handleSelectedEmoji],
	);

	if (!api?.emoji) {
		return null;
	}

	return (
		<Popup
			role="dialog"
			label={formatMessage(emojiPickerTitle)}
			isOpen={isOpen && Boolean(emojiProviderPromise)}
			onClose={close}
			placement="bottom-start"
			offset={popupOffset}
			trigger={renderTrigger}
			content={renderContent}
		/>
	);
};

export const EmojiButton: (props: BaseToolbarButtonProps) => React.ReactNode = componentWithFG(
	'platform-dst-top-layer',
	TopLayerEmojiButton,
	LegacyEmojiButton,
);
