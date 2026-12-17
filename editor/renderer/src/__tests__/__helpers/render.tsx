import React from 'react';

import type { RenderResult } from '@testing-library/react';
import { IntlProvider } from 'react-intl';

import { render } from '@atlassian/testing-library/testing-library/react';

export const renderWithIntl = (component: React.ReactNode): RenderResult => {
	return render(<IntlProvider locale="en">{component}</IntlProvider>);
};
