/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { css, jsx } from '@atlaskit/css';
import { testingEmojis } from '@atlaskit/editor-test-helpers/mock-emojis';

import EmojiDeletePreviewComponent from '../../components/common/EmojiDeletePreview';
import EmojiUploadPicker from '../../components/common/EmojiUploadPicker';
import { type EmojiDescription } from '../../types';

const wrapperStyles = css({ width: '350px' });

// The upload and delete panels fill the picker, so give them the medium picker height
const pickerHeightStyles = css({
	display: 'flex',
	flexDirection: 'column',
	height: '429px',
});

export const EmojiDeletePreview = (): JSX.Element => {
	const blueStar = testingEmojis.emojis[2] as EmojiDescription;
	return (
		<div css={[wrapperStyles, pickerHeightStyles]}>
			<EmojiDeletePreviewComponent
				emoji={blueStar!}
				onCloseDelete={() => {}}
				onDeleteEmoji={() => Promise.resolve(false)}
			/>
		</div>
	);
};

export const EmojiUploadPickerWithoutName = (): JSX.Element => {
	return (
		<div css={[wrapperStyles, pickerHeightStyles]}>
			<EmojiUploadPicker
				onUploadCancelled={() => {}}
				onUploadEmoji={() => {}}
				initialUploadName={undefined}
			/>
		</div>
	);
};

export const EmojiUploadPickerWithName = (): JSX.Element => {
	return (
		<div css={[wrapperStyles, pickerHeightStyles]}>
			<EmojiUploadPicker
				onUploadCancelled={() => {}}
				onUploadEmoji={() => {}}
				initialUploadName="new_emoji"
			/>
		</div>
	);
};
