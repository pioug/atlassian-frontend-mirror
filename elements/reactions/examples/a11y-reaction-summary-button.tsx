import React, { useState } from 'react';

import { IntlProvider } from 'react-intl';

import { ReactionSummaryButton } from '../src/components/ReactionSummaryButton';
import { emojiProvider, reactions } from './utils/accessibility-reactions';

export default function AccessibilityExample(): React.JSX.Element {
	const [isOpen, setIsOpen] = useState(false);

	return (
		<IntlProvider locale="en">
			<ReactionSummaryButton
				emojiProvider={emojiProvider}
				reactions={reactions}
				isOpen={isOpen}
				onClick={() => setIsOpen(!isOpen)}
			/>
			{isOpen && <p>Reaction summary opened</p>}
		</IntlProvider>
	);
}
