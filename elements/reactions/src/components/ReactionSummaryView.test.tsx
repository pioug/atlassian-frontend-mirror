import React, { useState } from 'react';

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IntlProvider } from 'react-intl';

import type { EmojiProvider, OnEmojiEvent } from '@atlaskit/emoji/types';
import { getTestEmojiResource } from '@atlaskit/util-data-test/get-test-emoji-resource';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { getReactionSummary } from '../MockReactionsClient';
import { DefaultReactions } from '../shared/constants';
import { type ReactionSummary } from '../types';
import { RENDER_REACTION_TESTID } from './Reaction';
import { RENDER_SUMMARY_BUTTON_TESTID } from './ReactionSummaryButton';
import { RENDER_SUMMARY_VIEW_POPUP_TESTID, ReactionSummaryView } from './ReactionSummaryView';

jest.mock('@atlaskit/emoji/emoji-picker', () => ({
	...jest.requireActual('@atlaskit/emoji/emoji-picker'),
	__esModule: true,
	default: ({ onSelection }: { onSelection: OnEmojiEvent }) => (
		<div>
			EmojiPicker
			<button type="button" onClick={() => onSelection({ shortName: ':unknown:' }, undefined)}>
				Select unresolved emoji
			</button>
			<button
				type="button"
				onClick={() => onSelection({ id: '2764', shortName: ':heart:' }, undefined)}
			>
				Select heart emoji
			</button>
		</div>
	),
}));

jest.mock('../hooks/useDelayedState', () => ({
	useDelayedState: (defaultState: any) => useState(defaultState),
}));

const reactions: ReactionSummary[] = [
	// @ts-expect-error - TS2532 - Object is possibly undefined.
	getReactionSummary(DefaultReactions[0].shortName, 5, false),
	// @ts-expect-error - TS2532 - Object is possibly undefined.
	getReactionSummary(DefaultReactions[1].shortName, 4, true),
	// @ts-expect-error - TS2532 - Object is possibly undefined.
	getReactionSummary(DefaultReactions[2].shortName, 3, false),
	// @ts-expect-error - TS2532 - Object is possibly undefined.
	getReactionSummary(DefaultReactions[3].shortName, 10, true),
];

