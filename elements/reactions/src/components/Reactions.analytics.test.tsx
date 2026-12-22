import React from 'react';

import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import AnalyticsListener from '@atlaskit/analytics-next/AnalyticsListener';
import type UIAnalyticsEvent from '@atlaskit/analytics-next/UIAnalyticsEvent';
import type { EmojiProvider } from '@atlaskit/emoji/types';
import { getTestEmojiResource } from '@atlaskit/util-data-test/get-test-emoji-resource';
import { skipAutoA11yFile } from '@atlassian/a11y-jest-testing/skip-file-decorator';

import { mockReactDomWarningGlobal, renderWithIntl } from '../__tests__/_testing-library';
import type { FakeUFOInstance } from '../__tests__/_testing-library';
import { getReactionSummary } from '../MockReactionsClient';
import { DefaultReactions, TeamojiDefaultReactions } from '../shared/constants';
import { ReactionStatus, type ReactionSummary } from '../types';
import { RENDER_REACTIONPICKER_TESTID } from './ReactionPicker';
import { RENDER_REACTIONPICKERPANEL_TESTID } from './ReactionPicker';
import { type ReactionsProps, Reactions, ufoExperiences } from './Reactions';
import { RENDER_SELECTOR_TESTID } from './Selector';
import { RENDER_SHOWMORE_TESTID } from './ShowMore';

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
});
