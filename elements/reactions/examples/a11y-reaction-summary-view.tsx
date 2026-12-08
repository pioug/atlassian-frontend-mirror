import React from 'react';

import { IntlProvider } from 'react-intl';

import { ReactionSummaryView } from '../src/components/ReactionSummaryView';
import { emojiProvider, reactions } from './utils/accessibility-reactions';

export default function AccessibilityExample(): React.JSX.Element {
	return (
		<IntlProvider locale="en">
			<ReactionSummaryView
				emojiProvider={emojiProvider}
				reactions={reactions}
				onReactionClick={() => {}}
				onSelection={() => {}}
				tooltipContent="See reactions"
			/>
		</IntlProvider>
	);
}