describe.each([
	['on', passGate],
	['off', failGate],
])('ReactionSummaryView (platform-dst-top-layer %s)', (_, setGate) => {
	beforeEach(() => {
		setGate('platform-dst-top-layer');
	});

	afterEach(() => {
		jest.clearAllMocks();
	});

	const renderComponent = (extraProps = {}) =>
		render(
			<IntlProvider locale="en">
				<ReactionSummaryView
					emojiProvider={getTestEmojiResource() as Promise<EmojiProvider>}
					reactions={reactions}
					onReactionClick={jest.fn()}
					onSelection={jest.fn()}
					tooltipContent="hello"
					reactionPickerTriggerText="Add new"
					{...extraProps}
				/>
			</IntlProvider>,
		);

	it('should popup the list of reactions when the summary button is clicked', async () => {
		renderComponent();
		const reactionSummaryButton = await screen.findByTestId(RENDER_SUMMARY_BUTTON_TESTID);
		await userEvent.click(reactionSummaryButton);

		const summaryViewPopup = await screen.findByTestId(RENDER_SUMMARY_VIEW_POPUP_TESTID);
		expect(summaryViewPopup).toBeInTheDocument();

		await expect(document.body).toBeAccessible();
	});

	it('should open detailed reactions view on summary click', async () => {
		const onReactionClickMock = jest.fn();
		renderComponent({
			onReactionClick: onReactionClickMock,
		});
		const reactionSummaryButton = await screen.findByTestId(RENDER_SUMMARY_BUTTON_TESTID);
		await userEvent.click(reactionSummaryButton);

		// make sure the correct number of reactions show
		const reactionButtons = await screen.findAllByTestId(RENDER_REACTION_TESTID);
		expect(reactionButtons.length).toEqual(reactions.length);

		// @ts-expect-error - TS2345 - Argument type is not assignable.
		await userEvent.click(reactionButtons[0]);
		expect(onReactionClickMock).toHaveBeenCalled();

		await expect(document.body).toBeAccessible();
	});

	it('should handle mouse enter and focus events on reactions', async () => {
		const onReactionMouseEnterMock = jest.fn();
		const onReactionFocusedMock = jest.fn();
		renderComponent({
			onReactionMouseEnter: onReactionMouseEnterMock,
			onReactionFocused: onReactionFocusedMock,
		});

		const reactionSummaryButton = await screen.findByTestId(RENDER_SUMMARY_BUTTON_TESTID);
		await userEvent.click(reactionSummaryButton);

		const reactionButtons = await screen.findAllByTestId(RENDER_REACTION_TESTID);
		expect(reactionButtons.length).toEqual(reactions.length);

		// @ts-expect-error - TS2345 - Argument type is not assignable.
		await userEvent.hover(reactionButtons[0]);
		expect(onReactionMouseEnterMock).toHaveBeenCalled();

		// @ts-expect-error - TS2532 - Object is possibly undefined.
		reactionButtons[0].focus();
		expect(onReactionFocusedMock).toHaveBeenCalled();

		await expect(document.body).toBeAccessible();
	});

	it('should render Reactions Dialog entrypoint and invoke dialog open if user dialog is allowed', async () => {
		const mockHandleOpenReactionsDialog = jest.fn();
		renderComponent({
			reactions,
			allowUserDialog: true,
			handleOpenReactionsDialog: mockHandleOpenReactionsDialog,
		});

		const reactionSummaryButton = await screen.findByTestId(RENDER_SUMMARY_BUTTON_TESTID);
		await userEvent.click(reactionSummaryButton);

		const reactionButtons = await screen.findAllByTestId(RENDER_REACTION_TESTID);
		expect(reactionButtons.length).toEqual(reactions.length);
		// @ts-expect-error - TS2345 - Argument type is not assignable.
		await userEvent.hover(reactionButtons[3]);

		const labelRegex = /and \d+ others/i;
		const dialogEntrypoints = await screen.findAllByText(labelRegex);
		expect(dialogEntrypoints.length).toBeGreaterThan(0);
		// @ts-expect-error - TS2345 - Argument type is not assignable.
		await userEvent.click(dialogEntrypoints[0]);

		expect(mockHandleOpenReactionsDialog).toHaveBeenCalled();

		await expect(document.body).toBeAccessible();
	});

	it('should render emoji picker button if allowSelectFromSummaryView is true and the trigger is clicked', async () => {
		renderComponent({
			reactions,
			allowSelectFromSummaryView: true,
		});

		const reactionSummaryButton = await screen.findByTestId(RENDER_SUMMARY_BUTTON_TESTID);
		await userEvent.click(reactionSummaryButton);
		const pickerContainer = await screen.findByTestId(
			'reaction-summary-view-emoji-picker-container',
		);
		expect(pickerContainer).toBeInTheDocument();
		const trigger = await screen.findByTestId('render-trigger-button');
		await userEvent.click(trigger);
		const emojiPicker = await screen.findByText('EmojiPicker');
		expect(emojiPicker).toBeInTheDocument();

		await expect(document.body).toBeAccessible();
	});

	it('should not render emoji picker button if allowSelectFromSummaryView is false', async () => {
		renderComponent({
			reactions,
			allowSelectFromSummaryView: false,
		});

		const reactionSummaryButton = await screen.findByTestId(RENDER_SUMMARY_BUTTON_TESTID);
		await userEvent.click(reactionSummaryButton);

		const pickerContainer = screen.queryByTestId('reaction-summary-view-emoji-picker-container');
		expect(pickerContainer).not.toBeInTheDocument();

		await expect(document.body).toBeAccessible();
	});

	it('renders summary reactions in an unordered list', async () => {
		renderComponent();

		await userEvent.click(await screen.findByTestId(RENDER_SUMMARY_BUTTON_TESTID));

		const summaryViewPopup = await screen.findByTestId(RENDER_SUMMARY_VIEW_POPUP_TESTID);
		const list = summaryViewPopup.querySelector('ul');

		expect(list).toBeInTheDocument();
		// Compiled may inject a runtime <style> into the list in jsdom.
		const items = Array.from(list?.children ?? []).filter((item) => item.tagName !== 'STYLE');
		expect(items).toHaveLength(reactions.length);
		expect(items.every((item) => item.tagName === 'LI')).toBe(true);
		expect(list?.querySelectorAll('li li')).toHaveLength(0);
	});

	describe('summary popup accessibility', () => {
		it('should set aria-expanded="false" on summary button when popup is closed', async () => {
			renderComponent();
			const button = await screen.findByTestId(RENDER_SUMMARY_BUTTON_TESTID);
			expect(button).toHaveAttribute('aria-expanded', 'false');
		});

		it('should set aria-expanded="true" on summary button when popup is open', async () => {
			renderComponent();
			const button = await screen.findByTestId(RENDER_SUMMARY_BUTTON_TESTID);
			await userEvent.click(button);
			expect(button).toHaveAttribute('aria-expanded', 'true');
		});
		it('should show reactions list when popup is open', async () => {
			renderComponent();
			const reactionSummaryButton = await screen.findByTestId(RENDER_SUMMARY_BUTTON_TESTID);
			await userEvent.click(reactionSummaryButton);

			const reactionButtons = await screen.findAllByTestId(RENDER_REACTION_TESTID);
			expect(reactionButtons.length).toEqual(reactions.length);
		});
	});

	describe('summary popup rendering', () => {
		it('renders the summary popup inline', async () => {
			const { container } = renderComponent();
			const reactionSummaryButton = await screen.findByTestId(RENDER_SUMMARY_BUTTON_TESTID);
			await userEvent.click(reactionSummaryButton);

			const summaryViewPopup = await screen.findByTestId(RENDER_SUMMARY_VIEW_POPUP_TESTID);
			expect(summaryViewPopup).toBeInTheDocument();
			expect(container).toContainElement(summaryViewPopup);
		});
	});

	describe('hover functionality', () => {
		it('should open the emoji picker when the trigger within summary button is clicked with hoverableSummaryView', async () => {
			renderComponent({ hoverableSummaryView: true, allowSelectFromSummaryView: true });
			const reactionSummaryButton = await screen.findByTestId(RENDER_SUMMARY_BUTTON_TESTID);
			await userEvent.click(reactionSummaryButton);
			const summaryViewPopup = await screen.findByTestId(RENDER_SUMMARY_VIEW_POPUP_TESTID);
			expect(summaryViewPopup).toBeInTheDocument();
			const addNewButton = await screen.findByText('Add new');
			await userEvent.click(addNewButton);
			const emojiPicker = await screen.findByText('EmojiPicker');
			expect(emojiPicker).toBeInTheDocument();

			await expect(document.body).toBeAccessible();
		});

		it('should close the popup when the summary button is clicked for a second time', async () => {
			renderComponent({ hoverableSummaryView: true, allowSelectFromSummaryView: true });
			const reactionSummaryButton = await screen.findByTestId(RENDER_SUMMARY_BUTTON_TESTID);
			await userEvent.click(reactionSummaryButton);
			const summaryViewPopup = await screen.findByTestId(RENDER_SUMMARY_VIEW_POPUP_TESTID);
			expect(summaryViewPopup).toBeInTheDocument();

			await userEvent.click(reactionSummaryButton);
			expect(summaryViewPopup).not.toBeInTheDocument();

			await expect(document.body).toBeAccessible();
		});

		it('should open popup when hovering the summary button if hoverableSummaryView is true', async () => {
			renderComponent({ hoverableSummaryView: true, allowSelectFromSummaryView: true });
			const reactionSummaryButton = await screen.findByTestId(RENDER_SUMMARY_BUTTON_TESTID);

			await userEvent.hover(reactionSummaryButton);
			const summaryViewPopup = await screen.findByTestId(RENDER_SUMMARY_VIEW_POPUP_TESTID);
			expect(summaryViewPopup).toBeInTheDocument();

			await expect(document.body).toBeAccessible();
		});

		it('should open popup when clicking the summary button if hoverableSummaryView is true', async () => {
			renderComponent({ hoverableSummaryView: true, allowSelectFromSummaryView: true });
			const reactionSummaryButton = await screen.findByTestId(RENDER_SUMMARY_BUTTON_TESTID);

			await userEvent.click(reactionSummaryButton);
			const summaryViewPopup = await screen.findByTestId(RENDER_SUMMARY_VIEW_POPUP_TESTID);
			expect(summaryViewPopup).toBeInTheDocument();

			await expect(document.body).toBeAccessible();
		});

		it('should not open popup when hovering the summary button if hoverableSummaryView is false', async () => {
			renderComponent({ hoverableSummaryView: false, allowSelectFromSummaryView: true });
			const reactionSummaryButton = await screen.findByTestId(RENDER_SUMMARY_BUTTON_TESTID);

			await userEvent.hover(reactionSummaryButton);
			const summaryViewPopup = screen.queryByTestId(RENDER_SUMMARY_VIEW_POPUP_TESTID);
			expect(summaryViewPopup).not.toBeInTheDocument();

			await expect(document.body).toBeAccessible();
		});

		it('should keep popup open when moving from button to summary view', async () => {
			renderComponent({ hoverableSummaryView: true, allowSelectFromSummaryView: true });
			const reactionSummaryButton = await screen.findByTestId(RENDER_SUMMARY_BUTTON_TESTID);

			await userEvent.hover(reactionSummaryButton);
			const summaryViewPopup = await screen.findByTestId(RENDER_SUMMARY_VIEW_POPUP_TESTID);

			// Move from button to summary view
			await userEvent.hover(summaryViewPopup);
			// Summary view button is unhovered, but popup should still be open
			await userEvent.unhover(reactionSummaryButton);

			expect(summaryViewPopup).toBeInTheDocument();

			await expect(document.body).toBeAccessible();
		});

		it('should close popup when mouse leaves both button and summary view', async () => {
			renderComponent({ hoverableSummaryView: true, allowSelectFromSummaryView: true });
			const reactionSummaryButton = await screen.findByTestId(RENDER_SUMMARY_BUTTON_TESTID);

			await userEvent.hover(reactionSummaryButton);
			const summaryViewPopup = await screen.findByTestId(RENDER_SUMMARY_VIEW_POPUP_TESTID);

			await userEvent.unhover(reactionSummaryButton);
			await userEvent.unhover(summaryViewPopup);

			const closedPopup = screen.queryByTestId(RENDER_SUMMARY_VIEW_POPUP_TESTID);
			expect(closedPopup).not.toBeInTheDocument();

			await expect(document.body).toBeAccessible();
		});

		it('should keep popup open when clicking summary button if hoverableSummaryView is false', async () => {
			renderComponent({ hoverableSummaryView: false, allowSelectFromSummaryView: true });
			const reactionSummaryButton = await screen.findByTestId(RENDER_SUMMARY_BUTTON_TESTID);

			await userEvent.click(reactionSummaryButton);
			const summaryViewPopup = await screen.findByTestId(RENDER_SUMMARY_VIEW_POPUP_TESTID);
			expect(summaryViewPopup).toBeInTheDocument();

			await userEvent.unhover(reactionSummaryButton);
			expect(summaryViewPopup).toBeInTheDocument();

			await expect(document.body).toBeAccessible();
		});

		it('should close the summary view when the emoji picker is opened', async () => {
			renderComponent({ hoverableSummaryView: true, allowSelectFromSummaryView: true });
			const reactionSummaryButton = await screen.findByTestId(RENDER_SUMMARY_BUTTON_TESTID);
			await userEvent.hover(reactionSummaryButton);
			expect(await screen.findByTestId(RENDER_SUMMARY_VIEW_POPUP_TESTID)).toBeInTheDocument();

			const trigger = await screen.findByTestId('render-trigger-button');
			await userEvent.click(trigger);
			expect(await screen.findByText('EmojiPicker')).toBeInTheDocument();
			expect(screen.queryByTestId(RENDER_SUMMARY_VIEW_POPUP_TESTID)).not.toBeInTheDocument();

			await expect(document.body).toBeAccessible();
		});

		it('should pin the hover preview on click, keep it open after leave and close it on a second click', async () => {
			// No delay, so a leave that does not pin closes the preview at once.
			renderComponent({
				hoverableSummaryView: true,
				hoverableSummaryViewDelay: 0,
				allowSelectFromSummaryView: true,
			});
			const reactionSummaryButton = await screen.findByTestId(RENDER_SUMMARY_BUTTON_TESTID);

			await userEvent.hover(reactionSummaryButton);
			expect(await screen.findByTestId(RENDER_SUMMARY_VIEW_POPUP_TESTID)).toBeInTheDocument();

			await userEvent.click(reactionSummaryButton);
			await userEvent.unhover(reactionSummaryButton);
			expect(screen.getByTestId(RENDER_SUMMARY_VIEW_POPUP_TESTID)).toBeInTheDocument();

			await userEvent.click(reactionSummaryButton);
			expect(screen.queryByTestId(RENDER_SUMMARY_VIEW_POPUP_TESTID)).not.toBeInTheDocument();
		});

		it('should close a pinned summary on Escape', async () => {
			renderComponent({ hoverableSummaryView: true, allowSelectFromSummaryView: true });
			const reactionSummaryButton = await screen.findByTestId(RENDER_SUMMARY_BUTTON_TESTID);

			await userEvent.click(reactionSummaryButton);
			expect(await screen.findByTestId(RENDER_SUMMARY_VIEW_POPUP_TESTID)).toBeInTheDocument();

			await userEvent.keyboard('{Escape}');
			await waitFor(() =>
				expect(screen.queryByTestId(RENDER_SUMMARY_VIEW_POPUP_TESTID)).not.toBeInTheDocument(),
			);
		});

		it('should close a pinned summary on a click outside', async () => {
			renderComponent({ hoverableSummaryView: true, allowSelectFromSummaryView: true });
			const reactionSummaryButton = await screen.findByTestId(RENDER_SUMMARY_BUTTON_TESTID);

			await userEvent.click(reactionSummaryButton);
			expect(await screen.findByTestId(RENDER_SUMMARY_VIEW_POPUP_TESTID)).toBeInTheDocument();

			await userEvent.click(document.body);
			await waitFor(() =>
				expect(screen.queryByTestId(RENDER_SUMMARY_VIEW_POPUP_TESTID)).not.toBeInTheDocument(),
			);
		});
	});

	it('ignores a picker selection without an ID and reports valid selections with their source', async () => {
		const onSelection = jest.fn();
		renderComponent({ allowSelectFromSummaryView: true, onSelection });

		await userEvent.click(screen.getByTestId(RENDER_SUMMARY_BUTTON_TESTID));
		await userEvent.click(screen.getByRole('button', { name: 'Add a reaction Add new' }));
		await userEvent.click(screen.getByRole('button', { name: 'Select unresolved emoji' }));

		expect(onSelection).not.toHaveBeenCalled();
		expect(screen.getByText('EmojiPicker')).toBeInTheDocument();

		await userEvent.click(screen.getByRole('button', { name: 'Select heart emoji' }));

		expect(onSelection).toHaveBeenCalledWith('2764', 'emojiPicker');
		expect(screen.queryByText('EmojiPicker')).not.toBeInTheDocument();
	});
});
