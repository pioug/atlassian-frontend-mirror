import React from 'react';

import { IntlProvider } from 'react-intl';

import { Reactions } from '../src/components/Reactions';
import { ReactionStatus } from '../src/types/reaction';
import { emojiProvider, grinningFace, reactions, thumbsUp } from './utils/accessibility-reactions';

export default function AccessibilityExample(): React.JSX.Element {
	return (
		<IntlProvider locale="en">
			<Reactions
				emojiProvider={emojiProvider}
				reactions={reactions}
				status={ReactionStatus.ready}
				loadReaction={() => {}}
				onSelection={() => {}}
				onReactionClick={() => {}}
				pickerQuickReactionEmojiIds={[thumbsUp, grinningFace]}
				showAddReactionText
			/>
		</IntlProvider>
	);
}
