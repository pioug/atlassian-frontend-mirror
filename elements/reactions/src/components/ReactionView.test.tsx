import React from 'react';

import { screen, within } from '@testing-library/react';

import Tab from '@atlaskit/tabs/tab';
import TabList from '@atlaskit/tabs/tab-list';
import Tabs from '@atlaskit/tabs/tabs';

import { renderWithIntl } from '../__tests__/_testing-library';
import { type ProfileCardWrapper, type ReactionSummary } from '../types';
import { ReactionView } from './ReactionView';

const reaction: ReactionSummary = {
	ari: 'item',
	containerAri: 'container',
	count: 3,
	emojiId: '1f44d',
	reacted: false,
};

const users = [
	{ id: 'z', displayName: 'Zoe', accountId: 'zoe-account' },
	{ id: 'b', displayName: 'Bea' },
	{ id: 't', displayName: 'Taylor', agent: { name: 'Agent' } },
];

const ProfileWrapper: ProfileCardWrapper = ({ children, userId }) => (
	<div data-testid={`profile-card-${userId}`}>{children}</div>
);

it.each([undefined, null, []])(
	'shows a spinner for an unavailable user list (%j)',
	async (reactionUsers) => {
		const { container } = renderWithIntl(
			<Tabs id="reactions">
				<TabList>
					<Tab>Thumbs up</Tab>
				</TabList>
				<ReactionView reaction={{ ...reaction, users: reactionUsers }} />
			</Tabs>,
		);

		expect(screen.getByTestId('spinner-wrapper')).toBeInTheDocument();
		expect(screen.queryByRole('list')).not.toBeInTheDocument();
		await expect(container).toBeAccessible();
	},
);

it('sorts by the displayed agent or person name without mutating the reaction users', async () => {
	const { container } = renderWithIntl(
		<Tabs id="reactions">
			<TabList>
				<Tab>Thumbs up</Tab>
			</TabList>
			<ReactionView reaction={{ ...reaction, users }} ProfileCardWrapper={ProfileWrapper} />
		</Tabs>,
	);

	const rows = screen.getAllByRole('listitem');
	expect(rows).toHaveLength(3);
	// @ts-expect-error - TS2345 - Argument type is not assignable.
	expect(within(rows[0]).getByText('Agent with Taylor')).toBeVisible();
	// @ts-expect-error - TS2345 - Argument type is not assignable.
	expect(within(rows[1]).getByText('Bea')).toBeVisible();
	// @ts-expect-error - TS2345 - Argument type is not assignable.
	expect(within(rows[2]).getByText('Zoe')).toBeVisible();
	expect(users.map((user) => user.id)).toEqual(['z', 'b', 't']);
	// @ts-expect-error - TS2345 - Argument type is not assignable.
	expect(within(rows[0]).getByTestId('agent-profile')).toBeInTheDocument();
	// @ts-expect-error - TS2345 - Argument type is not assignable.
	expect(within(rows[0]).getByTestId('agent-person-profile')).toBeInTheDocument();
	// @ts-expect-error - TS2345 - Argument type is not assignable.
	expect(within(rows[1]).getByTestId('profile')).toBeInTheDocument();
	expect(
		within(screen.getByTestId('profile-card-zoe-account')).getByTestId('profile'),
	).toBeInTheDocument();
	expect(screen.getAllByTestId(/^profile-card-/)).toHaveLength(1);
	await expect(container).toBeAccessible();
});
