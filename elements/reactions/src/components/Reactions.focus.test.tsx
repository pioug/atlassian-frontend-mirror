import React from 'react';

import { act, fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import type { EmojiProvider } from '@atlaskit/emoji/types';
import { getTestEmojiResource } from '@atlaskit/util-data-test/get-test-emoji-resource';
import { skipAutoA11yFile } from '@atlassian/a11y-jest-testing/skip-file-decorator';

import { mockReactDomWarningGlobal, renderWithIntl } from '../__tests__/_testing-library';
import type { FakeUFOInstance } from '../__tests__/_testing-library';
import { getReactionSummary, ari, containerAri } from '../MockReactionsClient';
import { DefaultReactions } from '../shared/constants';
import { type QuickReactionEmojiSummary, ReactionStatus, type ReactionSummary } from '../types';
import { RENDER_REACTION_TESTID } from './Reaction';
import {
	type ReactionsProps,
	Reactions,
	ufoExperiences,
	RENDER_REACTIONS_TESTID,
	RENDER_REACTIONS_SUMMARY_TESTID,
} from './Reactions';
import { RENDER_SUMMARY_BUTTON_TESTID } from './ReactionSummaryButton';
import { RENDER_SUMMARY_VIEW_POPUP_TESTID } from './ReactionSummaryView';
import { RENDER_TRIGGER_BUTTON_TESTID } from './Trigger';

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

	const status = ReactionStatus.ready;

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
});
