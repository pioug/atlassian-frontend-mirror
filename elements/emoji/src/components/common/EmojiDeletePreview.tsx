/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { type ComponentType, type FC, type MouseEvent, useLayoutEffect, useState } from 'react';

import { css, jsx } from '@compiled/react';
// eslint-disable-next-line @atlaskit/design-system/no-third-party-focus-traps -- existing usage from before this rule was added
import FocusLock from 'react-focus-lock';
import {
	FormattedMessage,
	injectIntl,
	type WithIntlProps,
	type WrappedComponentProps,
} from 'react-intl';

import AkButton from '@atlaskit/button/default/button';
import Heading from '@atlaskit/heading/heading';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Text } from '@atlaskit/primitives/compiled/text';
import { token } from '@atlaskit/tokens';
import VisuallyHidden from '@atlaskit/visually-hidden/visually-hidden';

import type { EmojiDescription } from '../../types';
import { messages } from '../i18n';
import CachingEmoji from './CachingEmoji';
import EmojiErrorMessage, { emojiErrorScreenreaderTestId } from './EmojiErrorMessage';
import RetryableButton from './RetryableButton';

// The delete panel fills the picker and the preview box takes the free height
const deleteFocusLockFill = css({
	display: 'flex',
	flexDirection: 'column',
	flexGrow: 1,
});

// minHeight 0 replaces the 390px minimum, so the preview fits the small picker
const deletePreviewFill = css({
	flexGrow: 1,
	minHeight: 0,
});

const deletePreviewNew = css({
	display: 'flex',
	flexDirection: 'column',
	gap: token('space.150'),
	minHeight: '390px',
	paddingTop: token('space.150'),
	paddingRight: token('space.200'),
	paddingBottom: token('space.150'),
	paddingLeft: token('space.200'),
	boxSizing: 'border-box',
});

const deleteTextSection = css({
	display: 'flex',
	flexDirection: 'column',
	gap: token('space.050'),
	alignItems: 'flex-start',
	textAlign: 'left',
});

const deleteDescriptionText = css({
	width: '100%',
	minWidth: 0,
	overflowWrap: 'anywhere',
});

const emojiPreviewLargeBox = css({
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center',
	flex: '1 1 auto',
	borderRadius: token('radius.xxlarge'),
	backgroundColor: token('color.background.danger'),
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors
	img: {
		width: '72px',
		height: '72px',
	},
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors
	span: {
		font: token('font.body.small'),
	},
});

const deleteButtonGroup = css({
	display: 'flex',
	gap: token('space.100'),
	alignItems: 'center',
	justifyContent: 'flex-end',
	marginTop: token('space.150'),
	paddingBottom: token('space.150'),
});

export interface OnDeleteEmoji {
	(emoji: EmojiDescription): Promise<boolean>;
}

export const emojiDeletePreviewTestId = 'emoji-delete-preview';
const deleteEmojiLabelId = 'fabric.emoji.delete.label.id';

export interface Props {
	emoji: EmojiDescription;
	errorMessage?: string;
	onCloseDelete: () => void;
	onDeleteEmoji: OnDeleteEmoji;
}

export interface State {
	error: boolean;
	loading: boolean;
}

const stopClickPropagationForRefreshEmojiPicker = (event?: MouseEvent<HTMLElement>) => {
	event?.stopPropagation();
};

const EmojiDeletePreview = ({
	emoji,
	intl,
	onCloseDelete,
	onDeleteEmoji,
}: Props & WrappedComponentProps): JSX.Element => {
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(false);

	// componentDidUpdate: clear the error when a different emoji is shown
	// A layout effect, so the error is cleared in the same commit as `componentDidUpdate` did.
	useLayoutEffect(() => {
		setError(false);
	}, [emoji.id]);

	const onSubmit = (event?: MouseEvent<HTMLElement>) => {
		stopClickPropagationForRefreshEmojiPicker(event);
		if (!loading) {
			setLoading(true);
			onDeleteEmoji(emoji).then((success) => {
				if (success) {
					onCloseDelete();
					return;
				}
				setLoading(false);
				setError(true);
			});
		}
	};

	const onCancel = (event?: MouseEvent<HTMLElement>) => {
		stopClickPropagationForRefreshEmojiPicker(event);
		onCloseDelete();
	};

	const { formatMessage } = intl;
	const isSearchOnTop =
		fg('platform_emoji_search_top') || isExperimentEnabled('platform_editor_slash_command');

	return (
		<FocusLock
			// The focus lock wrapper fills the panel so the preview can grow
			css={isSearchOnTop && deleteFocusLockFill}
			noFocusGuards
			focusOptions={fg('platform_ally_emoji_fixes_various') ? { preventScroll: true } : undefined}
		>
			<div
				css={[deletePreviewNew, isSearchOnTop && deletePreviewFill]}
				data-testid={emojiDeletePreviewTestId}
			>
				<div css={deleteTextSection}>
					<Box paddingBlockEnd="space.100">
						<Heading size="small" as={fg('platform_ally_emoji_fixes_various') ? 'h2' : undefined}>
							<FormattedMessage {...messages.deleteEmojiTitle} />
						</Heading>
					</Box>
					{fg('platform_ally_emoji_fixes_various') ? (
						<div css={deleteDescriptionText}>
							<Text color="color.text.subtle" size="small" maxLines={2}>
								<FormattedMessage
									{...messages.deleteEmojiDescription}
									values={{ emojiShortName: emoji.shortName }}
								/>
							</Text>
						</div>
					) : (
						<Text color="color.text.subtle" size="small">
							<FormattedMessage
								{...messages.deleteEmojiDescription}
								values={{ emojiShortName: emoji.shortName }}
							/>
						</Text>
					)}
				</div>
				<div css={emojiPreviewLargeBox}>
					<CachingEmoji emoji={emoji} />
				</div>
				<div css={deleteButtonGroup}>
					{error && !loading ? (
						<EmojiErrorMessage
							message={formatMessage(messages.deleteEmojiFailed)}
							errorStyle="delete"
							tooltip
						/>
					) : null}
					<VisuallyHidden id={deleteEmojiLabelId}>
						{formatMessage(messages.deleteEmojiLabel)}
					</VisuallyHidden>
					<AkButton appearance="subtle" onClick={onCancel}>
						<FormattedMessage {...messages.cancelLabel} />
					</AkButton>
					<RetryableButton
						label={formatMessage(messages.deleteEmojiLabel)}
						onSubmit={onSubmit}
						appearance="danger"
						loading={loading}
						error={error}
						ariaLabelledBy={`${emojiErrorScreenreaderTestId} ${deleteEmojiLabelId}`}
					/>
				</div>
			</div>
		</FocusLock>
	);
};

// eslint-disable-next-line @typescript-eslint/no-restricted-types
const _default_1: FC<WithIntlProps<Props & WrappedComponentProps>> & {
	WrappedComponent: ComponentType<Props & WrappedComponentProps>;
} = injectIntl(EmojiDeletePreview);
export default _default_1;
