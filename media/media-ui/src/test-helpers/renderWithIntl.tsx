import React from 'react';

import { render, type RenderResult } from '@testing-library/react'; // oxlint-disable-line import-extra/no-extraneous-dependencies
import { IntlProvider } from 'react-intl';

export const renderWithIntl = (component: React.ReactNode): RenderResult => {
	return render(<IntlProvider locale="en">{component}</IntlProvider>);
};
