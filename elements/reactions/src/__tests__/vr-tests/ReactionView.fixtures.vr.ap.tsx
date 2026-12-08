import React from 'react';

import { IntlProvider } from 'react-intl';

import { Stack } from '@atlaskit/primitives/compiled/stack';
import Tab from '@atlaskit/tabs/tab';
import TabList from '@atlaskit/tabs/tab-list';
import Tabs from '@atlaskit/tabs/tabs';

import { ReactionView } from '../../components/ReactionView';
import { reactionWithLoadingAgent } from './reaction-fixture-data';

export const ReactionViewStates = (): React.JSX.Element => (
	<IntlProvider locale="en">
		<Stack space="space.150">
			<Tabs id="loaded-reaction">
				<TabList>
					<Tab>Reacted users</Tab>
				</TabList>
				<ReactionView reaction={reactionWithLoadingAgent} />
			</Tabs>
			<Tabs id="loading-reaction">
				<TabList>
					<Tab>Loading reacted users</Tab>
				</TabList>
				<ReactionView reaction={{ ...reactionWithLoadingAgent, users: null }} />
			</Tabs>
		</Stack>
	</IntlProvider>
);
