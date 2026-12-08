import React from 'react';

import { IntlProvider } from 'react-intl';

import AddIcon from '@atlaskit/icon/core/add';
import { Inline } from '@atlaskit/primitives/compiled/inline';

import { ReactionSummaryButton } from '../../components/ReactionSummaryButton';
import { emojiProvider, reactions } from './reaction-fixture-data';

const onClick = () => {};

export const ReactionSummaryButtonStates = (): React.JSX.Element => (
	<IntlProvider locale="en">
		<Inline space="space.100">
			<ReactionSummaryButton
				emojiProvider={emojiProvider}
				reactions={reactions}
				onClick={onClick}
			/>
			<ReactionSummaryButton
				emojiProvider={emojiProvider}
				reactions={reactions}
				emojisToShow={1}
				onClick={onClick}
				isOpen
				subtleReactionsSummaryAndPicker
				summaryButtonIconAfter={<AddIcon label="" />}
			/>
		</Inline>
	</IntlProvider>
);
