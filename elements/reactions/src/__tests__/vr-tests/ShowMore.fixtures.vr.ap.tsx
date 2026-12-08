import React from 'react';

import { IntlProvider } from 'react-intl';

import { ShowMore } from '../../components/ShowMore';

export const ShowMoreStates = (): React.JSX.Element => (
	<IntlProvider locale="en">
		<ShowMore />
	</IntlProvider>
);
