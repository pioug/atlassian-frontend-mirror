import React from 'react';

import { act, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import AnalyticsListener from '@atlaskit/analytics-next/AnalyticsListener';
import type UIAnalyticsEvent from '@atlaskit/analytics-next/UIAnalyticsEvent';
import type { EmojiProvider } from '@atlaskit/emoji/types';
import { getTestEmojiResource } from '@atlaskit/util-data-test/get-test-emoji-resource';
import { skipAutoA11yFile } from '@atlassian/a11y-jest-testing/skip-file-decorator';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { mockReactDomWarningGlobal, renderWithIntl } from '../__tests__/_testing-library';
import type { FakeUFOInstance } from '../__tests__/_testing-library';
import { getReactionSummary, ari, containerAri } from '../MockReactionsClient';
import { DefaultReactions } from '../shared/constants';
import { messages } from '../shared/i18n';
import { type QuickReactionEmojiSummary, ReactionStatus, type ReactionSummary } from '../types';
import { RENDER_BUTTON_TESTID } from './EmojiButton';
import { RENDER_REACTION_TESTID } from './Reaction';
import { RENDER_REACTIONPICKER_TESTID } from './ReactionPicker';
import { RENDER_REACTIONPICKERPANEL_TESTID } from './ReactionPicker';
import {
	type ReactionsProps,
	Reactions,
	getTooltip,
	ufoExperiences,
	RENDER_REACTIONS_TESTID,
	RENDER_REACTIONS_SUMMARY_TESTID,
	RENDER_VIEWALL_REACTED_USERS_DIALOG,
} from './Reactions';
import { RENDER_MODAL_TESTID } from './ReactionsDialog';
import { RENDER_SUMMARY_BUTTON_TESTID } from './ReactionSummaryButton';
import { RENDER_SHOWMORE_TESTID } from './ShowMore';
import { RENDER_TOOLTIP_TRIGGER_TESTID, RENDER_TRIGGER_BUTTON_TESTID } from './Trigger';

jest.mock('../shared/constants', () => ({
	...jest.requireActual('../shared/constants'),
	SAMPLING_RATE_REACTIONS_RENDERED_EXP: 1,
}));

jest.mock('@atlaskit/emoji/emoji-picker', () => ({
	...jest.requireActual('@atlaskit/emoji/emoji-picker'),
	__esModule: true,
	default: ({ contentId }: { contentId?: string }) => (
		<div data-content-id={contentId} data-testid="mock-emoji-picker">
			EmojiPicker
		</div>
	),
}));

// This file exposes one or more accessibility violations. Testing is currently skipped but violations need to
// be fixed in a timely manner or result in escalation. Once all violations have been fixed, you can remove
// the next line and associated import. For more information, see go/afm-a11y-tooling:jest
skipAutoA11yFile();

describe('@atlaskit/reactions/components/Reactions', () => {
	const mockOnReactionsClick = jest.fn();
	const mockOnSelection = jest.fn();
	const mockLoadReaction = jest.fn();

	const fakeOpenDialogUFOExperience: FakeUFOInstance = {
		start: jest.fn(),
		success: jest.fn(),
		failure: jest.fn(),
		abort: jest.fn(),
		addMetadata: jest.fn(),
	};

	const fakeSelectedReactionChangeInsideDialogUFOExperience: FakeUFOInstance = {
		start: jest.fn(),
		success: jest.fn(),
		failure: jest.fn(),
		abort: jest.fn(),
		addMetadata: jest.fn(),
	};
	mockReactDomWarningGlobal(() => {
		// Mock the experiences for all dialog UfoExperience instances
		ufoExperiences.openDialog = fakeOpenDialogUFOExperience as any;
		ufoExperiences.selectedReactionChangeInsideDialog =
			fakeSelectedReactionChangeInsideDialogUFOExperience as any;
	});

	/**
	 * Pre defined selected emoji ids
	 */
	const reactions: ReactionSummary[] = [
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		getReactionSummary(DefaultReactions[0].shortName, 4, false),
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		getReactionSummary(DefaultReactions[2].shortName, 1, true),
	];

	// Dialog entrypoint shows when one emoji has 5+ reacts
	const reactionsForDialog: ReactionSummary[] = [
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		getReactionSummary(DefaultReactions[0].shortName, 6, false),
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		getReactionSummary(DefaultReactions[1].shortName, 3, true),
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		getReactionSummary(DefaultReactions[2].shortName, 1, true),
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		getReactionSummary(DefaultReactions[3].shortName, 1, true),
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		getReactionSummary(DefaultReactions[4].shortName, 1, true),
	];

	/**
	 * Custom quick Reaction list to pick from
	 */
	const quickReactionEmojis: QuickReactionEmojiSummary = {
		ari,
		containerAri,
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		emojiIds: [DefaultReactions[5].id ?? ''],
	};
	const status = ReactionStatus.ready;

	const renderReactions = (
		extraProps: Partial<ReactionsProps> = {},
		onEvent: (event: UIAnalyticsEvent, channel?: string) => void = () => {},
	) => {
		return renderWithIntl(
			<AnalyticsListener channel="fabric-elements" onEvent={onEvent}>
				<Reactions
					emojiProvider={getTestEmojiResource() as Promise<EmojiProvider>}
					reactions={reactions}
					status={status}
					onReactionClick={mockOnReactionsClick}
					onSelection={mockOnSelection}
					loadReaction={mockLoadReaction}
					{...extraProps}
				/>
			</AnalyticsListener>,
		);
	};

	it('focuses the newly added reaction after selecting it from the picker', async () => {
		passGate('platform_ally_emoji_fixes_various');
		const StatefulReactions = () => {
			const [currentReactions, setCurrentReactions] = React.useState<ReactionSummary[]>([]);
			return (
				<Reactions
					emojiProvider={getTestEmojiResource() as Promise<EmojiProvider>}
					reactions={currentReactions}
					status={status}
					onReactionClick={mockOnReactionsClick}
					onSelection={(emojiId) =>
						setCurrentReactions([{ ari, containerAri, emojiId, count: 1, reacted: true }])
					}
					loadReaction={mockLoadReaction}
					pickerQuickReactionEmojiIds={DefaultReactions}
					hideDefaultReactions
				/>
			);
		};
		renderWithIntl(<StatefulReactions />);
		screen.getByTestId(RENDER_TRIGGER_BUTTON_TESTID).focus();
		await userEvent.keyboard('{Enter}');
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		(await screen.findAllByTestId(RENDER_BUTTON_TESTID))[0].focus();
		await userEvent.keyboard('{Enter}');
		await waitFor(() => expect(screen.getByTestId(RENDER_REACTION_TESTID)).toHaveFocus());
	});

	it('should trigger "onReactionClick" when Reaction is clicked', async () => {
		renderReactions();

		const reactionButtons = await screen.findAllByTestId(RENDER_REACTION_TESTID);
		expect(reactionButtons.length).toEqual(reactions.length);
		// @ts-expect-error - TS2345 - Argument type is not assignable.
		await userEvent.click(reactionButtons[0]);
		expect(mockOnReactionsClick).toHaveBeenCalled();
	});

	it('should show pre-defined quickReactionEmojis type when reactions prop is empty', async () => {
		renderReactions({ reactions: [], quickReactionEmojis });
		const reactionButtons = await screen.findAllByTestId(RENDER_REACTION_TESTID);
		expect(reactionButtons.length).toEqual(quickReactionEmojis.emojiIds.length);
		for (let index = 0; index < reactionButtons.length; ++index) {
			// @ts-expect-error - TS2532 - Object is possibly undefined.
			expect(reactionButtons[index].dataset.emojiId).toEqual(quickReactionEmojis.emojiIds[index]);
		}
	});

	it('should ignore pre-defined quickReactionEmojis type when reactions prop is populated with at least one emoji', async () => {
		renderReactions({ reactions, quickReactionEmojis });
		const reactionButtons = await screen.findAllByTestId(RENDER_REACTION_TESTID);
		expect(reactionButtons.length).toEqual(reactions.length);

		const reactionEmojiIds = reactionButtons.map((button) => button.dataset.emojiId || '');
		const intersection = reactionEmojiIds.some((id) => quickReactionEmojis.emojiIds.includes(id));
		expect(intersection).toEqual(false);
	});

	it('should return empty reaction list when both pre-defined quickReactionEmojis.emojiIds list and reactions prop are empty', async () => {
		renderReactions({
			reactions: [],
			quickReactionEmojis: { ...quickReactionEmojis, emojiIds: [] },
		});
		const reactionButtons = screen.queryAllByTestId(RENDER_REACTION_TESTID);
		expect(reactionButtons.length).toEqual(0);
	});

	it('should return empty reaction list when reactions prop is empty and the hideDefaultReactions is true, even if there are pre-defined quickReactionEmojis ', async () => {
		renderReactions({ reactions: [], quickReactionEmojis, hideDefaultReactions: true });
		const reactionButtons = screen.queryAllByTestId(RENDER_REACTION_TESTID);
		expect(reactionButtons.length).toEqual(0);
	});

	it('should see clickable "and X others" dialog entrypoint if there is at least one emoji with 5 reactions', async () => {
		const onDialogOpenCallback = jest.fn();

		renderReactions({
			reactions: reactionsForDialog,
			allowUserDialog: true,
			onDialogOpenCallback,
		});

		const reactionButtons = screen.queryAllByTestId(RENDER_REACTION_TESTID);
		// @ts-expect-error - TS2345 - Argument type is not assignable.
		await userEvent.hover(reactionButtons[2]);

		// "and X others" entrypoint should be visible
		const labelRegex = /and \d+ others/i;
		const dialogEntrypoints = await screen.findAllByText(labelRegex);
		expect(dialogEntrypoints.length).toBeGreaterThan(0);

		// @ts-expect-error - TS2345 - Argument type is not assignable.
		await userEvent.click(dialogEntrypoints[0]);

		await waitFor(() => expect(onDialogOpenCallback).toHaveBeenCalled());
	});

	it('should see non-clickable "and X others" if allowUserDialog is disabled', async () => {
		const onDialogOpenCallback = jest.fn();

		renderReactions({
			reactions: reactionsForDialog,
			allowUserDialog: false,
			onDialogOpenCallback,
		});

		const reactionButtons = screen.queryAllByTestId(RENDER_REACTION_TESTID);
		// @ts-expect-error - TS2345 - Argument type is not assignable.
		await userEvent.hover(reactionButtons[2]);

		const labelRegex = /and \d+ others/i;
		const dialogEntrypoints = await screen.findAllByText(labelRegex);
		expect(dialogEntrypoints.length).toBeGreaterThan(0);

		// @ts-expect-error - TS2345 - Argument type is not assignable.
		await userEvent.click(dialogEntrypoints[0]);
		expect(onDialogOpenCallback).not.toHaveBeenCalled();
	});

	it('should not see "and X others" if no emoji has 5 or more reactions', async () => {
		const onDialogOpenCallback = jest.fn();

		renderReactions({
			reactions,
			allowUserDialog: true,
			onDialogOpenCallback,
		});

		const reactionButtons = screen.queryAllByTestId(RENDER_REACTION_TESTID);
		// @ts-expect-error - TS2345 - Argument type is not assignable.
		await userEvent.hover(reactionButtons[2]);

		const labelRegex = /and \d+ others/i;
		const dialogEntrypoints = screen.queryAllByText(labelRegex);
		expect(dialogEntrypoints.length).toEqual(0);
	});

	it('should open reactions users dialog if allowUserDialog is enabled and "And X others" button is clicked', async () => {
		const onDialogOpenCallback = jest.fn();
		const onDialogCloseCallback = jest.fn();
		const onDialogSelectReactionCallback = jest.fn();
		renderReactions({
			reactions: reactionsForDialog,
			allowUserDialog: true,
			onDialogOpenCallback,
			onDialogCloseCallback,
			onDialogSelectReactionCallback,
		});

		const reactionButtons = screen.queryAllByTestId(RENDER_REACTION_TESTID);
		// @ts-expect-error - TS2345 - Argument type is not assignable.
		await userEvent.hover(reactionButtons[2]);

		const labelRegex = /and \d+ others/i;
		const dialogEntrypoints = await screen.findAllByText(labelRegex);
		// @ts-expect-error - TS2345 - Argument type is not assignable.
		await userEvent.click(dialogEntrypoints[0]);

		await screen.findByTestId(RENDER_MODAL_TESTID);
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		screen.getByTestId(reactionsForDialog[1].emojiId);

		const tabToClick = screen
			.getAllByRole('tab')
			.find((tab) => tab.getAttribute('id') === 'reactions-dialog-tabs-1');
		expect(tabToClick).toBeInTheDocument();

		// click a different reaction tab
		await userEvent.click(tabToClick!);

		const closeBtn = screen.getByText('Close Modal');
		await userEvent.click(closeBtn);

		expect(onDialogOpenCallback).toHaveBeenCalledWith(
			// @ts-expect-error - TS2532 - Object is possibly undefined.
			reactionsForDialog[0].emojiId,
			'endOfPageReactions',
		);
		expect(onDialogCloseCallback).toHaveBeenCalled();
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		expect(onDialogSelectReactionCallback).toHaveBeenCalledWith(reactionsForDialog[1].emojiId);

		expect(fakeOpenDialogUFOExperience.success).toHaveBeenCalledWith({
			metadata: {
				// @ts-expect-error - TS2532 - Object is possibly undefined.
				emojiId: reactionsForDialog[0].emojiId,
				source: 'Reactions',
				reason: 'Opening Reactions Dialog successfully',
			},
		});
		expect(fakeSelectedReactionChangeInsideDialogUFOExperience.success).toHaveBeenCalledWith({
			metadata: {
				// @ts-expect-error - TS2532 - Object is possibly undefined.
				emojiId: reactionsForDialog[1].emojiId,
				source: 'Reactions',
				reason: 'Selected Emoji changed',
			},
		});
	});

	describe('getTooltip', () => {
		it('status is set to loading', async () => {
			renderWithIntl(getTooltip(ReactionStatus.loading) as JSX.Element);
			const element = screen.queryByText(messages.loadingReactions.defaultMessage);
			expect(element).toBeDefined();
		});

		it('status is set to error', async () => {
			renderWithIntl(getTooltip(ReactionStatus.error) as JSX.Element);
			const element = screen.queryByText(messages.unexpectedError.defaultMessage);
			expect(element).toBeDefined();
		});

		it('status is set to ready', async () => {
			renderWithIntl(getTooltip(ReactionStatus.ready) as JSX.Element);
			const element = screen.queryByText(messages.addReaction.defaultMessage);
			expect(element).toBeDefined();
		});

		it('when status is ready, returns custom tooltip content if it is passed in', async () => {
			renderWithIntl(getTooltip(ReactionStatus.ready, '', 'Custom tooltip') as JSX.Element);
			const element = screen.queryByText('Custom tooltip');
			expect(element).toBeDefined();
		});

		it('status is set to notLoaded', async () => {
			renderWithIntl(getTooltip(ReactionStatus.notLoaded) as JSX.Element);
			const element = screen.queryByText(messages.loadingReactions.defaultMessage);
			expect(element).toBeDefined();
		});

		it('status is set to disabled', async () => {
			const tooltip = getTooltip(ReactionStatus.disabled);
			expect(tooltip).toBeNull();
		});
	});

	describe('reaction picker tooltip announcement', () => {
		const hiddenTooltipTestId = `${RENDER_TOOLTIP_TRIGGER_TESTID}-hidden`;

		it('shows the default tooltip on focus without repeating the button name', async () => {
			passGate('platform_reactions_dedupe_picker_tooltip');
			renderReactions({ onlyRenderPicker: true });
			const user = userEvent.setup();
			const trigger = screen.getByRole('button', { name: 'Add a reaction' });

			await user.tab();

			expect(trigger).toHaveFocus();
			expect(await screen.findByTestId(RENDER_TOOLTIP_TRIGGER_TESTID)).toHaveTextContent(
				'Add reaction',
			);
			expect(trigger).not.toHaveAccessibleDescription();
			expect(screen.queryByTestId(hiddenTooltipTestId)).not.toBeInTheDocument();
		});

		it('renders the default screen reader tooltip content when the gate is off', async () => {
			failGate('platform_reactions_dedupe_picker_tooltip');
			renderReactions({ onlyRenderPicker: true });
			const trigger = screen.getByRole('button', { name: 'Add a reaction' });

			await userEvent.setup().hover(trigger);

			expect(await screen.findByTestId(RENDER_TOOLTIP_TRIGGER_TESTID)).toHaveTextContent(
				'Add reaction',
			);
			const hiddenTooltip = screen.getByTestId(hiddenTooltipTestId);
			expect(hiddenTooltip).toHaveAttribute('hidden');
			expect(hiddenTooltip).toHaveTextContent('Add reaction');
		});

		it('renders custom screen reader tooltip content when the gate is on', async () => {
			passGate('platform_reactions_dedupe_picker_tooltip');
			renderReactions({
				onlyRenderPicker: true,
				reactionPickerTriggerTooltipContent: 'Choose an emoji from the list',
			});
			const trigger = screen.getByRole('button', { name: 'Add a reaction' });

			await userEvent.setup().hover(trigger);

			expect(await screen.findByTestId(RENDER_TOOLTIP_TRIGGER_TESTID)).toHaveTextContent(
				'Choose an emoji from the list',
			);
			const hiddenTooltip = screen.getByTestId(hiddenTooltipTestId);
			expect(hiddenTooltip).toHaveAttribute('hidden');
			expect(hiddenTooltip).toHaveTextContent('Choose an emoji from the list');
		});
	});

	it('should render picker after reactions', async () => {
		const { container } = renderReactions({ allowAllEmojis: true });

		const wrapper = container.querySelector('div.miniMode');
		expect(wrapper).toBeDefined();
	});

	it('should forward the content ID to the full reaction emoji picker', async () => {
		const contentId = 'content-123';
		renderReactions({ allowAllEmojis: true, contentId });

		const picker = await screen.findByTestId(RENDER_REACTIONPICKER_TESTID);
		await userEvent.click(within(picker).getByRole('button'));
		await userEvent.click(await screen.findByTestId(RENDER_SHOWMORE_TESTID));

		expect(await screen.findByTestId('mock-emoji-picker')).toHaveAttribute(
			'data-content-id',
			contentId,
		);
	});

	it('should not render picker after reactions if isViewOnly is true', async () => {
		renderReactions({ reactions, isViewOnly: true });

		expect(screen.queryByTestId(RENDER_REACTIONPICKER_TESTID)).not.toBeInTheDocument();
	});

	it('should still render picker after reactions if allowSelectFromSummaryView is true, given there is no summary view', async () => {
		renderReactions({ reactions, allowSelectFromSummaryView: true });

		await screen.findByTestId(RENDER_REACTIONS_TESTID);
		expect(screen.getByTestId(RENDER_REACTIONPICKER_TESTID)).toBeInTheDocument();
	});

	it('should only render the picker and nothing else if "onlyRenderPicker" is passed in as true', async () => {
		renderReactions({ reactions, onlyRenderPicker: true });

		await screen.findByTestId(RENDER_REACTIONS_TESTID);

		expect(screen.queryAllByTestId(RENDER_REACTION_TESTID).length).toEqual(0);
		expect(screen.queryByTestId(RENDER_VIEWALL_REACTED_USERS_DIALOG)).toBeNull();
	});

	it('should render the portal with correct portal zIndex', async () => {
		renderReactions({ reactions, reactionPickerPopperZIndex: 700 }, jest.fn());

		const picker = await screen.findByTestId(RENDER_REACTIONPICKER_TESTID);
		expect(picker).toBeInTheDocument();

		const pickerButton = within(picker).getByRole('button');
		expect(pickerButton).toBeInTheDocument();
		await userEvent.click(pickerButton);

		expect(screen.getByTestId(RENDER_REACTIONPICKERPANEL_TESTID)).toBeInTheDocument();
		const popper = screen.getByTestId(RENDER_REACTIONPICKERPANEL_TESTID);
		const popperPortal = popper.closest('.atlaskit-portal');
		expect(popperPortal).toHaveStyle({ zIndex: 700 });
		expect(popper).toHaveStyle({ zIndex: 700 });
	});

	describe('added reactions group', () => {
		it('groups only added reaction controls with an accessible name', async () => {
			const { container } = renderReactions();

			const group = await screen.findByRole('group', {
				name: messages.addedReaction.defaultMessage,
			});
			expect(within(group).getAllByTestId(RENDER_REACTION_TESTID)).toHaveLength(reactions.length);
			expect(within(group).queryByTestId(RENDER_REACTIONPICKER_TESTID)).not.toBeInTheDocument();
			expect(screen.getByTestId(RENDER_REACTIONPICKER_TESTID)).toBeInTheDocument();
			await expect(container).toBeAccessible();
		});

		it('preserves list semantics inside the group when the list gate is on', async () => {
			passGate('jfp_a11y_team_comment_actions_semantic');
			renderReactions({ noWrap: true });

			const group = await screen.findByRole('group', {
				name: messages.addedReaction.defaultMessage,
			});
			const list = within(group).getByRole('list');
			expect(group).not.toHaveStyle({ display: 'flex' });
			expect(list).toHaveStyle({ display: 'flex', flexWrap: 'nowrap' });
			expect(within(group).getAllByRole('listitem')).toHaveLength(reactions.length);
		});

		it('groups reaction controls without list semantics when the list gate is off', async () => {
			failGate('jfp_a11y_team_comment_actions_semantic');
			renderReactions({ noWrap: true });

			const group = await screen.findByRole('group', {
				name: messages.addedReaction.defaultMessage,
			});
			expect(within(group).queryByRole('list')).not.toBeInTheDocument();
			expect(group).toHaveStyle({ display: 'flex', flexWrap: 'nowrap' });
			expect(within(group).getAllByTestId(RENDER_REACTION_TESTID)).toHaveLength(reactions.length);
		});

		it('does not group the picker-only mode', async () => {
			renderReactions({ onlyRenderPicker: true });

			await screen.findByTestId(RENDER_REACTIONPICKER_TESTID);
			expect(
				screen.queryByRole('group', { name: messages.addedReaction.defaultMessage }),
			).not.toBeInTheDocument();
		});

		it('does not expose an added-reaction group when there are no added reactions', async () => {
			renderReactions({ reactions: [] });

			await screen.findByTestId(RENDER_REACTIONPICKER_TESTID);
			expect(
				screen.queryByRole('group', { name: messages.addedReaction.defaultMessage }),
			).not.toBeInTheDocument();
		});

		it('does not group the summary view mode', async () => {
			renderReactions({ summaryViewEnabled: true, summaryViewThreshold: 1 });

			await screen.findByTestId(RENDER_REACTIONS_SUMMARY_TESTID);
			expect(
				screen.queryByRole('group', { name: messages.addedReaction.defaultMessage }),
			).not.toBeInTheDocument();
		});
	});

	describe('jfp_a11y_team_comment_actions_semantic is on with gate ON', () => {
		it('should render reactions with <ul> and <li>', async () => {
			passGate('jfp_a11y_team_comment_actions_semantic');

			renderReactions();

			const list = await screen.findByRole('list');
			expect(list).toBeInTheDocument();

			const items = await screen.findAllByRole('listitem');
			expect(items.length).toEqual(reactions.length);
		});
	});

	describe('jfp_a11y_team_comment_actions_semantic is off with gate OFF', () => {
		it('should not render reactions with <ul> and <li>', async () => {
			failGate('jfp_a11y_team_comment_actions_semantic');

			renderReactions();

			const list = await screen.queryByRole('list');
			expect(list).not.toBeInTheDocument();

			const items = await screen.queryAllByRole('listitem');
			expect(items.length).not.toEqual(reactions.length);
		});
	});

	describe('summary view', () => {
		const summaryReactions = [
			...reactions,
			// adding 2 more reactions since the default array only has 2 and the default threshold to show a summary is 3
			// @ts-expect-error - TS2532 - Object is possibly undefined.
			getReactionSummary(DefaultReactions[2].shortName, 9, false),
			// @ts-expect-error - TS2532 - Object is possibly undefined.
			getReactionSummary(DefaultReactions[3].shortName, 5, false),
		];

		const renderReactionsWithSummary = (
			extraProps: Partial<ReactionsProps> = {},
			onEvent: (event: UIAnalyticsEvent, channel?: string) => void = () => {},
		) => {
			return renderWithIntl(
				<AnalyticsListener channel="fabric-elements" onEvent={onEvent}>
					<Reactions
						emojiProvider={getTestEmojiResource() as Promise<EmojiProvider>}
						reactions={summaryReactions}
						status={ReactionStatus.ready}
						onReactionClick={mockOnReactionsClick}
						onSelection={mockOnSelection}
						loadReaction={mockLoadReaction}
						summaryViewEnabled={true}
						summaryViewThreshold={3}
						{...extraProps}
					/>
				</AnalyticsListener>,
			);
		};

		it('should enable summary view when the number of reactions meets the threshold', async () => {
			// threshold is 3 by default and there are 4 reactions
			renderReactionsWithSummary();
			const summaryView = await screen.findByTestId('reaction-summary-view');
			expect(summaryView).toBeInTheDocument();
		});

		it('should forward the content ID to the summary view emoji picker', async () => {
			const contentId = 'content-123';
			renderReactionsWithSummary({ allowSelectFromSummaryView: true, contentId });

			await userEvent.click(await screen.findByTestId(RENDER_SUMMARY_BUTTON_TESTID));
			await userEvent.click(await screen.findByTestId(RENDER_TRIGGER_BUTTON_TESTID));

			expect(await screen.findByTestId('mock-emoji-picker')).toHaveAttribute(
				'data-content-id',
				contentId,
			);
		});

		it('should not enable summary view when the number of reactions is below the threshold', async () => {
			renderReactionsWithSummary({ summaryViewThreshold: 8 });
			const summaryView = screen.queryByTestId('reaction-summary-view');
			expect(summaryView).not.toBeInTheDocument();
		});

		it('should enable summary view when the number of reactions is the same as the threshold', async () => {
			renderReactionsWithSummary({ summaryViewThreshold: 4 });
			const summaryView = await screen.findByTestId('reaction-summary-view');
			expect(summaryView).toBeInTheDocument();
		});

		it('should not render picker if allowSelectFromSummaryView is true and there is a summary view', async () => {
			renderReactionsWithSummary({ allowSelectFromSummaryView: true });
			const summaryView = await screen.findByTestId('reaction-summary-view');
			expect(summaryView).toBeInTheDocument();
			expect(screen.queryByTestId(RENDER_REACTIONPICKER_TESTID)).not.toBeInTheDocument();
		});

		it('should open detailed reactions view on summary click', async () => {
			renderReactionsWithSummary();
			const reactionSummaryButton = await screen.findByTestId(RENDER_SUMMARY_BUTTON_TESTID);

			// click the summary button which opens it to see all the reactions
			await userEvent.click(reactionSummaryButton);

			const reactionButtons = await screen.findAllByTestId(RENDER_REACTION_TESTID);
			expect(reactionButtons.length).toEqual(summaryReactions.length);
			// @ts-expect-error - TS2345 - Argument type is not assignable.
			await userEvent.click(reactionButtons[0]);

			expect(mockOnReactionsClick).toHaveBeenCalled();
		});

		it('should not show summary view when shown quick reactions exceed threshold', async () => {
			const reactions: ReactionSummary[] = [];
			renderReactionsWithSummary({ quickReactionEmojis, reactions, summaryViewThreshold: 1 });
			const reactionButtons = await screen.findAllByTestId(RENDER_REACTION_TESTID);
			expect(reactionButtons.length).toEqual(quickReactionEmojis.emojiIds.length);
			const summaryView = screen.queryByTestId('reaction-summary-view');
			expect(summaryView).not.toBeInTheDocument();
		});
	});

	describe('optimistic image URLs', () => {
		const getOptimisticImageURL = jest.fn(
			(emojiId: string) => `https://cdn.example.com/emoji/${emojiId}.png`,
		);

		afterEach(() => {
			getOptimisticImageURL.mockClear();
		});

		it('should call getOptimisticImageURL for each reaction', async () => {
			renderReactions({ getOptimisticImageURL });

			// Reactions render asynchronously after the emoji provider resolves
			const reactionButtons = await screen.findAllByTestId(RENDER_REACTION_TESTID);
			expect(reactionButtons.length).toBeGreaterThan(0);
			expect(getOptimisticImageURL).toHaveBeenCalled();
		});
	});

	it.each([
		{ status: ReactionStatus.notLoaded, expectedLoads: 1 },
		{ status: ReactionStatus.loading, expectedLoads: 0 },
		{ status: ReactionStatus.ready, expectedLoads: 0 },
		{ status: ReactionStatus.disabled, expectedLoads: 0 },
		{ status: ReactionStatus.error, expectedLoads: 0 },
	])('loads missing reaction state once ($status)', ({ status, expectedLoads }) => {
		const loadReaction = jest.fn();
		renderReactions({ status, loadReaction, reactions: [] });

		expect(loadReaction).toHaveBeenCalledTimes(expectedLoads);
	});

	it('requests details for the specific hovered or keyboard-focused reaction', async () => {
		const user = userEvent.setup();
		const getReactionDetails = jest.fn();
		renderReactions({
			getReactionDetails,
			reactions: reactions.slice(0, 2).map((reaction) => ({ ...reaction, users: [] })),
		});
		const [first, second] = await screen.findAllByTestId('render_reaction_wrapper');

		// @ts-expect-error - TS2345 - Argument type is not assignable.
		await user.hover(first);
		// @ts-expect-error - TS18048 - Value is possibly undefined.
		act(() => second.focus());

		// @ts-expect-error - TS2532 - Object is possibly undefined.
		expect(getReactionDetails.mock.calls).toEqual([[reactions[0].emojiId], [reactions[1].emojiId]]);
	});
});
