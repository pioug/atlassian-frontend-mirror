import React from 'react';

import { IntlProvider } from 'react-intl';

import Modal from '@atlaskit/modal-dialog/modal-dialog';
import Tabs from '@atlaskit/tabs/tabs';

import { ReactionsDialogHeader } from '../../components/ReactionsDialogHeader';
import { emojiProvider, reactions } from './reaction-fixture-data';

const onNavigate = () => {};

export const PaginatedDialogHeader = (): React.JSX.Element => (
	<IntlProvider locale="en">
		<Modal onClose={() => {}} testId="dialog-header-modal">
			<Tabs id="dialog-header">
				<ReactionsDialogHeader
					currentPage={2}
					currentReactions={reactions}
					emojiProvider={emojiProvider}
					handleNextPage={onNavigate}
					handlePreviousPage={onNavigate}
					maxPages={3}
					totalReactionsCount={18}
				/>
			</Tabs>
		</Modal>
	</IntlProvider>
);
