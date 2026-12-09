import React from 'react';

import { render, screen } from '@testing-library/react';
import { IntlProvider } from 'react-intl';

import { JiraSearchState } from './index';

describe('JiraSearchState', () => {
	it('reuses the work-item table skeleton for loading', async () => {
		const { container } = render(
			<IntlProvider locale="en">
				<JiraSearchState />
			</IntlProvider>,
		);
		expect(screen.getByTestId('jira-search-table-skeleton')).toBeInTheDocument();
		expect(screen.getAllByTestId('summary-empty-state-skeleton').length).toBeGreaterThan(1);
		expect(screen.getByText('Searching for work items…')).toBeInTheDocument();
		expect(screen.queryByRole('heading')).not.toBeInTheDocument();
		await expect(container).toBeAccessible();
	});
});
