import React from 'react';

import { act, fireEvent, screen, within, waitFor } from '@testing-library/react';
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
import { DefaultReactions, TeamojiDefaultReactions } from '../shared/constants';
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
import { RENDER_SUMMARY_VIEW_POPUP_TESTID } from './ReactionSummaryView';
import { RENDER_SELECTOR_TESTID } from './Selector';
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

	describe('focus restoration when a reaction is removed', () => {
		/**
		 * Mirrors the reactions store: toggling adds the user's reaction, and removing the only count removes the reaction from the list.
		 */
		const toggleReaction = (list: ReactionSummary[], emojiId: string): ReactionSummary[] => {
			if (!list.some((reaction) => reaction.emojiId === emojiId)) {
				return [...list, { ari, containerAri, emojiId, count: 1, reacted: true }];
			}
			return list.flatMap((reaction) => {
				if (reaction.emojiId !== emojiId) {
					return [reaction];
				}
				if (!reaction.reacted) {
					return [{ ...reaction, count: reaction.count + 1, reacted: true }];
				}
				return reaction.count > 1
					? [{ ...reaction, count: reaction.count - 1, reacted: false }]
					: [];
			});
		};

		const StatefulReactions = ({
			initialReactions,
			...extraProps
		}: { initialReactions: ReactionSummary[] } & Partial<ReactionsProps>) => {
			const [currentReactions, setCurrentReactions] = React.useState(initialReactions);
			return (
				<Reactions
					emojiProvider={getTestEmojiResource() as Promise<EmojiProvider>}
					reactions={currentReactions}
					status={status}
					onReactionClick={(emojiId) =>
						setCurrentReactions((list) => toggleReaction(list, emojiId))
					}
					onSelection={mockOnSelection}
					loadReaction={mockLoadReaction}
					{...extraProps}
				/>
			);
		};

		const toggleReactionWithKeyboard = async (reactionButton: HTMLElement) => {
			act(() => reactionButton.focus());
			await userEvent.keyboard('{Enter}');
		};

		const getReactionButton = (emojiId?: string) =>
			screen
				.getAllByTestId(RENDER_REACTION_TESTID)
				.find((button) => button.getAttribute('data-emoji-id') === emojiId);

		/**
		 * The quick reactions the Jira For You page shows with a zero count until someone reacts
		 */
		const forYouQuickReactions: QuickReactionEmojiSummary = {
			ari,
			containerAri,
			// @ts-expect-error - TS2532 - Object is possibly undefined.
			emojiIds: [DefaultReactions[0].id ?? '', DefaultReactions[1].id ?? ''],
		};

		it('moves focus to the next reaction when a reaction is removed', async () => {
			renderWithIntl(
				<StatefulReactions
					initialReactions={[
						// @ts-expect-error - TS2532 - Object is possibly undefined.
						getReactionSummary(DefaultReactions[0].shortName, 1, true),
						// @ts-expect-error - TS2532 - Object is possibly undefined.
						getReactionSummary(DefaultReactions[1].shortName, 3, false),
						// @ts-expect-error - TS2532 - Object is possibly undefined.
						getReactionSummary(DefaultReactions[2].shortName, 2, false),
					]}
				/>,
			);

			const [removedReaction, nextReaction] = await screen.findAllByTestId(RENDER_REACTION_TESTID);
			// @ts-expect-error - TS2345 - Argument type is not assignable.
			await toggleReactionWithKeyboard(removedReaction);

			expect(removedReaction).not.toBeInTheDocument();
			expect(nextReaction).toHaveFocus();
		});

		it('moves focus to the reaction picker trigger when the last reaction is removed', async () => {
			renderWithIntl(
				<StatefulReactions
					initialReactions={[
						// @ts-expect-error - TS2532 - Object is possibly undefined.
						getReactionSummary(DefaultReactions[0].shortName, 3, false),
						// @ts-expect-error - TS2532 - Object is possibly undefined.
						getReactionSummary(DefaultReactions[1].shortName, 1, true),
					]}
				/>,
			);

			const reactionButtons = await screen.findAllByTestId(RENDER_REACTION_TESTID);
			// @ts-expect-error - TS2345 - Argument type is not assignable.
			await toggleReactionWithKeyboard(reactionButtons[1]);

			expect(reactionButtons[1]).not.toBeInTheDocument();
			expect(screen.getByTestId(RENDER_TRIGGER_BUTTON_TESTID)).toHaveFocus();
		});

		it('moves focus to the reaction picker trigger when the only reaction is removed', async () => {
			renderWithIntl(
				<StatefulReactions
					// @ts-expect-error - TS2532 - Object is possibly undefined.
					initialReactions={[getReactionSummary(DefaultReactions[0].shortName, 1, true)]}
				/>,
			);

			const [reactionButton] = await screen.findAllByTestId(RENDER_REACTION_TESTID);
			// @ts-expect-error - TS2345 - Argument type is not assignable.
			await toggleReactionWithKeyboard(reactionButton);

			expect(screen.queryAllByTestId(RENDER_REACTION_TESTID)).toHaveLength(0);
			expect(screen.getByTestId(RENDER_TRIGGER_BUTTON_TESTID)).toHaveFocus();
		});

		it('keeps applied reactions inline and restores focus to the portalled picker', async () => {
			const pickerContainer = document.createElement('div');
			document.body.append(pickerContainer);

			try {
				renderWithIntl(
					<StatefulReactions
						// @ts-expect-error - TS2532 - Object is possibly undefined.
						initialReactions={[getReactionSummary(DefaultReactions[0].shortName, 1, true)]}
						pickerContainer={pickerContainer}
					/>,
				);

				const reactions = screen.getByTestId(RENDER_REACTIONS_TESTID);
				const reactionButton = await within(reactions).findByTestId(RENDER_REACTION_TESTID);
				const pickerTrigger = within(pickerContainer).getByTestId(RENDER_TRIGGER_BUTTON_TESTID);
				expect(
					within(reactions).queryByTestId(RENDER_TRIGGER_BUTTON_TESTID),
				).not.toBeInTheDocument();

				await toggleReactionWithKeyboard(reactionButton);

				expect(reactionButton).not.toBeInTheDocument();
				expect(pickerTrigger).toHaveFocus();
			} finally {
				pickerContainer.remove();
			}
		});

		it('keeps focus on the reaction when it is toggled but not removed', async () => {
			renderWithIntl(
				<StatefulReactions
					initialReactions={[
						// @ts-expect-error - TS2532 - Object is possibly undefined.
						getReactionSummary(DefaultReactions[0].shortName, 2, true),
						// @ts-expect-error - TS2532 - Object is possibly undefined.
						getReactionSummary(DefaultReactions[1].shortName, 3, false),
					]}
				/>,
			);

			const [toggledReaction] = await screen.findAllByTestId(RENDER_REACTION_TESTID);
			// @ts-expect-error - TS2345 - Argument type is not assignable.
			await toggleReactionWithKeyboard(toggledReaction);

			expect(toggledReaction).toBeInTheDocument();
			expect(toggledReaction).toHaveFocus();
		});

		describe('with quick reactions, as on Jira For You', () => {
			it('keeps focus on a quick reaction when its only count is removed', async () => {
				renderWithIntl(
					<StatefulReactions
						// @ts-expect-error - TS2532 - Object is possibly undefined.
						initialReactions={[getReactionSummary(DefaultReactions[0].shortName, 1, true)]}
						quickReactionEmojis={forYouQuickReactions}
					/>,
				);

				// @ts-expect-error - TS2532 - Object is possibly undefined.
				const removedReaction = getReactionButton(DefaultReactions[0].id);
				await toggleReactionWithKeyboard(removedReaction!);

				expect(removedReaction).not.toBeInTheDocument();
				// @ts-expect-error - TS2532 - Object is possibly undefined.
				expect(getReactionButton(DefaultReactions[0].id)).toHaveFocus();
			});

			it('moves focus to the reaction picker trigger, not a quick reaction, when the only reaction is removed', async () => {
				renderWithIntl(
					<StatefulReactions
						// @ts-expect-error - TS2532 - Object is possibly undefined.
						initialReactions={[getReactionSummary(DefaultReactions[2].shortName, 1, true)]}
						quickReactionEmojis={forYouQuickReactions}
					/>,
				);

				// @ts-expect-error - TS2532 - Object is possibly undefined.
				await toggleReactionWithKeyboard(getReactionButton(DefaultReactions[2].id)!);

				// @ts-expect-error - TS2532 - Object is possibly undefined.
				expect(getReactionButton(DefaultReactions[2].id)).toBeUndefined();
				expect(screen.getByTestId(RENDER_TRIGGER_BUTTON_TESTID)).toHaveFocus();
			});

			it('keeps focus on a quick reaction when it is added as the first reaction', async () => {
				renderWithIntl(
					<StatefulReactions initialReactions={[]} quickReactionEmojis={forYouQuickReactions} />,
				);

				// @ts-expect-error - TS2532 - Object is possibly undefined.
				const addedReaction = getReactionButton(DefaultReactions[1].id);
				await toggleReactionWithKeyboard(addedReaction!);

				expect(addedReaction).not.toBeInTheDocument();
				// @ts-expect-error - TS2532 - Object is possibly undefined.
				expect(getReactionButton(DefaultReactions[1].id)).toHaveFocus();
			});
		});

		describe('with the summary view', () => {
			const openSummaryView = async () => {
				await userEvent.click(await screen.findByTestId(RENDER_SUMMARY_BUTTON_TESTID));
				return screen.findByTestId(RENDER_SUMMARY_VIEW_POPUP_TESTID);
			};

			const getSummaryViewReactionButton = (summaryView: HTMLElement, emojiId?: string) =>
				within(summaryView)
					.getAllByTestId(RENDER_REACTION_TESTID)
					.find((button) => button.getAttribute('data-emoji-id') === emojiId);

			it('moves focus to the next reaction in the summary view when a reaction is removed', async () => {
				renderWithIntl(
					<StatefulReactions
						initialReactions={[
							// @ts-expect-error - TS2532 - Object is possibly undefined.
							getReactionSummary(DefaultReactions[0].shortName, 3, false),
							// @ts-expect-error - TS2532 - Object is possibly undefined.
							getReactionSummary(DefaultReactions[3].shortName, 2, false),
							// @ts-expect-error - TS2532 - Object is possibly undefined.
							getReactionSummary(DefaultReactions[1].shortName, 1, true),
							// @ts-expect-error - TS2532 - Object is possibly undefined.
							getReactionSummary(DefaultReactions[2].shortName, 1, false),
						]}
						summaryViewEnabled
						summaryViewThreshold={3}
					/>,
				);

				const summaryView = await openSummaryView();
				// @ts-expect-error - TS2532 - Object is possibly undefined.
				const removedReaction = getSummaryViewReactionButton(summaryView, DefaultReactions[1].id);
				await toggleReactionWithKeyboard(removedReaction!);

				expect(removedReaction).not.toBeInTheDocument();
				// @ts-expect-error - TS2532 - Object is possibly undefined.
				expect(getSummaryViewReactionButton(summaryView, DefaultReactions[2].id)).toHaveFocus();
			});

			it('moves focus to the reaction picker trigger when a removal drops below the summary threshold', async () => {
				renderWithIntl(
					<StatefulReactions
						initialReactions={[
							// @ts-expect-error - TS2532 - Object is possibly undefined.
							getReactionSummary(DefaultReactions[0].shortName, 3, false),
							// @ts-expect-error - TS2532 - Object is possibly undefined.
							getReactionSummary(DefaultReactions[3].shortName, 2, false),
							// @ts-expect-error - TS2532 - Object is possibly undefined.
							getReactionSummary(DefaultReactions[2].shortName, 1, true),
						]}
						summaryViewEnabled
						summaryViewThreshold={3}
					/>,
				);

				const summaryView = await openSummaryView();
				await toggleReactionWithKeyboard(
					// @ts-expect-error - TS2532 - Object is possibly undefined.
					getSummaryViewReactionButton(summaryView, DefaultReactions[2].id)!,
				);

				expect(screen.queryByTestId(RENDER_REACTIONS_SUMMARY_TESTID)).not.toBeInTheDocument();
				expect(screen.getByTestId(RENDER_TRIGGER_BUTTON_TESTID)).toHaveFocus();
			});
		});

		it('does not move focus when the removed reaction was clicked without focusing it', async () => {
			renderWithIntl(
				<StatefulReactions
					initialReactions={[
						// @ts-expect-error - TS2532 - Object is possibly undefined.
						getReactionSummary(DefaultReactions[0].shortName, 1, true),
						// @ts-expect-error - TS2532 - Object is possibly undefined.
						getReactionSummary(DefaultReactions[1].shortName, 3, false),
					]}
				/>,
			);

			const [removedReaction] = await screen.findAllByTestId(RENDER_REACTION_TESTID);
			// Safari, and Firefox on macOS, do not focus buttons on click
			// @ts-expect-error - TS2345 - Argument type is not assignable.
			fireEvent.click(removedReaction);

			expect(removedReaction).not.toBeInTheDocument();
			expect(document.body).toHaveFocus();
		});

		describe('when reactions only update after the server responds', () => {
			const initialReactions = [
				// @ts-expect-error - TS2532 - Object is possibly undefined.
				getReactionSummary(DefaultReactions[0].shortName, 1, true),
				// @ts-expect-error - TS2532 - Object is possibly undefined.
				getReactionSummary(DefaultReactions[1].shortName, 3, false),
			];
			const renderWithReactions = (currentReactions: ReactionSummary[]) => (
				<>
					<Reactions
						emojiProvider={getTestEmojiResource() as Promise<EmojiProvider>}
						reactions={currentReactions}
						status={status}
						onReactionClick={mockOnReactionsClick}
						onSelection={mockOnSelection}
						loadReaction={mockLoadReaction}
					/>
					<button type="button">Outside</button>
				</>
			);

			it('moves focus to the next reaction once the removal is confirmed', async () => {
				const { rerender } = renderWithIntl(renderWithReactions(initialReactions));

				const [removedReaction, nextReaction] =
					await screen.findAllByTestId(RENDER_REACTION_TESTID);
				// @ts-expect-error - TS2345 - Argument type is not assignable.
				await toggleReactionWithKeyboard(removedReaction);
				rerender(
					// @ts-expect-error - TS2532 - Object is possibly undefined.
					renderWithReactions(toggleReaction(initialReactions, initialReactions[0].emojiId)),
				);

				expect(removedReaction).not.toBeInTheDocument();
				expect(nextReaction).toHaveFocus();
			});

			it('does not move focus if the user has moved focus elsewhere before the reaction is removed', async () => {
				const { rerender } = renderWithIntl(renderWithReactions(initialReactions));

				const [removedReaction] = await screen.findAllByTestId(RENDER_REACTION_TESTID);
				// @ts-expect-error - TS2345 - Argument type is not assignable.
				await toggleReactionWithKeyboard(removedReaction);
				const outsideButton = screen.getByRole('button', { name: 'Outside' });
				act(() => outsideButton.focus());
				rerender(
					// @ts-expect-error - TS2532 - Object is possibly undefined.
					renderWithReactions(toggleReaction(initialReactions, initialReactions[0].emojiId)),
				);

				expect(removedReaction).not.toBeInTheDocument();
				expect(outsideButton).toHaveFocus();
			});

			it('does not take focus for a later removal after the user has left the reaction', async () => {
				const { rerender } = renderWithIntl(renderWithReactions(initialReactions));

				const [removedReaction] = await screen.findAllByTestId(RENDER_REACTION_TESTID);
				// @ts-expect-error - TS2345 - Argument type is not assignable.
				await toggleReactionWithKeyboard(removedReaction);
				// e.g. clicking plain text moves focus to the document body, and the request never succeeds
				// @ts-expect-error - TS18048 - Value is possibly undefined.
				await act(async () => removedReaction.blur());
				// An unrelated update later removes the reaction, e.g. another user's change
				rerender(
					// @ts-expect-error - TS2532 - Object is possibly undefined.
					renderWithReactions(toggleReaction(initialReactions, initialReactions[0].emojiId)),
				);

				expect(removedReaction).not.toBeInTheDocument();
				expect(document.body).toHaveFocus();
			});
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

	describe('with analytics', () => {
		it('should trigger render', async () => {
			const mockOnEvent = jest.fn();
			renderReactions({}, mockOnEvent);

			expect(mockOnEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					payload: expect.objectContaining({
						action: 'rendered',
						actionSubject: 'reactionView',
						eventType: 'operational',
						attributes: {
							duration: expect.any(Number),
							packageName: expect.any(String),
							packageVersion: expect.any(String),
						},
					}),
				}),
				'fabric-elements',
			);
		});

		describe('with ReactionPicker open', () => {
			it('should trigger clicked for Reaction Picker Button', async () => {
				const mockOnEvent = jest.fn();
				renderReactions({}, mockOnEvent);

				const picker = await screen.findByTestId(RENDER_REACTIONPICKER_TESTID);
				expect(picker).toBeInTheDocument();

				const pickerButton = within(picker).getByRole('button');
				expect(pickerButton).toBeInTheDocument();

				await userEvent.click(pickerButton);

				expect(mockOnEvent).toHaveBeenCalledWith(
					expect.objectContaining({
						payload: expect.objectContaining({
							action: 'clicked',
							actionSubject: 'reactionPickerButton',
							eventType: 'ui',
							attributes: {
								reactionEmojiCount: 2,
								packageName: expect.any(String),
								packageVersion: expect.any(String),
							},
						}),
					}),
					'fabric-elements',
				);
			});

			it('should not trigger cancelled event for ReactionPicker on second trigger click', async () => {
				const mockOnEvent = jest.fn();
				renderReactions({}, mockOnEvent);

				// triggger the picker button to show
				const picker = await screen.findByTestId(RENDER_REACTIONPICKER_TESTID);
				expect(picker).toBeInTheDocument();
				const pickerButton = within(picker).getByRole('button');
				expect(pickerButton).toBeInTheDocument();

				// click to open the reaction picker
				await userEvent.click(pickerButton);

				// close the reaction picker by click it again
				await userEvent.click(pickerButton);

				expect(mockOnEvent).not.toHaveBeenCalledWith(
					expect.objectContaining({
						payload: expect.objectContaining({
							action: 'cancelled',
							actionSubject: 'reactionPicker',
							eventType: 'ui',
							attributes: {
								duration: expect.any(Number),
								packageName: '@atlaskit/reactions',
								packageVersion: expect.any(String),
							},
						}),
					}),
					'fabric-elements',
				);
			});

			it('should trigger clicked for new emoji', async () => {
				const mockOnEvent = jest.fn();
				renderReactions({}, mockOnEvent);

				// triggger the picker button to show
				const picker = await screen.findByTestId(RENDER_REACTIONPICKER_TESTID);
				expect(picker).toBeInTheDocument();

				const pickerButton = within(picker).getByRole('button');
				expect(pickerButton).toBeInTheDocument();
				await userEvent.click(pickerButton);

				const pickerPopup = await screen.findByTestId(RENDER_REACTIONPICKERPANEL_TESTID);

				// render the selectors list insider <ReactionPicker />
				const selectors = await within(pickerPopup).findAllByTestId(RENDER_SELECTOR_TESTID);
				expect(selectors.length).toBeGreaterThan(1);
				expect(selectors[1]).toBeInTheDocument();

				// pick the button inside the list of emojis to select
				// @ts-expect-error - TS2345 - Argument type is not assignable.
				const selectedButton = within(selectors[1]).getByRole('button');
				expect(selectedButton).toBeInTheDocument();

				await userEvent.click(selectedButton);

				act(() => {
					jest.runOnlyPendingTimers();
				});
				expect(mockOnEvent).toHaveBeenCalledWith(
					expect.objectContaining({
						payload: expect.objectContaining({
							action: 'clicked',
							actionSubject: 'reactionPicker',
							eventType: 'ui',
							attributes: expect.objectContaining({
								duration: expect.any(Number),
								// @ts-expect-error - TS2532 - Object is possibly undefined.
								emojiId: TeamojiDefaultReactions[1].id,
								previousState: 'new',
								source: 'quickSelector',
								packageName: expect.any(String),
								packageVersion: expect.any(String),
							}),
						}),
					}),
					'fabric-elements',
				);
			});

			it('should trigger clicked for existing emoji', async () => {
				const mockOnEvent = jest.fn();
				renderReactions(
					{
						reactions: [
							// @ts-expect-error - TS2322 - Type is not assignable.
							{
								...reactions[0],
								// @ts-expect-error - TS2532 - Object is possibly undefined.
								emojiId: TeamojiDefaultReactions[0].id ?? '',
							},
						],
					},
					mockOnEvent,
				);

				// triggger the picker button to show
				const picker = await screen.findByTestId(RENDER_REACTIONPICKER_TESTID);
				expect(picker).toBeInTheDocument();
				const pickerButton = within(picker).getByRole('button');
				expect(pickerButton).toBeInTheDocument();

				await userEvent.click(pickerButton);

				const pickerPopup = await screen.findByTestId(RENDER_REACTIONPICKERPANEL_TESTID);
				// render the selectors list insider <ReactionPicker />
				const selectors = await within(pickerPopup).findAllByTestId(RENDER_SELECTOR_TESTID);
				expect(selectors.length).toBeGreaterThan(1);
				expect(selectors[0]).toBeInTheDocument();

				// pick the button inside the list of emojis to select
				// @ts-expect-error - TS2345 - Argument type is not assignable.
				const selectedButton = within(selectors[0]).getByRole('button');
				expect(selectedButton).toBeInTheDocument();

				await userEvent.click(selectedButton);

				act(() => {
					jest.runOnlyPendingTimers();
				});

				expect(mockOnEvent).toHaveBeenCalledWith(
					expect.objectContaining({
						payload: expect.objectContaining({
							action: 'clicked',
							actionSubject: 'reactionPicker',
							eventType: 'ui',
							attributes: expect.objectContaining({
								duration: expect.any(Number),
								// @ts-expect-error - TS2532 - Object is possibly undefined.
								emojiId: TeamojiDefaultReactions[0].id,
								previousState: 'existingNotReacted',
								source: 'quickSelector',
								packageName: expect.any(String),
								packageVersion: expect.any(String),
							}),
						}),
					}),
					'fabric-elements',
				);
			});

			it('should trigger clicked from emojiPicker', async () => {
				const mockOnEvent = jest.fn();
				const { container } = renderReactions({ allowAllEmojis: true }, mockOnEvent);

				const wrapper = container.querySelector('div.miniMode');
				expect(wrapper).toBeDefined();

				// triggger the picker button to show
				const picker = await screen.findByTestId(RENDER_REACTIONPICKER_TESTID);
				expect(picker).toBeInTheDocument();
				const pickerButton = within(picker).getByRole('button');
				expect(pickerButton).toBeInTheDocument();
				await userEvent.click(pickerButton);

				const pickerPopup = await screen.findByTestId(RENDER_REACTIONPICKERPANEL_TESTID);

				// render the selectors list insider <ReactionPicker />
				const selectors = await within(pickerPopup).findAllByTestId(RENDER_SELECTOR_TESTID);
				expect(selectors.length).toBeGreaterThan(1);
				expect(selectors[0]).toBeInTheDocument();

				// pick the button inside the list of emojis to select
				// @ts-expect-error - TS2345 - Argument type is not assignable.
				const selectedButton = within(selectors[0]).getByRole('button');
				expect(selectedButton).toBeInTheDocument();

				const showMoreButton = await screen.findByTestId(RENDER_SHOWMORE_TESTID);
				expect(showMoreButton).toBeInTheDocument();

				await userEvent.click(showMoreButton);

				expect(mockOnEvent).toHaveBeenCalledWith(
					expect.objectContaining({
						payload: expect.objectContaining({
							action: 'clicked',
							actionSubject: 'reactionPicker',
							actionSubjectId: 'more',
							eventType: 'ui',
							attributes: {
								duration: expect.any(Number),
								packageName: expect.any(String),
								packageVersion: expect.any(String),
							},
						}),
					}),
					'fabric-elements',
				);
			});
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
