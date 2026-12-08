import React from 'react';

import { IntlProvider } from 'react-intl';

import { ReactionsDialogTrigger } from '../../components/ReactionsDialogTrigger';

export const ReactionsDialogTriggerStates = (): React.JSX.Element => (
	<IntlProvider locale="en">
		<ReactionsDialogTrigger onClick={() => {}} />
	</IntlProvider>
);
