/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { css, jsx } from '@compiled/react';

import { token } from '@atlaskit/tokens';
import { PickerItemContent } from '@atlaskit/user-picker/picker-item-content';

import type { EmojiDescription } from '../../types';
import CachingEmoji from './CachingEmoji';

const emojiName = css({
	display: 'block',
	color: token('color.text'),
	overflow: 'hidden',
	textOverflow: 'ellipsis',
	whiteSpace: 'nowrap',
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-unsafe-selectors -- Ignored via go/DSP-18766
	'&:first-letter': {
		// eslint-disable-next-line @atlaskit/design-system/use-tokens-typography
		textTransform: 'uppercase',
	},
});

const previewImg = css({
	display: 'inline-block',
	width: '32px',
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors -- Ignored via go/DSP-18766
	'& .emoji-common-emoji-sprite, span[role="img"]': {
		width: '32px',
		height: '32px',
		padding: 0,
		maxHeight: 'inherit',
	},
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors -- Ignored via go/DSP-18766
	'& span[role="img"] > img': {
		position: 'relative',
		left: '50%',
		top: '50%',
		transform: 'translateX(-50%) translateY(-50%)',
		maxHeight: '32px',
		maxWidth: '32px',
		padding: 0,
		display: 'block',
	},
});

type Props = {
	emoji: EmojiDescription;
};

const previewImageNext = css({ display: 'flex' });

export const EmojiPreviewComponent = ({ emoji }: Props): JSX.Element => (
	<PickerItemContent
		avatar={
			<span css={[previewImg, previewImageNext]}>
				<CachingEmoji key={emoji.id || emoji.shortName} emoji={emoji} />
			</span>
		}
		title={emoji.name ? <div css={emojiName}>{emoji.name}</div> : emoji.shortName}
		subtext={emoji.name ? emoji.shortName : undefined}
	/>
);
