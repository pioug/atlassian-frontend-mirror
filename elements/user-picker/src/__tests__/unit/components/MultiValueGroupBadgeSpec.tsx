import React from 'react';

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IntlProvider } from 'react-intl';

import { passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { UserPicker } from '../../../components/UserPicker';
import type { Group } from '../../../types';

const adminGroup: Group = {
	id: 'group-id',
	name: 'Site admins',
	type: 'group',
};

const renderSelectedGroup = (includeTeamsUpdates: boolean, isDisabled = false) => {
	passGate('platform-dst-lozenge-tag-badge-visual-uplifts');
	passGate('platform-user-picker-a11y-55798-single-tab-stop');
	const group = { ...adminGroup, includeTeamsUpdates };
	render(
		<IntlProvider locale="en">
			<UserPicker
				fieldId="groups"
				ariaLabel="Groups"
				isMulti
				defaultValue={[group]}
				options={[group]}
				isDisabled={isDisabled}
			/>
		</IntlProvider>,
	);
};

it('keeps the verified badge beside the selected group until it is removed', async () => {
	const user = userEvent.setup();
	renderSelectedGroup(true);

	expect(screen.getByText(adminGroup.name)).toBeInTheDocument();
	expect(await screen.findByRole('img', { name: 'Verified' })).toBeInTheDocument();
	const remove = screen.getByRole('button', { name: 'Remove Site admins' });
	expect(remove).toHaveAttribute('tabindex', '-1');
	await user.click(remove);
	expect(screen.queryByRole('img', { name: 'Verified' })).not.toBeInTheDocument();
});

it('keeps the verified badge visible when group removal is disabled', async () => {
	renderSelectedGroup(true, true);

	expect(await screen.findByRole('img', { name: 'Verified' })).toBeInTheDocument();
	expect(screen.queryByRole('button', { name: 'Remove Site admins' })).not.toBeInTheDocument();
});

it('omits the verified badge when group updates are disabled', async () => {
	renderSelectedGroup(false);

	expect(await screen.findByText(adminGroup.name)).toBeInTheDocument();
	expect(screen.queryByRole('img', { name: 'Verified' })).not.toBeInTheDocument();
});
