import React from 'react';

import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { type ProfileCardWrapper, type User } from '../types';
import { AgentReactionAvatar } from './AgentReactionAvatar';

const agent = {
	name: 'Writing agent',
	identityAccountId: 'agent-account',
	avatarUrl: '/agent.png',
};
const user = {
	id: 'person',
	accountId: 'person-account',
	displayName: 'Taylor',
	profilePicture: { path: '/person.png' },
} satisfies User;

const ProfileWrapper: ProfileCardWrapper = ({ children, userId }) => (
	<a href={`/profiles/${userId}`}>{children}</a>
);

it('renders the agent and person using their own avatar images', async () => {
	const { container } = render(<AgentReactionAvatar agent={agent} user={user} />);

	expect(screen.getByTestId('agent-profile--image')).toHaveAttribute('src', '/agent.png');
	expect(screen.getByTestId('agent-person-profile--image')).toHaveAttribute('src', '/person.png');
	expect(screen.queryByRole('link')).not.toBeInTheDocument();
	await expect(container).toBeAccessible();
});

it('keeps both caller-provided profile links reachable by keyboard', async () => {
	const keyboard = userEvent.setup();
	const NamedProfileWrapper: ProfileCardWrapper = ({ children, userId }) => (
		<a
			href={`/profiles/${userId}`}
			aria-label={userId === agent.identityAccountId ? 'Writing agent profile' : 'Taylor profile'}
		>
			{children}
		</a>
	);
	const { container } = render(
		<AgentReactionAvatar agent={agent} user={user} ProfileCardWrapper={NamedProfileWrapper} />,
	);

	await keyboard.tab();
	expect(screen.getByRole('link', { name: 'Writing agent profile' })).toHaveFocus();
	await keyboard.tab();
	expect(screen.getByRole('link', { name: 'Taylor profile' })).toHaveFocus();
	await expect(container).toBeAccessible();
});

it('opens separate profiles for the agent and the person when both accounts are available', () => {
	render(<AgentReactionAvatar agent={agent} user={user} ProfileCardWrapper={ProfileWrapper} />);

	expect(screen.getByTestId('agent-profile').closest('a')).toHaveAttribute(
		'href',
		'/profiles/agent-account',
	);
	expect(screen.getByTestId('agent-person-profile').closest('a')).toHaveAttribute(
		'href',
		'/profiles/person-account',
	);
});

it.each([
	{ agentAccount: undefined, personAccount: user.accountId, avatar: 'agent-person-profile' },
	{ agentAccount: agent.identityAccountId, personAccount: undefined, avatar: 'agent-profile' },
])(
	'wraps only the avatar with an account ID ($avatar)',
	({ agentAccount, personAccount, avatar }) => {
		render(
			<AgentReactionAvatar
				agent={{ ...agent, identityAccountId: agentAccount }}
				user={{ ...user, accountId: personAccount, profilePicture: undefined }}
				ProfileCardWrapper={ProfileWrapper}
			/>,
		);

		expect(within(screen.getByRole('link')).getByTestId(avatar)).toBeInTheDocument();
		expect(screen.getByTestId('agent-person-profile')).toBeInTheDocument();
		expect(screen.getByTestId('agent-profile')).toBeInTheDocument();
	},
);
