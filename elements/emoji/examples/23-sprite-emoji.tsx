import React from 'react';

import { IntlProvider } from 'react-intl';

import { getEmojiRepository } from '@atlaskit/util-data-test/get-emoji-repository';

import type { EmojiDescription } from '../src';
import { Emoji } from '../src/element';

const emojiService = getEmojiRepository();

export const RenderSpriteEmojis = (): React.JSX.Element => {
	const handshakeEmoji = emojiService.findByShortName(':handshake:') as EmojiDescription;

	return <Emoji emoji={handshakeEmoji} showTooltip fitToHeight={24} />;
};

export default function Example(): React.JSX.Element {
	return (
		<IntlProvider locale="en">
			<RenderSpriteEmojis />
		</IntlProvider>
	);
}
