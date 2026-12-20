import React from 'react';

import { IntlProvider } from 'react-intl';

import Tab from '@atlaskit/tabs/tab';
import TabList from '@atlaskit/tabs/tab-list';
import Tabs from '@atlaskit/tabs/tabs';

import { ReactionView } from '../src/components/ReactionView';
import { reactions } from './utils/accessibility-reactions';

export default function AccessibilityExample(): React.JSX.Element {
	return (
		<IntlProvider locale="en">
			<Tabs id="reaction-view">
				<TabList>
					<Tab>Grinning face reactors</Tab>
				</TabList>
				{/* @ts-expect-error - TS2322 - Type is not assignable. */}
				<ReactionView reaction={reactions[0]} />
			</Tabs>
		</IntlProvider>
	);
}
