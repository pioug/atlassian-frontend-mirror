import React, { useState } from 'react';

import { IntlProvider } from 'react-intl';

import { ReactionPicker } from '../src/components/ReactionPicker';
import { emojiProvider, grinningFace, thumbsUp } from './utils/accessibility-reactions';

export default function AccessibilityExample(): React.JSX.Element {
	const [selection, setSelection] = useState<string>();

	return (
		<IntlProvider locale="en">
			<ReactionPicker
				emojiProvider={emojiProvider}
				onSelection={setSelection}
				pickerQuickReactionEmojiIds={[thumbsUp, grinningFace]}
				showAddReactionText
				allowAllEmojis
			/>
			{selection && <output>Selected {selection}</output>}
		</IntlProvider>
	);
}
