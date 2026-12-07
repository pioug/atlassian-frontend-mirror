/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import { useState, memo, useEffect, type MemoExoticComponent } from 'react';

import { jsx, css } from '@compiled/react';
import { FormattedMessage, type MessageDescriptor } from 'react-intl';

import type { AnalyticsEventPayload } from '@atlaskit/analytics-next/AnalyticsEvent';
import type { CreateUIAnalyticsEvent } from '@atlaskit/analytics-next/types';
import { token } from '@atlaskit/tokens';

import type { EmojiProvider } from '../../api/EmojiResource';
import { supportsUploadFeature } from '../../api/supportsUploadFeature';
import type { EmojiUpload } from '../../types';
import { createAndFireEventInElementsChannel } from '../../util/analytics/analytics';
import { selectedFileEvent } from '../../util/analytics/selectedFileEvent';
import { ufoExperiences } from '../../util/analytics/ufoExperiences';
import { uploadCancelButton } from '../../util/analytics/uploadCancelButton';
import { uploadConfirmButton } from '../../util/analytics/uploadConfirmButton';
import { type EmojiPickerWidth } from '../../util/constants';
import EmojiUploadPickerWithIntl from '../common/EmojiUploadPicker';
import { uploadEmoji } from '../common/UploadEmoji';
import { messages } from '../i18n';

export interface UploadRefHandler {
	(ref: HTMLDivElement): void;
}

const emojiPickerWidth: EmojiPickerWidth = 350;
const emojiUploadWidget = css({
	display: 'flex',
	flexDirection: 'column',
	justifyContent: 'center',
	alignItems: 'stretch',
	backgroundColor: token('elevation.surface.overlay'),
	height: `120px`,
	width: `${emojiPickerWidth}px`,
	minWidth: `${emojiPickerWidth}px`,
	marginTop: token('space.negative.200'),
	marginLeft: token('space.negative.150'),
	marginBottom: token('space.negative.150'),
	marginRight: token('space.negative.150'),
});

const containerFittingEmojiUploadWidget = css({
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'stretch',
});

const emojiUploadFooter = css({
	flex: '0 0 auto',
});

export interface Props {
	/** Current Confluence page content id, enables AI emoji generation. */
	contentId?: string;
	createAnalyticsEvent?: CreateUIAnalyticsEvent;
	emojiProvider: EmojiProvider;
	onUploadCancelled?: () => void;
	onUploaderRef?: UploadRefHandler;
	shouldFitContainer?: boolean;
}

const EmojiUploadComponent = (props: Props): JSX.Element => {
	const {
		emojiProvider,
		createAnalyticsEvent,
		onUploaderRef,
		contentId,
		shouldFitContainer,
		onUploadCancelled,
	} = props;
	const [uploadErrorMessage, setUploadErrorMessage] = useState<MessageDescriptor>();

	useEffect(() => {
		if (supportsUploadFeature(emojiProvider)) {
			emojiProvider.prepareForUpload();
		}
	}, [emojiProvider]);

	useEffect(
		() => () => {
			ufoExperiences['emoji-uploaded'].abort({
				metadata: {
					source: 'EmojiUploadComponent',
					reason: 'unmount',
				},
			});
		},
		[],
	);

	const onUploadEmoji = async (
		upload: EmojiUpload,
		retry: boolean,
		onSuccessHandler?: () => void,
	) => {
		ufoExperiences['emoji-uploaded'].start();
		ufoExperiences['emoji-uploaded'].addMetadata({ retry });

		if (supportsUploadFeature(emojiProvider)) {
			fireAnalytics(uploadConfirmButton({ retry }));
			try {
				await emojiProvider.prepareForUpload();
				const errorSetter = (message?: MessageDescriptor) => {
					setUploadErrorMessage(message);
				};
				// internally handled error from upload callback
				uploadEmoji(
					upload,
					emojiProvider,
					errorSetter,
					onUploaded(onSuccessHandler),
					fireAnalytics,
					retry,
				);
			} catch (error) {
				// error from upload token generation
				const message =
					error instanceof Error ? error.message : 'Issue with generating upload token';
				ufoExperiences['emoji-uploaded'].failure({
					metadata: {
						source: 'EmojiUploadComponent',
						error: message,
					},
				});
				setUploadErrorMessage(messages.emojiUploadFailed);
			}
		}
	};

	const onUploaded = (onSuccessHandler?: () => void) => () => {
		setUploadErrorMessage(undefined);

		if (onSuccessHandler) {
			onSuccessHandler();
		}
	};

	const onFileChooserClicked = () => {
		fireAnalytics(selectedFileEvent());
	};

	const onCancel = () => {
		fireAnalytics(uploadCancelButton());
		onUploaded();
		onUploadCancelled?.();
	};

	const fireAnalytics = (analyticsEvent: AnalyticsEventPayload) => {
		if (createAnalyticsEvent) {
			createAndFireEventInElementsChannel(analyticsEvent)(createAnalyticsEvent);
		}
	};

	return (
		<div
			css={[
				!shouldFitContainer && emojiUploadWidget,
				shouldFitContainer && containerFittingEmojiUploadWidget,
			]}
			ref={onUploaderRef}
		>
			<div css={emojiUploadFooter}>
				<EmojiUploadPickerWithIntl
					onFileChooserClicked={onFileChooserClicked}
					onUploadCancelled={onCancel}
					onUploadEmoji={onUploadEmoji}
					errorMessage={uploadErrorMessage ? <FormattedMessage {...uploadErrorMessage} /> : null}
					contentId={contentId}
					fireAnalytics={fireAnalytics}
				/>
			</div>
		</div>
	);
};

const _default_1: MemoExoticComponent<(props: Props) => JSX.Element> = memo(EmojiUploadComponent);
export default _default_1;
