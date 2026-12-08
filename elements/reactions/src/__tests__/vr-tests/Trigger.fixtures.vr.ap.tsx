import React from 'react';

import { IntlProvider } from 'react-intl';

import { Inline } from '@atlaskit/primitives/compiled/inline';

import { Trigger } from '../../components/Trigger';

export const TriggerStates = (): React.JSX.Element => (
	<IntlProvider locale="en">
		<Inline space="space.100">
			<Trigger tooltipContent="Add a reaction" showAddReactionText />
			<Trigger tooltipContent="Add a reaction" disabled />
			<Trigger tooltipContent="Add a reaction" miniMode />
			<Trigger tooltipContent="Add a reaction" subtleReactionsSummaryAndPicker />
			<Trigger tooltipContent="Add a reaction" emojiPickerSize="small" showOpaqueBackground />
		</Inline>
	</IntlProvider>
);
