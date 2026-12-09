import React from 'react';

import { IntlProvider } from 'react-intl';

import { Reaction, ReactionPicker } from '../src/components';
import { emojiProvider, reactions, thumbsUp } from './utils/accessibility-reactions';

export default function AccessibilityExample(): React.JSX.Element {
	return (
		<IntlProvider locale="en">
			<Reaction emojiProvider={emojiProvider} reaction={reactions[1]} onClick={() => {}} />
			<ReactionPicker
				emojiProvider={emojiProvider}
				onSelection={() => {}}
				pickerQuickReactionEmojiIds={[thumbsUp]}
				showAddReactionText
			/>
		</IntlProvider>
	);
}
