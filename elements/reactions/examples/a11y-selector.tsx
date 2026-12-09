import React, { useState } from 'react';

import { IntlProvider } from 'react-intl';

import { Selector } from '../src/components/Selector';
import { emojiProvider, grinningFace, thumbsUp } from './utils/accessibility-reactions';

export default function AccessibilityExample(): React.JSX.Element {
	const [selectedEmoji, setSelectedEmoji] = useState<string>();

	return (
		<IntlProvider locale="en">
			<Selector
				emojiProvider={emojiProvider}
				onSelection={(emoji) => setSelectedEmoji(emoji.shortName)}
				pickerQuickReactionEmojiIds={[grinningFace, thumbsUp]}
				showMore
			/>
			{selectedEmoji && <output>{selectedEmoji}</output>}
		</IntlProvider>
	);
}
