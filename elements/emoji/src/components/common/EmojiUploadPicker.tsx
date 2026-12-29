/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import {
	type MouseEvent,
	useEffect,
	useState,
	type ChangeEvent,
	useRef,
	memo,
	useCallback,
	type ComponentType,
	type FC,
} from 'react';

import { jsx } from '@compiled/react';
import {
	FormattedMessage,
	injectIntl,
	type WithIntlProps,
	type WrappedComponentProps,
} from 'react-intl';

import type { AnalyticsEventPayload } from '@atlaskit/analytics-next/AnalyticsEvent';
import { getDocument } from '@atlaskit/browser-apis';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import type { EmojiUpload, Message } from '../../types';
import * as ImageUtil from '../../util/image';
import debug from '../../util/logger';
import { messages } from '../i18n';
import { addCustomEmojiNoResultsButtonId } from '../picker/EmojiPickerNoResults';
import { addCustomEmojiButtonId } from './AddEmoji';
import { ChooseEmojiFile } from './ChooseEmojiFile';
import CreateEmojiWithRovo from './CreateEmojiWithRovo';
import {
	isSupportedEmojiUploadFileType,
	sanitizeName,
	toDefaultUploadName,
	toEmojiName,
} from './emojiUploadName';
import { UploadStatus } from './internal-types';

export interface OnUploadEmoji {
	(upload: EmojiUpload, retry: boolean, onSuccessHandler?: () => void): void;
}

export {
	uploadEmojiNameInputTestId,
	uploadEmojiComponentTestId,
	cancelEmojiUploadPickerTestId,
} from './ChooseEmojiFile';

/**
 * The "Add custom emoji" buttons that can open this panel. Only one of them is rendered at a time:
 * the picker footer hides its button while a search has no matches, which is when the no-results
 * button is rendered instead. They are used as a fallback when the element that was focused as the
 * panel opened can no longer be found by id.
 */
const addCustomEmojiTriggerIds = [addCustomEmojiButtonId, addCustomEmojiNoResultsButtonId];

const maxRestoreFocusAttempts = 3;

/**
 * Returns focus to the "Add custom emoji" button that opened the upload panel.
 *
 * Closing the panel re-renders the picker, so the trigger is usually remounted (or un-hidden) only
 * after this runs. Elements are therefore looked up by id rather than held as a node, and the lookup
 * is retried on later ticks until the trigger is back in the document and has actually taken focus.
 */
const restoreFocusToUploadTrigger = (
	lastFocusedElementId?: string,
	remainingAttempts: number = maxRestoreFocusAttempts,
): void => {
	const documentRef = getDocument();
	const candidateIds = [lastFocusedElementId, ...addCustomEmojiTriggerIds].filter(
		(id): id is string => !!id,
	);

	for (const candidateId of candidateIds) {
		const element = documentRef?.getElementById(candidateId);
		element?.focus();
		if (element && documentRef?.activeElement === element) {
			return;
		}
	}

	if (remainingAttempts > 0) {
		setTimeout(restoreFocusToUploadTrigger, 0, lastFocusedElementId, remainingAttempts - 1);
	}
};

export interface Props {
	/**
	 * Current Confluence page content id. When provided (and the
	 * `confluence_ai_generated_emojis` experiment is on), the "Create an emoji
	 * with Rovo" AI generation section is shown above the Emoji name field.
	 */
	contentId?: string;
	errorMessage?: Message;
	/** Fires an analytics event (used by AI emoji generation). */
	fireAnalytics?: (event: AnalyticsEventPayload) => void;
	initialUploadName?: string;
	onFileChooserClicked?: () => void;
	onUploadCancelled: () => void;
	onUploadEmoji: OnUploadEmoji;
	onUploadPreviewErrorChange?: (hasPreviewError: boolean) => void;
}

