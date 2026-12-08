import React from 'react';

import { IntlProvider } from 'react-intl';

import { Inline } from '@atlaskit/primitives/compiled/inline';

import { EmojiButton } from '../../components/EmojiButton';
import { emojiProvider, grinningFace, thumbsUp } from './reaction-fixture-data';

const onClick = () => {};

export const EmojiButtonStates = (): React.JSX.Element => (
	<IntlProvider locale="en">
		<Inline space="space.100">
			<EmojiButton emojiProvider={emojiProvider} emojiId={grinningFace} onClick={onClick} />
			<EmojiButton
				emojiProvider={emojiProvider}
				emojiId={thumbsUp}
				onClick={onClick}
				hoverableReactionPickerSelectorEmoji
			/>
		</Inline>
	</IntlProvider>
);
