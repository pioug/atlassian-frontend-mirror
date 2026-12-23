/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import {
	type KeyboardEventHandler,
	type MemoExoticComponent,
	type ReactNode,
	useEffect,
	useLayoutEffect,
	type ChangeEventHandler,
	useRef,
	memo,
	useCallback,
} from 'react';

import { css, jsx } from '@compiled/react';
import { FormattedMessage, type WrappedComponentProps } from 'react-intl';

import Button from '@atlaskit/button/default/button';
import { cssMap } from '@atlaskit/css';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { Box } from '@atlaskit/primitives/compiled/box';
import TextField from '@atlaskit/textfield/text-field';
import { token } from '@atlaskit/tokens';

import type { Message } from '../../types';
import { messages } from '../i18n';
import EmojiErrorMessage from './EmojiErrorMessage';
import { maxNameLength } from './emojiUploadName';
import FileChooser from './FileChooser';
import { UploadStatus } from './internal-types';

const uploadAddRowNew = css({
	display: 'flex',
	justifyContent: 'flex-end',
	alignItems: 'center',
	gap: token('space.100'),
	paddingTop: token('space.100'),
	paddingBottom: token('space.150'),
});

// Without a Rovo section, the upload panel fills the picker and the drop area takes the free
// height, so the panel matches the default picker height.
// When cleaning up platform_emoji_search_top, keep these conditional on there being no Rovo
// section: the Rovo layout has its own height and spacing.
const plainUploadFill = css({
	flexGrow: 1,
});

const plainChooseFileRowFill = css({
	flexGrow: 1,
});

const plainDropAreaStyles = cssMap({
	fill: {
		display: 'flex',
		flexDirection: 'column',
		flexGrow: 1,
	},
});

// 24px gap above the buttons. The drop area takes all the spare height, so set the gap here
// explicitly.
const plainUploadAddRow = css({
	paddingTop: token('space.300'),
});

// 20px gap above the buttons. The Rovo form fills almost the whole panel, so set the gap here
// explicitly.
const rovoUploadAddRow = css({
	paddingTop: token('space.250'),
});

const emojiUploadNew = css({
	paddingTop: token('space.100'),
	paddingRight: token('space.200'),
	paddingBottom: token('space.100'),
	paddingLeft: token('space.200'),
	display: 'flex',
	flexDirection: 'column',
	justifyContent: 'space-around',
});

const emojiUploadTopNew = css({
	paddingTop: token('space.075'),
	paddingBottom: token('space.150'),
	display: 'flex',
	justifyContent: 'space-between',
	alignItems: 'flex-end',
});

const labelStyles = css({
	font: token('font.body.small'),
	fontWeight: token('font.weight.semibold'),
});

const labelStylesNew = css({
	font: token('font.body'),
	fontWeight: token('font.weight.semibold'),
});

const uploadChooseFileMessage = css({
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors -- Ignored via go/DSP-18766
	'&&': {
		color: token('color.text.subtle'),
	},
});

const uploadChooseFileRowNew = css({
	display: 'flex',
	flexDirection: 'column',
	gap: token('space.075'),
	minHeight: '250px',
});

export const uploadEmojiNameInputTestId = 'upload-emoji-name-input';
export const uploadEmojiComponentTestId = 'upload-emoji-component';
export const cancelEmojiUploadPickerTestId = 'cancel-emoji-upload-picker';

interface ChooseEmojiFileProps {
	/** Optional "Create an emoji with Rovo" section rendered above the name field. */
	aiSection?: ReactNode;
	errorMessage?: Message;
	name?: string;
	nameErrorMessage?: Message;
	onAddEmoji?: () => void;
	onChooseFile: ChangeEventHandler<HTMLInputElement>;
	onClick?: () => void;
	onNameChange: ChangeEventHandler<HTMLInputElement>;
	onUploadCancelled: () => void;
	previewImage?: string;
	uploadStatus?: UploadStatus;
}

type ChooseEmojiFilePropsType = ChooseEmojiFileProps & WrappedComponentProps;
export const ChooseEmojiFile: MemoExoticComponent<
	(props: ChooseEmojiFilePropsType) => JSX.Element
