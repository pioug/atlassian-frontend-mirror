import React from 'react';

import { IntlProvider } from 'react-intl';

import Tab from '@atlaskit/tabs/tab';
import TabList from '@atlaskit/tabs/tab-list';
import Tabs from '@atlaskit/tabs/tabs';

import { ReactionsList } from '../../components/ReactionsList';
import { reactionWithLoadingAgent, reactions } from './reaction-fixture-data';

export const ReactionsListStates = (): React.JSX.Element => (
	<IntlProvider locale="en">
		<Tabs id="reaction-list">
			<TabList>
				<Tab>Selected reaction</Tab>
			</TabList>
			<ReactionsList
				// @ts-expect-error - TS2322 - Type is not assignable.
				reactions={[reactions[1], reactionWithLoadingAgent]}
				selectedEmojiId={reactionWithLoadingAgent.emojiId}
			/>
		</Tabs>
	</IntlProvider>
);