const EmojiUploadPicker = (props: Props & WrappedComponentProps) => {
	const {
		errorMessage,
		initialUploadName,
		onUploadEmoji,
		onFileChooserClicked,
		onUploadCancelled,
		contentId,
		fireAnalytics,
		onUploadPreviewErrorChange,
		intl,
	} = props;
	const [uploadStatus, setUploadStatus] = useState(
		errorMessage ? UploadStatus.Error : UploadStatus.Waiting,
	);
	const [chooseEmojiErrorMessage, setChooseEmojiErrorMessage] = useState<Message>();
	const [name, setName] = useState(initialUploadName && sanitizeName(initialUploadName));
	const [filename, setFilename] = useState<string>();
	const [previewImage, setPreviewImage] = useState<string>();
	// document is undefined during ssr rendering and throws an error
	const lastFocusedElementId = useRef(
		typeof document !== 'undefined' ? document.activeElement?.id : '',
	);

	useEffect(() => {
		if (errorMessage) {
			setUploadStatus(UploadStatus.Error);
			return;
		} else {
			if (uploadStatus === UploadStatus.Error) {
				setUploadStatus(UploadStatus.Waiting);
			}
		}
	}, [errorMessage, uploadStatus]);

	useEffect(() => {
		if (initialUploadName) {
			setName(sanitizeName(initialUploadName));
		}
	}, [initialUploadName]);

	const clearUploadPicker = useCallback(() => {
		setName(undefined);
		setPreviewImage(undefined);
		setUploadStatus(UploadStatus.Waiting);
		onUploadPreviewErrorChange?.(false);
	}, [onUploadPreviewErrorChange]);

	const onNameChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			let newName = sanitizeName(event.target.value);
			if (name !== newName) {
				setName(newName);
			}
		},
		[name],
	);

	const onAddEmoji = useCallback(() => {
		if (uploadStatus === UploadStatus.Uploading) {
			return;
		}

		if (filename && name && previewImage) {
			const notifyUpload = (size: { height: number; width: number }) => {
				const { width, height } = size;
				setUploadStatus(UploadStatus.Uploading);

				onUploadEmoji(
					{
						name: toEmojiName(name),
						shortName: `:${name}:`,
						filename,
						dataURL: previewImage,
						width,
						height,
					},
					uploadStatus === UploadStatus.Error,
					clearUploadPicker,
				);
			};
			ImageUtil.getNaturalImageSize(previewImage)
				.then((size) => {
					notifyUpload(size);
				})
				.catch((error) => {
					debug('getNaturalImageSize error', error);
					// Just set arbitrary size, worse case is it may render
					// in wrong aspect ratio in some circumstances.
					notifyUpload({
						width: 32,
						height: 32,
					});
				});
		}
	}, [clearUploadPicker, filename, name, onUploadEmoji, previewImage, uploadStatus]);

	const cancelChooseFile = useCallback(() => {
		setPreviewImage(undefined);
	}, []);

	// When the Rovo section generates an image, feed it into the existing upload
	// form (same preview, name field and "Add emoji" button as a manual upload).
	const onEmojiGenerated = useCallback(
		(dataURL: string, suggestedName: string) => {
			setFilename('rovo-emoji.png');
			setPreviewImage(dataURL);
			setChooseEmojiErrorMessage(undefined);
			onUploadPreviewErrorChange?.(false);
			// Only auto-populate the name if the user hasn't already typed one.
			setName((current) => current || sanitizeName(suggestedName));
		},
		[onUploadPreviewErrorChange],
	);

	const errorOnUpload = useCallback(
		(event: ProgressEvent<FileReader>): void => {
			debug('File load error: ', event);
			setChooseEmojiErrorMessage(<FormattedMessage {...messages.emojiUploadFailed} />);
			onUploadPreviewErrorChange?.(false);
			cancelChooseFile();
		},
		[cancelChooseFile, onUploadPreviewErrorChange],
	);

	const onFileLoad = useCallback(
		(file: File) =>
			async (f: any): Promise<void> => {
				try {
					setFilename(file.name);
					if (!name) {
						setName(toDefaultUploadName(file.name));
					}
					await ImageUtil.parseImage(f.target.result);
					setPreviewImage(f.target.result);
					setChooseEmojiErrorMessage(undefined);
					onUploadPreviewErrorChange?.(false);
				} catch {
					setChooseEmojiErrorMessage(<FormattedMessage {...messages.emojiInvalidImage} />);
					onUploadPreviewErrorChange?.(false);
					cancelChooseFile();
				}
			},
		[cancelChooseFile, name, onUploadPreviewErrorChange],
	);

	const onChooseFile = useCallback(
		(event: ChangeEvent<any>): void => {
			const files = event.target.files;
			if (files.length) {
				const reader = new FileReader();
				const file: File = files[0];

				if (!isSupportedEmojiUploadFileType(file)) {
					setChooseEmojiErrorMessage(<FormattedMessage {...messages.emojiUnsupportedFileType} />);
					onUploadPreviewErrorChange?.(true);
					cancelChooseFile();
					return;
				}

				if (ImageUtil.hasFileExceededSize(file)) {
					setChooseEmojiErrorMessage(<FormattedMessage {...messages.emojiImageTooBig} />);
					onUploadPreviewErrorChange?.(false);
					cancelChooseFile();
					return;
				}

				reader.addEventListener('load', onFileLoad(file));
				reader.addEventListener('abort', errorOnUpload);
				reader.addEventListener('error', errorOnUpload);
				reader.readAsDataURL(file);
			} else {
				onUploadPreviewErrorChange?.(false);
				cancelChooseFile();
			}
		},
		[cancelChooseFile, errorOnUpload, onFileLoad, onUploadPreviewErrorChange],
	);

	const cancelUpload = useCallback(
		(event?: MouseEvent<HTMLElement>) => {
			event?.preventDefault();
			event?.stopPropagation();
			clearUploadPicker();
			onUploadCancelled();
			onUploadPreviewErrorChange?.(false);

			if (fg('platform_ally_emoji_fixes_various_2')) {
				// using setTimeout here to allow the UI to update before setting focus
				setTimeout(restoreFocusToUploadTrigger, 0, lastFocusedElementId.current);
				return;
			}

			// using setTimeout here to allow the UI to update before setting focus
			setTimeout(
				(lastFocus) => {
					if (lastFocus) {
						getDocument()?.getElementById(lastFocus)?.focus();
					}
				},
				0,
				lastFocusedElementId.current,
			);
		},
		[clearUploadPicker, onUploadCancelled, onUploadPreviewErrorChange],
	);

	const onChooseFileClicked = () => {
		onFileChooserClicked && onFileChooserClicked();
	};

	const isDuplicateNameError = errorMessage !== null && errorMessage !== undefined;

	// "Create an emoji with Rovo" AI generation section. Only rendered when the
	// experiment is on AND a page content id is available (the image generation
	// backend requires it). It is rendered inside ChooseEmojiFile (between the
	// drop area and the Emoji name field) so the generated image reuses the
	// single shared name field and "Add emoji" button.
	const aiSection =
		contentId && isExperimentEnabled('confluence_ai_generated_emojis') ? (
			<CreateEmojiWithRovo
				contentId={contentId}
				fireAnalytics={fireAnalytics}
				onEmojiGenerated={onEmojiGenerated}
			/>
		) : null;

	const content = (
		<ChooseEmojiFile
			name={name}
			onChooseFile={onChooseFile}
			onClick={onChooseFileClicked}
			onNameChange={onNameChange}
			onUploadCancelled={cancelUpload}
			onAddEmoji={onAddEmoji}
			previewImage={previewImage}
			uploadStatus={uploadStatus}
			errorMessage={chooseEmojiErrorMessage}
			nameErrorMessage={isDuplicateNameError ? errorMessage : undefined}
			aiSection={aiSection}
			intl={intl}
		/>
	);

	return content;
};

// eslint-disable-next-line @typescript-eslint/no-restricted-types
const EmojiUploadPickerComponent: FC<WithIntlProps<Props & WrappedComponentProps>> & {
	WrappedComponent: ComponentType<Props & WrappedComponentProps>;
} = injectIntl(memo(EmojiUploadPicker));

export default EmojiUploadPickerComponent;
