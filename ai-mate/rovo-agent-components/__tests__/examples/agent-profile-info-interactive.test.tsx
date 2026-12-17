import React from 'react';

import { render } from '@atlassian/testing-library/render';
import { screen } from '@atlassian/testing-library/screen';
import { userEvent } from '@atlassian/testing-library/user-event';

import AgentProfileInfoExample from '../../examples/09-agent-profile-info-interactive';

describe('AgentProfileInfo catalogue example', () => {
	it('updates the star button and count when starring and unstarring', async () => {
		const user = userEvent.setup();
		render(<AgentProfileInfoExample />);

		expect(screen.getByRole('link', { name: /Product Operations/ })).toHaveAttribute(
			'href',
			'https://example.com/teams/product-operations',
		);
		expect(screen.getByText('24 users')).toBeInTheDocument();
		await user.click(screen.getByRole('button', { name: 'Add Release planner to favourites' }));

		expect(
			screen.getByRole('button', { name: 'Remove Release planner from favourites' }),
		).toBeInTheDocument();
		expect(screen.getByText('25 users')).toBeInTheDocument();
		expect(screen.queryByText('24 users')).not.toBeInTheDocument();

		await user.click(
			screen.getByRole('button', { name: 'Remove Release planner from favourites' }),
		);

		expect(
			screen.getByRole('button', { name: 'Add Release planner to favourites' }),
		).toBeInTheDocument();
		expect(screen.getByText('24 users')).toBeInTheDocument();
		expect(screen.queryByText('25 users')).not.toBeInTheDocument();
	});
});
