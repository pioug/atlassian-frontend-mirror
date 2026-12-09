import React, { useState } from 'react';

import { IntlProvider } from 'react-intl';

import Modal from '@atlaskit/modal-dialog/modal-dialog';
import TabPanel from '@atlaskit/tabs/tab-panel';
import Tabs from '@atlaskit/tabs/tabs';

import { ReactionsDialogHeader } from '../src/components/ReactionsDialogHeader';
import { emojiProvider, reactions } from './utils/accessibility-reactions';

export default function AccessibilityExample(): React.JSX.Element {
	const [page, setPage] = useState(2);

	return (
		<IntlProvider locale="en">
			<Modal onClose={() => {}}>
				<Tabs id="reaction-dialog-header">
					<ReactionsDialogHeader
						currentPage={page}
						currentReactions={reactions}
						emojiProvider={emojiProvider}
						handleNextPage={() => setPage(page + 1)}
						handlePreviousPage={() => setPage(page - 1)}
						maxPages={3}
						totalReactionsCount={10}
					/>
					<TabPanel>Reactors for grinning face</TabPanel>
					<TabPanel>Reactors for thumbs up</TabPanel>
				</Tabs>
			</Modal>
		</IntlProvider>
	);
}