> = memo((props: ChooseEmojiFilePropsType): JSX.Element => {
	const {
		name = '',
		onChooseFile,
		onClick,
		onNameChange,
		onUploadCancelled,
		onAddEmoji,
		errorMessage,
		nameErrorMessage,
		previewImage,
		uploadStatus,
		aiSection,
		intl,
	} = props;
	const { formatMessage } = intl;
	const fileChooserButtonDescriptionId = 'choose.emoji.file.button.screen.reader.description.id';
	const emojiNameErrorId = 'new-emoji-name-error';
	const inputRef = useRef<HTMLElement>(null);
	const isA11yFixEnabled = fg('platform_ally_emoji_fixes_various');
	const shouldFocusNameOnError = !!nameErrorMessage && isA11yFixEnabled;

	const onKeyDownHandler: KeyboardEventHandler<HTMLInputElement> = useCallback(
		(event) => {
			if (event.key === 'Escape') {
				onUploadCancelled();
			}
		},
		[onUploadCancelled],
	);

	useLayoutEffect(() => {
		requestAnimationFrame(() => {
			inputRef.current?.focus();
		});
	}, []);

	useEffect(() => {
		if (shouldFocusNameOnError) {
			inputRef.current?.focus();
		}
	}, [shouldFocusNameOnError]);

	const emojiPlaceholder = formatMessage(messages.emojiPlaceholder);
	const emojiNameAriaLabel = formatMessage(messages.emojiNameAriaLabel);
	const emojiChooseFileTitleNew = formatMessage(messages.emojiChooseFileDndTitle);

	const isUploading = uploadStatus === UploadStatus.Uploading;
	const addEmojiDisabled = !previewImage || !name || isUploading;

	const isSearchOnTop =
		fg('platform_emoji_search_top') || isExperimentEnabled('platform_editor_slash_command');
	const isPlainLayout = isSearchOnTop && !aiSection;
	const isRovoLayout = isSearchOnTop && !!aiSection;

	return (
		<div
			css={[emojiUploadNew, isPlainLayout && plainUploadFill]}
			data-testid={uploadEmojiComponentTestId}
		>
			<div css={emojiUploadTopNew}>
				<label
					css={[!isSearchOnTop && uploadChooseFileMessage, labelStylesNew]}
					htmlFor="new-emoji-name-input"
				>
					{previewImage ? (
						<FormattedMessage {...messages.emojiPreviewTitle} />
					) : (
						<FormattedMessage {...messages.addCustomEmojiLabel} />
					)}
				</label>
			</div>
			<div css={[uploadChooseFileRowNew, isPlainLayout && plainChooseFileRowFill]}>
				<Box xcss={isPlainLayout && plainDropAreaStyles.fill}>
					<FormattedMessage {...messages.emojiChooseFileScreenReaderDescription}>
						{() => (
							<FileChooser
								label={emojiChooseFileTitleNew}
								onChange={onChooseFile}
								onClick={onClick}
								accept="image/png,image/jpeg,image/gif"
								ariaDescribedBy={fileChooserButtonDescriptionId}
								previewImage={previewImage}
								previewAlt={name}
							/>
						)}
					</FormattedMessage>
					<div id={fileChooserButtonDescriptionId}>
						{errorMessage && <EmojiErrorMessage errorStyle="chooseFile" message={errorMessage} />}
					</div>
				</Box>
				{aiSection}
				<div>
					<label css={[uploadChooseFileMessage, labelStyles]} htmlFor="new-emoji-name-input">
						<FormattedMessage {...messages.emojiNameLabel} />
					</label>
					<TextField
						placeholder={emojiPlaceholder}
						aria-label={
							isA11yFixEnabled ? formatMessage(messages.emojiNameLabel) : emojiNameAriaLabel
						}
						maxLength={maxNameLength}
						onChange={onNameChange}
						onKeyDown={onKeyDownHandler}
						value={name}
						isCompact
						autoFocus
						isInvalid={!!nameErrorMessage}
						aria-describedby={isA11yFixEnabled ? emojiNameErrorId : undefined}
						testId={uploadEmojiNameInputTestId}
						ref={inputRef}
						id="new-emoji-name-input"
						aria-required={true}
					/>
					{nameErrorMessage &&
						(isA11yFixEnabled ? (
							<div id={emojiNameErrorId} role="alert" aria-atomic="true">
								<EmojiErrorMessage errorStyle="chooseFile" message={nameErrorMessage} />
							</div>
						) : (
							<EmojiErrorMessage errorStyle="chooseFile" message={nameErrorMessage} />
						))}
				</div>
			</div>
			<div
				css={[
					uploadAddRowNew,
					isPlainLayout && plainUploadAddRow,
					isRovoLayout && rovoUploadAddRow,
				]}
			>
				<Button
					onClick={onUploadCancelled}
					appearance="subtle"
					isDisabled={isUploading}
					testId={cancelEmojiUploadPickerTestId}
				>
					<FormattedMessage {...messages.cancelLabel} />
				</Button>
				<Button
					onClick={onAddEmoji}
					appearance="primary"
					isDisabled={addEmojiDisabled}
					isLoading={isUploading}
				>
					<FormattedMessage {...messages.addEmojiLabel} />
				</Button>
			</div>
		</div>
	);
});
