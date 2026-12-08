import React from 'react';

import { IntlProvider } from 'react-intl';

import { ReactionsDialog } from '../../components/ReactionsDialog';
import { emojiProvider } from './reaction-fixture-data';

export const EmptyReactionsDialog = (): React.JSX.Element => (
	<IntlProvider locale="en">
		<ReactionsDialog
			emojiProvider={emojiProvider}
			handleCloseReactionsDialog={() => {}}
			reactions={[]}
			selectedEmojiId=""
		/>
	</IntlProvider>
);
