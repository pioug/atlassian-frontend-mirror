import React from 'react';

import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { mockReactDomWarningGlobal, renderWithIntl } from '../__tests__/_testing-library';
import { TOOLTIP_USERS_LIMIT } from '../shared/constants';
import { type ReactionSummary } from '../types';
import { ReactionTooltip, RENDER_REACTIONTOOLTIP_TESTID } from './ReactionTooltip';

describe('@atlaskit/reactions/components/ReactionTooltip', () => {
	mockReactDomWarningGlobal();

	/**
	 * Demo reaction object with 7 users selecting it
	 */
	const demoReaction: ReactionSummary = {
		ari: 'reaction-id',
		containerAri: 'conteiner-id',
		emojiId: 'emoji-id',
		count: 10,
		reacted: false,
		users: [
			{
				id: 'user-1',
				displayName: 'User 1',
			},
			{
				id: 'user-2',
				displayName: 'User 2',
			},
			{
				id: 'user-3',
				displayName: 'User 3',
			},
			{
				id: 'user-4',
				displayName: 'User 4',
			},
			{
				id: 'user-5',
				displayName: 'User 5',
			},
			{
				id: 'user-6',
				displayName: 'User 6',
			},
			{
				id: 'user-7',
				displayName: 'User 7',
			},
		],
	};

	const RENDER_CONTENT_TESTID = 'test';

	const renderReactionTooltip = ({
		reactionSummary = demoReaction,
		emojiName = 'emoji name',
		maxReactions = 5,
		dismissTooltip = () => {},
		handleOpenReactionsDialog = () => {},
		allowUserDialog = false,
		wideTooltip = false,
		isEnabled = true,
	}) =>
		renderWithIntl(
			<ReactionTooltip
				reaction={reactionSummary}
				emojiName={emojiName}
				maxReactions={maxReactions}
				handleOpenReactionsDialog={handleOpenReactionsDialog}
				dismissTooltip={dismissTooltip}
				allowUserDialog={allowUserDialog}
				wideTooltip={wideTooltip}
				isEnabled={isEnabled}
			>
				<div id="content" data-testid={RENDER_CONTENT_TESTID}>
					content
				</div>
			</ReactionTooltip>,
		);

	it('opens from keyboard focus on a named reaction and dismisses on Escape', async () => {
		const user = userEvent.setup();
		renderWithIntl(
			<ReactionTooltip
				reaction={demoReaction}
				emojiName="Thumbs up"
				maxReactions={5}
				handleOpenReactionsDialog={jest.fn()}
				dismissTooltip={jest.fn()}
			>
				<button type="button">Thumbs up reaction</button>
			</ReactionTooltip>,
		);
		const reaction = screen.getByRole('button', { name: 'Thumbs up reaction' });
		expect(screen.queryByRole('tooltip')).toBeNull();
		await expect(document.body).toBeAccessible();

		await user.tab();
		expect(reaction).toHaveFocus();
		expect(await screen.findByRole('tooltip')).toHaveTextContent('User 1');
		await expect(document.body).toBeAccessible();

		await user.keyboard('{Escape}');
		await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument());
		expect(reaction).toHaveFocus();
	});

	it('shows only a full-width skeleton beside a longer hydrated entry', async () => {
		passGate('platform_reactions_agent_name_skeleton');
		renderReactionTooltip({
			wideTooltip: true,
			reactionSummary: {
				...demoReaction,
				users: [
					{
						id: 'pending',
						displayName: 'Pending person',
						agent: { name: 'External agent', isLoading: true },
					},
					{ id: 'loaded', displayName: 'Another person', agent: { name: 'Readiness Checker' } },
				],
			},
		});
		await userEvent.hover(screen.getByTestId(RENDER_CONTENT_TESTID));
		const tooltip = within(await screen.findByRole('tooltip'));
		expect(tooltip.getByText('Readiness Checker with Another person')).toBeInTheDocument();
		expect(tooltip.getByTestId('agent-name-skeleton')).toHaveStyle({ width: '100%' });
		expect(tooltip.queryByText(/Pending person/)).not.toBeInTheDocument();
	});

	it('should render tooltip', async () => {
		const user = userEvent.setup();
		renderReactionTooltip({});

		const item = await screen.findByTestId(RENDER_CONTENT_TESTID);

		// launch the hover over the tooltip to retrieve its content
		const tooltipContainer = await screen.findByTestId(
			`${RENDER_REACTIONTOOLTIP_TESTID}--container`,
		);
		expect(tooltipContainer).toBeInTheDocument();
		// hover over the tooltip
		await user.hover(item);

		const usersListWrapper = await screen.findByRole('tooltip');
		expect(usersListWrapper).toBeInTheDocument();
		expect(usersListWrapper).toHaveAttribute('data-placement', 'bottom');

		const items = usersListWrapper.querySelectorAll('li');
		expect(items.length).toEqual(TOOLTIP_USERS_LIMIT + 2);
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		expect(items[0].textContent).toEqual('emoji name');
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		expect(items[1].textContent).toEqual('User 1');
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		expect(items[2].textContent).toEqual('User 2');
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		expect(items[3].textContent).toEqual('User 3');
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		expect(items[4].textContent).toEqual('User 4');
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		expect(items[5].textContent).toEqual('User 5');
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		expect(items[6].textContent).toEqual('and 2 others');
	});

	describe('with fewer users than the limit', () => {
		const renderWithTwoUsers = async () => {
			renderReactionTooltip({
				reactionSummary: {
					...demoReaction,
					users: demoReaction.users!.slice(0, 2),
				},
			});

			const item = await screen.findByTestId(RENDER_CONTENT_TESTID);

			const tooltipContainer = await screen.findByTestId(
				`${RENDER_REACTIONTOOLTIP_TESTID}--container`,
			);
			expect(tooltipContainer).toBeInTheDocument();
			await userEvent.hover(item);

			const usersListWrapper = await screen.findByRole('tooltip');
			expect(usersListWrapper).toBeInTheDocument();
			return usersListWrapper.querySelectorAll('li');
		};

		it('should not render an empty footer item', async () => {
			const items = await renderWithTwoUsers();
			expect(items.length).toEqual(3);
			// @ts-expect-error - TS2532 - Object is possibly undefined.
			expect(items[0].textContent).toEqual('emoji name');
			// @ts-expect-error - TS2532 - Object is possibly undefined.
			expect(items[1].textContent).toEqual('User 1');
			// @ts-expect-error - TS2532 - Object is possibly undefined.
			expect(items[2].textContent).toEqual('User 2');
		});
	});

	it('should render the children without a tooltip when the user list is null', async () => {
		renderReactionTooltip({
			reactionSummary: {
				...demoReaction,
				users: null,
			},
		});

		const item = await screen.findByTestId(RENDER_CONTENT_TESTID);
		expect(item).toHaveTextContent('content');
		await userEvent.hover(item);

		expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
	});

	it('shows the agent and person names when an agent reacted', async () => {
		renderReactionTooltip({
			reactionSummary: {
				...demoReaction,
				users: [
					{ id: 'agent-1', displayName: 'Leon Zolati', agent: { name: 'Bing Bong Bot' } },
					{ id: 'person-1', displayName: 'Joshua Dubar' },
				],
			},
		});

		await userEvent.hover(await screen.findByTestId(RENDER_CONTENT_TESTID));
		const tooltip = await screen.findByRole('tooltip');
		expect(within(tooltip).getByText('Bing Bong Bot with Leon Zolati')).toBeInTheDocument();
		expect(within(tooltip).getByText('Joshua Dubar')).toBeInTheDocument();
	});

	it('test maximum reacted users list', async () => {
		renderReactionTooltip({ emojiName: 'emoji name', maxReactions: 2 });

		const item = await screen.findByTestId(RENDER_CONTENT_TESTID);

		const tooltipContainer = await screen.findByTestId(
			`${RENDER_REACTIONTOOLTIP_TESTID}--container`,
		);
		expect(tooltipContainer).toBeInTheDocument();
		await userEvent.hover(item);

		const usersListWrapper = await screen.findByRole('tooltip');
		expect(usersListWrapper).toBeInTheDocument();
		const items = usersListWrapper.querySelectorAll('li');
		expect(items.length).toEqual(4);
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		expect(items[0].textContent).toEqual('emoji name');
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		expect(items[1].textContent).toEqual('User 1');
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		expect(items[2].textContent).toEqual('User 2');
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		expect(items[3].textContent).toEqual('and 5 others');
	});

	it('should not render emoji name', async () => {
		renderReactionTooltip({ emojiName: '' });

		const item = await screen.findByTestId(RENDER_CONTENT_TESTID);

		const tooltipContainer = await screen.findByTestId(
			`${RENDER_REACTIONTOOLTIP_TESTID}--container`,
		);
		expect(tooltipContainer).toBeInTheDocument();
		await userEvent.hover(item);

		const usersListWrapper = await screen.findByRole('tooltip');
		expect(usersListWrapper).toBeInTheDocument();
		const items = usersListWrapper.querySelectorAll('li');
		expect(items.length).toEqual(TOOLTIP_USERS_LIMIT + 1);
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		expect(items[0].textContent).toEqual('User 1');
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		expect(items[5].textContent).toEqual('and 2 others');
	});

	it('should open Reactions Dialog and dismiss tooltip when entrypoint is clicked in tooltip', async () => {
		const mockHandleOpenReactionsDialog = jest.fn();
		const mockDismissTooltip = jest.fn();

		renderReactionTooltip({
			dismissTooltip: mockDismissTooltip,
			handleOpenReactionsDialog: mockHandleOpenReactionsDialog,
			allowUserDialog: true,
		});

		const item = await screen.findByTestId(RENDER_CONTENT_TESTID);

		const tooltipContainer = await screen.findByTestId(
			`${RENDER_REACTIONTOOLTIP_TESTID}--container`,
		);
		expect(tooltipContainer).toBeInTheDocument();
		await userEvent.hover(item);

		const usersListWrapper = await screen.findByRole('tooltip');
		expect(usersListWrapper).toBeInTheDocument();

		const dialogEntrypoints = screen.getAllByText('and 2 others');
		const dialogEntrypoint = dialogEntrypoints[0];

		// @ts-expect-error - TS2345 - Argument type is not assignable.
		await userEvent.click(dialogEntrypoint);

		expect(mockDismissTooltip).toHaveBeenCalled();
		expect(mockHandleOpenReactionsDialog).toHaveBeenCalled();
	});

	it('should render overflow footer as a button when allowUserDialog is enabled', async () => {
		renderReactionTooltip({ allowUserDialog: true });

		const item = await screen.findByTestId(RENDER_CONTENT_TESTID);
		await userEvent.hover(item);

		const usersListWrapper = await screen.findByRole('tooltip');
		expect(usersListWrapper).toBeInTheDocument();

		const footerButton = screen.getByRole('button', {
			name: 'and 2 others',
		});
		expect(footerButton).toBeInTheDocument();
		expect(footerButton).toHaveAttribute('type', 'button');
	});

	it('should open dialog and dismiss tooltip when the footer button is clicked', async () => {
		const mockHandleOpenReactionsDialog = jest.fn();
		const mockDismissTooltip = jest.fn();

		renderReactionTooltip({
			dismissTooltip: mockDismissTooltip,
			handleOpenReactionsDialog: mockHandleOpenReactionsDialog,
			allowUserDialog: true,
		});

		const item = await screen.findByTestId(RENDER_CONTENT_TESTID);
		await userEvent.hover(item);

		await screen.findByRole('tooltip');

		const footerButton = screen.getByRole('button', { name: 'and 2 others' });
		await userEvent.click(footerButton);

		expect(mockDismissTooltip).toHaveBeenCalledTimes(1);
		expect(mockHandleOpenReactionsDialog).toHaveBeenCalledTimes(1);
	});

	it('should not render overflow footer content when users do not exceed the limit', async () => {
		renderReactionTooltip({
			reactionSummary: {
				...demoReaction,
				users: demoReaction.users!.slice(0, 3),
			},
			allowUserDialog: true,
		});

		const item = await screen.findByTestId(RENDER_CONTENT_TESTID);
		await userEvent.hover(item);

		const usersListWrapper = await screen.findByRole('tooltip');
		expect(usersListWrapper).toBeInTheDocument();

		expect(screen.queryByRole('button')).not.toBeInTheDocument();
		expect(screen.queryByText(/others/)).not.toBeInTheDocument();
	});

	it('should render overflow footer as plain text (no button) when allowUserDialog is disabled', async () => {
		renderReactionTooltip({ allowUserDialog: false });

		const item = await screen.findByTestId(RENDER_CONTENT_TESTID);
		await userEvent.hover(item);

		const usersListWrapper = await screen.findByRole('tooltip');
		expect(usersListWrapper).toBeInTheDocument();

		expect(screen.queryByRole('button')).not.toBeInTheDocument();
		const footerItems = screen.getAllByText('and 2 others');
		expect(footerItems.length).toBeGreaterThan(0);
	});

	it('keeps a disabled tooltip hidden after the hover delay and can be re-enabled', async () => {
		jest.useFakeTimers();
		try {
			const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
			const reactionTooltip = (isEnabled: boolean) => (
				<ReactionTooltip
					reaction={demoReaction}
					emojiName="thumbs up"
					isEnabled={isEnabled}
					dismissTooltip={jest.fn()}
				>
					<button type="button">Thumbs up reaction</button>
				</ReactionTooltip>
			);
			const { rerender } = renderWithIntl(reactionTooltip(false));
			const button = screen.getByRole('button', { name: 'Thumbs up reaction' });

			await user.hover(button);
			act(() => jest.advanceTimersByTime(500));

			expect(button).toBeVisible();
			expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

			await user.unhover(button);
			rerender(reactionTooltip(true));
			await user.hover(button);

			expect(await screen.findByRole('tooltip')).toHaveTextContent('User 1');
		} finally {
			jest.useRealTimers();
		}
	});
});
