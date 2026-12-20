import React from 'react';

import { IntlProvider } from 'react-intl';

import Tab from '@atlaskit/tabs/tab';
import TabList from '@atlaskit/tabs/tab-list';
import Tabs from '@atlaskit/tabs/tabs';

import { ReactionsList } from '../src/components/ReactionsList';
import { reactions } from './utils/accessibility-reactions';

export default function AccessibilityExample(): React.JSX.Element {
	return (
		<IntlProvider locale="en">
			<Tabs id="reaction-list">
				<TabList>
					<Tab>Grinning face</Tab>
					<Tab>Thumbs up</Tab>
				</TabList>
				{/* @ts-expect-error - TS2532 - Object is possibly undefined. */}
				<ReactionsList reactions={reactions} selectedEmojiId={reactions[0].emojiId} />
			</Tabs>
		</IntlProvider>
	);
}
