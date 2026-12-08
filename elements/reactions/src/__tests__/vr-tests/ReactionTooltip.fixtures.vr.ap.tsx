import React from 'react';

import { IntlProvider } from 'react-intl';

import Button from '@atlaskit/button/default/button';

import { ReactionTooltip } from '../../components/ReactionTooltip';
import { reactions } from './reaction-fixture-data';

const dismissTooltip = () => {};

export const WideReactionTooltip = (): React.JSX.Element => (
	<IntlProvider locale="en">
		<ReactionTooltip
			allowUserDialog
			dismissTooltip={dismissTooltip}
			emojiName="Grinning face"
			handleOpenReactionsDialog={() => {}}
			maxReactions={2}
			reaction={{
				...reactions[0],
				count: 4,
				users: [
					...(reactions[0].users ?? []),
					{ id: 'sam', displayName: 'Sam Flores' },
					{ id: 'jules', displayName: 'Jules Li' },
				],
			}}
			wideTooltip
		>
			<Button>Show reactors</Button>
		</ReactionTooltip>
	</IntlProvider>
);
