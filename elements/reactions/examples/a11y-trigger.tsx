import React from 'react';

import { IntlProvider } from 'react-intl';

import Button from '@atlaskit/button/default/button';

import { Trigger } from '../src/components/Trigger';

export default function AccessibilityExample(): React.JSX.Element {
	return (
		<IntlProvider locale="en">
			<Trigger tooltipContent="Add reaction" showAddReactionText />
			<Trigger
				tooltipContent="Unavailable reaction"
				reactionPickerTriggerText="Unavailable reaction"
				showAddReactionText
				disabled
			/>
			<Button>After reactions</Button>
		</IntlProvider>
	);
}
