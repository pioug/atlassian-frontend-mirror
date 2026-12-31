import React from 'react';

import { screen, within, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { flushPromises } from '@atlaskit/editor-test-helpers/e2e-helpers';
import type { EmojiProvider } from '@atlaskit/emoji/types';
import { getEmojiResource } from '@atlaskit/util-data-test/get-emoji-resource';
import { skipAutoA11yFile } from '@atlassian/a11y-jest-testing/skip-file-decorator';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { itemAt } from '../__tests__/_required';
import { renderWithIntl } from '../__tests__/_testing-library';
import { ReactionsDialog, type ReactionsDialogProps } from './ReactionsDialog';

// This file exposes one or more accessibility violations. Testing is currently skipped but violations need to
// be fixed in a timely manner or result in escalation. Once all violations have been fixed, you can remove
// the next line and associated import. For more information, see go/afm-a11y-tooling:jest
skipAutoA11yFile();

// non default emojis can cause test failures
const emojiIds = [
	'1f6bf', //:shower:
	'1f6c1', //:bathtub:
	'1f44d', //:thumbsup:
	'2764',
	'1f9fd', //:sponge:
	'1f9fa',
	'1f9fb',
	'1f9fc',
	'1f525', //:fire
	'1f9f4',
];

const reactionsData = emojiIds.map((item, index) => {
	return {
		ari: `ari:cloud:owner:demo-cloud-id:item/${index + 1}`,
		containerAri: `ari:cloud:owner:demo-cloud-id:container/${index + 1}`,
		emojiId: item,
		count: 10,
		reacted: false,
		users: [
			{
				id: 'test-0',
				displayName: 'Bette Davis-test',
				accountId: 'test0',
				profilePicture: { path: 'path0' },
			},
			{
				id: 'test-1',
				displayName: 'Harper Lee-test',
				accountId: 'test1',
				profilePicture: { path: 'path1' },
			},
			// out of order to assert alphabetical ordering
			{
				id: 'test-4',
				displayName: 'Zebra Zebra-test',
				accountId: 'test4',
				profilePicture: { path: 'path4' },
			},
			{
				id: 'test-2',
				displayName: 'Ada Lovelace-test',
				accountId: 'test2',
				profilePicture: { path: 'path2' },
			},
			{
				id: 'test-3',
				displayName: 'Lucy Liu-test',
				accountId: 'test3',
				profilePicture: { path: 'path3' },
			},
		],
	};
});

const truncatedReactionsData = emojiIds.slice(0, 8).map((item, index) => {
	return {
		ari: `ari:cloud:owner:demo-cloud-id:item/${index + 1}`,
		containerAri: `ari:cloud:owner:demo-cloud-id:container/${index + 1}`,
		emojiId: item,
		count: 10,
		reacted: false,
		users: [
			{
				id: 'test-0',
				displayName: 'Bette Davis-test',
				accountId: 'test0',
				profilePicture: { path: 'path0' },
			},
			{
				id: 'test-1',
				displayName: 'Harper Lee-test',
				profilePicture: { path: 'path1' },
			},
		],
	};
});

const mockHandleCloseReactionsDialog = jest.fn();
const mockHandlePaginationChange = jest.fn();

const { findByText, findByRole, queryAllByText, queryAllByRole } = screen;

const dialog = (extraProps: Partial<ReactionsDialogProps> = {}) => (
	<ReactionsDialog
		reactions={reactionsData}
		emojiProvider={getEmojiResource() as Promise<EmojiProvider>}
		handleCloseReactionsDialog={mockHandleCloseReactionsDialog}
		handlePaginationChange={mockHandlePaginationChange}
		selectedEmojiId="1f6bf"
		{...extraProps}
	/>
);

const renderReactionsDialog = async (extraProps: Partial<ReactionsDialogProps> = {}) => {
	const { rerender } = renderWithIntl(dialog(extraProps));
	await act(async () => {
		await flushPromises();
	});
	return {
		// The selected reaction is a prop, so selecting another one is a re-render from the parent.
		selectReaction: async (selectedEmojiId: string) => {
			rerender(dialog({ ...extraProps, selectedEmojiId }));
			await act(async () => {
				await flushPromises();
			});
		},
	};
};

it('exposes the named modal and its pagination to keyboard users', async () => {
	const user = userEvent.setup();
	const handleCloseReactionsDialog = jest.fn();
	await renderReactionsDialog({ handleCloseReactionsDialog });
	const dialog = screen.getByRole('dialog', { name: '100 total reactions' });
	const nextPage = within(dialog).getByRole('button', { name: 'Right Navigate' });

	expect(nextPage).toBeEnabled();
	// Pagination buttons are embedded in the tablist, which only permits tabs.
	await expect(document.body).toBeAccessible({ violationCount: 1 });
	nextPage.focus();
	await user.keyboard('{Enter}');
	expect(within(dialog).getByRole('button', { name: 'Left Navigate' })).toBeVisible();
	// The last page still places its Previous button inside the tablist.
	await expect(document.body).toBeAccessible({ violationCount: 1 });

	await user.keyboard('{Escape}');
	expect(handleCloseReactionsDialog).toHaveBeenCalledTimes(1);
});

it('should display reactions count', async () => {
	await renderReactionsDialog({ reactions: reactionsData.slice(0, 5) });

	const totalCommentCount = await findByText('50 total reactions');
	expect(totalCommentCount).toBeTruthy();
});

it('should display a list of reaction tabs', async () => {
	await renderReactionsDialog({ reactions: reactionsData.slice(0, 5) });

	const reactionsList = await findByRole('tablist');
	expect(reactionsList).toBeDefined();

	const elements = queryAllByRole('tab');
	expect(elements).toHaveLength(5);

	expect(elements[0]?.id).toBe('reactions-dialog-tabs-0');
	expect(elements[1]?.id).toBe('reactions-dialog-tabs-1');
	expect(elements[2]?.id).toBe('reactions-dialog-tabs-2');
	expect(elements[3]?.id).toBe('reactions-dialog-tabs-3');
	expect(elements[4]?.id).toBe('reactions-dialog-tabs-4');
});

it('should display an emoji and count for each tab in the reaction list', async () => {
	await renderReactionsDialog();

	const reactionsList = await findByRole('tablist');
	expect(reactionsList).toBeDefined();

	const elements = queryAllByRole('tab');

	// check two elements
	expect(
		within(itemAt(elements, 0)).getByRole('img', { name: 'Change emoji, currently shower' }),
	).toBeDefined();
	expect(within(itemAt(elements, 0)).getByText('10')).toBeDefined();

	expect(
		within(itemAt(elements, 1)).getByRole('img', { name: 'Change emoji, currently bathtub' }),
	).toBeDefined();
	expect(within(itemAt(elements, 1)).getByText('10')).toBeDefined();
});

it('should alphabetically sort users for the selected reaction', async () => {
	await renderReactionsDialog();

	const names = queryAllByText(/\w*\s\w*-test/);

	expect(names).toHaveLength(5);
	expect(names[0]?.textContent).toBe('Ada Lovelace-test');
	expect(names[1]?.textContent).toBe('Bette Davis-test');
	expect(names[2]?.textContent).toBe('Harper Lee-test');
	expect(names[3]?.textContent).toBe('Lucy Liu-test');
	expect(names[4]?.textContent).toBe('Zebra Zebra-test');
});

it('shows the agent and person names in the reaction dialog', async () => {
	await renderReactionsDialog({
		reactions: [
			{
				...itemAt(reactionsData, 0),
				users: [
					{ id: 'agent-1', displayName: 'Leon Zolati', agent: { name: 'Bing Bong Bot' } },
					{ id: 'person-1', displayName: 'Joshua Dubar' },
				],
			},
		],
	});

	expect(await findByText('Bing Bong Bot with Leon Zolati')).toBeInTheDocument();
	expect(await findByText('Joshua Dubar')).toBeInTheDocument();
});

it('should fire handleSelectReaction when a reaction is selected', async () => {
	const user = userEvent.setup();
	const spy = jest.fn();
	await renderReactionsDialog({
		selectedEmojiId: '1f6bf',
		handleSelectReaction: spy,
	});

	const reactionsList = await findByRole('tablist');
	expect(reactionsList).toBeDefined();

	const elements = queryAllByRole('tab');

	await user.click(itemAt(elements, 1));

	expect(spy).toHaveBeenCalled();
});

it('should display a maximum of eight emojis per page', async () => {
	await renderReactionsDialog({});

	const reactionsList = await findByRole('tablist');
	expect(reactionsList).toBeDefined();

	const tabs = queryAllByRole('tab');
	expect(tabs).toHaveLength(8);
});

it('should render the correct number of pages for emojis', async () => {
	await renderReactionsDialog({});

	const reactionsList = await findByRole('tablist');
	expect(reactionsList).toBeDefined();

	const rightNavigateButton = screen.getByRole('button', { name: /right navigate/i });

	await userEvent.click(rightNavigateButton);

	const tabs = queryAllByRole('tab');
	// 10 items in reactionsData minus 8 from the first page
	expect(tabs).toHaveLength(2);
});

it('should not show left navigation button on the first page', async () => {
	await renderReactionsDialog({});

	const reactionsList = await findByRole('tablist');
	expect(reactionsList).toBeDefined();

	expect(screen.queryByRole('button', { name: /left navigate/i })).not.toBeInTheDocument();

	const rightNavigateButton = screen.getByRole('button', { name: /right navigate/i });
	expect(rightNavigateButton).toBeInTheDocument();
});

it('should not show right navigation button on the last page', async () => {
	await renderReactionsDialog({});

	const reactionsList = await findByRole('tablist');
	expect(reactionsList).toBeDefined();

	const rightNavigateButton = screen.getByRole('button', { name: /right navigate/i });
	expect(rightNavigateButton).toBeInTheDocument();

	await userEvent.click(rightNavigateButton);

	const leftNavigateButton = screen.getByRole('button', { name: /left navigate/i });
	expect(leftNavigateButton).toBeInTheDocument();

	expect(screen.queryByRole('button', { name: /right navigate/i })).not.toBeInTheDocument();
});

it('should not render nagivation buttons if there is only one page', async () => {
	await renderReactionsDialog({ reactions: truncatedReactionsData });

	const reactionsList = await findByRole('tablist');
	expect(reactionsList).toBeDefined();

	expect(screen.queryByRole('button', { name: /left navigate/i })).not.toBeInTheDocument();
	expect(screen.queryByRole('button', { name: /right navigate/i })).not.toBeInTheDocument();
	await expect(document.body).toBeAccessible();
});

it('should render the first emoji after navigating to a new page', async () => {
	const spy = jest.fn();
	await renderReactionsDialog({
		handlePaginationChange: spy,
		// 9th emoji in reactionsData - :fire:
		// handlePaginationChange updates selectedEmojiId but we have to pass it as a prop for the test
		selectedEmojiId: '1f525',
	});

	const reactionsList = await findByRole('tablist');
	expect(reactionsList).toBeDefined();

	const rightNavigateButton = screen.getByRole('button', { name: /right navigate/i });
	await userEvent.click(rightNavigateButton);

	// currently on second page, with a max of 2 pages
	expect(spy).toHaveBeenCalledWith('1f525', 2, 2);
});

it('should render user profile card', async () => {
	await renderReactionsDialog({
		// the actual component handles the over hover interaction
		ProfileCardWrapper: () => <div>ProfileCard</div>,
		selectedEmojiId: '1f6bf',
	});

	const reactionsList = await findByRole('tablist');
	expect(reactionsList).toBeDefined();

	const profileCards = await screen.findAllByText('ProfileCard');
	expect(profileCards).toHaveLength(5);
});

it('renders agent and person avatars while keeping human profile cards', async () => {
	const reactions = reactionsData.map((reaction) => ({
		...reaction,
		users: reaction.users.map((user) => {
			if (user.id !== 'test-0') {
				return user;
			}
			return {
				...user,
				agent: {
					name: 'Studio Agent',
					avatarUrl: '/agent.png',
					identityAccountId: 'agent0',
				},
			};
		}),
	}));
	await renderReactionsDialog({
		reactions,
		ProfileCardWrapper: ({ children }) => (
			<div>
				ProfileCard
				{children}
			</div>
		),
	});

	expect(await screen.findByText('Studio Agent with Bette Davis-test')).toBeInTheDocument();
	expect(screen.getByTestId('agent-profile')).toHaveAttribute('aria-labelledby');
	expect(screen.getByTestId('agent-person-profile')).toHaveAttribute('aria-labelledby');
	expect(screen.getAllByText('ProfileCard')).toHaveLength(6);
});

it('should not render profile card there is no profile card wrapper', async () => {
	await renderReactionsDialog({});

	const reactionsList = await findByRole('tablist');
	expect(reactionsList).toBeDefined();

	const profileCards = screen.queryByText('ProfileCard');
	expect(profileCards).not.toBeInTheDocument();
});

it('should not render profile card for users that are missing an account id', async () => {
	await renderReactionsDialog({
		reactions: truncatedReactionsData,
		ProfileCardWrapper: () => <div>ProfileCard</div>,
		selectedEmojiId: '1f6bf',
	});

	const reactionsList = await findByRole('tablist');
	expect(reactionsList).toBeDefined();

	const profileCards = screen.queryAllByText('ProfileCard');
	expect(profileCards).toHaveLength(1);
});

it('fills the agent description with a skeleton while the full label loads', async () => {
	const firstReaction = itemAt(reactionsData, 0);
	await renderReactionsDialog({
		reactions: [
			{
				...firstReaction,
				users: [
					{
						...itemAt(firstReaction.users, 0),
						agent: { name: 'External agent', isLoading: true },
					},
				],
			},
		],
	});
	const status = screen.getByRole('status', { name: 'Loading...' });
	expect(status.parentElement?.parentElement).toHaveCompiledCss({
		flexGrow: '1',
		minWidth: '0',
		flexDirection: 'column',
	});
	expect(screen.queryByText(/with Bette Davis-test/)).not.toBeInTheDocument();
});

describe('tab panels', () => {
	// One reactor per reaction, so whatever the panel renders names the tab it belongs to.
	const reactions = reactionsData.slice(0, 3).map((reaction, index) => ({
		...reaction,
		users: [{ id: `user-${index}`, displayName: `Reactor ${index}`, accountId: `account${index}` }],
	}));

	it('gives the selected tab a panel of its own when the fix is enabled', async () => {
		passGate('platform_ally_emoji_fixes_various_2');
		// The second reaction on the page, which Tabs had no panel to match.
		await renderReactionsDialog({ reactions, selectedEmojiId: '1f6c1' });

		const selectedTab = itemAt(queryAllByRole('tab'), 1);
		expect(selectedTab).toHaveAttribute('aria-selected', 'true');

		const panel = await findByRole('tabpanel');
		expect(selectedTab).toHaveAttribute('aria-controls', panel.id);
		expect(panel).toHaveAttribute('aria-labelledby', selectedTab.id);
		expect(within(panel).getByText('Reactor 1')).toBeVisible();
		// The unselected tabs keep no panel in the document.
		expect(queryAllByRole('tabpanel')).toHaveLength(1);

		await expect(document.body).toBeAccessible();
	});

	it('moves the panel to the newly selected tab when the fix is enabled', async () => {
		passGate('platform_ally_emoji_fixes_various_2');
		const { selectReaction } = await renderReactionsDialog({ reactions });

		await selectReaction('1f6c1');

		const selectedTab = itemAt(queryAllByRole('tab'), 1);
		const panel = await findByRole('tabpanel');
		expect(selectedTab).toHaveAttribute('aria-controls', panel.id);
		// Without the fix the first tab's panel stayed behind, labelled by the wrong tab.
		expect(panel).toHaveAttribute('aria-labelledby', selectedTab.id);
		expect(within(panel).getByText('Reactor 1')).toBeVisible();
		expect(queryAllByRole('tabpanel')).toHaveLength(1);

		await expect(document.body).toBeAccessible();
	});

	it('leaves the selected tab without a panel when the fix is disabled', async () => {
		failGate('platform_ally_emoji_fixes_various_2');
		await renderReactionsDialog({ reactions, selectedEmojiId: '1f6c1' });

		expect(itemAt(queryAllByRole('tab'), 1)).toHaveAttribute('aria-selected', 'true');
		expect(screen.queryByRole('tabpanel')).not.toBeInTheDocument();
		// The single body only matches the first tab, so the reactors never render.
		expect(screen.queryByText('Reactor 1')).not.toBeInTheDocument();
	});
});

it('renders a zero count and no tabs or navigation when reactions are empty', async () => {
	await renderReactionsDialog({ reactions: [] });

	expect(screen.getByText('0 total reactions')).toBeVisible();
	await expect(document.body).toBeAccessible();
	expect(screen.queryByRole('tab')).not.toBeInTheDocument();
	expect(screen.queryByRole('tabpanel')).not.toBeInTheDocument();
	expect(screen.queryByRole('button', { name: 'Left Navigate' })).not.toBeInTheDocument();
	expect(screen.queryByRole('button', { name: 'Right Navigate' })).not.toBeInTheDocument();
});
