import React, { createRef } from 'react';

import { type RenderResult, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import type { AnalyticsEventPayload } from '@atlaskit/analytics-next/AnalyticsEvent';
import type { CreateUIAnalyticsEvent } from '@atlaskit/analytics-next/types';
import UIAnalyticsEvent from '@atlaskit/analytics-next/UIAnalyticsEvent';

import EmojiTypeAhead, { type Props } from '../../../../components/typeahead/EmojiTypeAhead';
import type { OnLifecycle } from '../../../../components/typeahead/EmojiTypeAheadComponent';
import {
	SearchSourceTypes,
	type OnEmojiEvent,
	type OptionalEmojiDescription,
} from '../../../../types';
import { recordFailedEmoji } from '../../../../util/analytics/recordFailedEmoji';
import { recordSucceededEmoji } from '../../../../util/analytics/recordSucceededEmoji';
import { typeaheadCancelledEvent } from '../../../../util/analytics/typeaheadCancelledEvent';
import { typeaheadRenderedEvent } from '../../../../util/analytics/typeaheadRenderedEvent';
import { typeaheadSelectedEvent } from '../../../../util/analytics/typeaheadSelectedEvent';
import { ufoExperiences } from '../../../../util/analytics/ufoExperiences';
import { defaultListLimit } from '../../../../util/constants';
import {
	getEmojiTypeAheadItemById,
	getSelectedEmojiTypeAheadItem,
	isEmojiTypeAheadItemSelected,
} from '../../_emoji-selectors';
import {
	atlassianBoomEmoji,
	blackFlagEmoji,
	getEmojiResourcePromise,
	grinEmoji,
	newEmojiRepository,
	openMouthEmoji,
	standardBoomEmoji,
} from '../../_test-data';
import { renderWithIntl } from '../../_testing-library';

const emojiTypeAheadRef = createRef<EmojiTypeAhead>();

const setupTypeAhead = async (props?: Partial<Props>): Promise<RenderResult> =>
	renderWithIntl(
		<EmojiTypeAhead
			emojiProvider={props && props.emojiProvider ? props.emojiProvider : getEmojiResourcePromise()}
			query=""
			ref={emojiTypeAheadRef}
			{...props}
		/>,
	);

const getCreateAnalyticsSpy = (
	spy: (payload: AnalyticsEventPayload) => void,
): CreateUIAnalyticsEvent => {
	return (payload) => {
		spy(payload);
		return new UIAnalyticsEvent({ payload });
	};
};

const withSessionId = ({ attributes, ...rest }: AnalyticsEventPayload) => ({
	attributes: {
		sessionId: expect.any(String),
		...attributes,
	},
	...rest,
});

const withEmojiIds = ({ attributes, ...rest }: AnalyticsEventPayload) => ({
	attributes: {
		...attributes,
		emojiIds: expect.any(Array),
	},
	...rest,
});

const allEmojis = newEmojiRepository().all().emojis;

const findEmojiItems = async (container: RenderResult['container']) => {
	await screen.findAllByRole('img'); // Make sure they're all loaded
	return container.querySelectorAll('.ak-emoji-typeahead-item');
};

const itemsVisibleCount = async (container: RenderResult['container']) =>
	(await findEmojiItems(container)).length;

const itemsVisible = async (container: RenderResult['container']) =>
	(await itemsVisibleCount(container)) > 0;

describe('EmojiTypeAhead', () => {
	const emojiRecordUFO = ufoExperiences['emoji-selection-recorded'];
	let ufoEmojiRecordedStartSpy: jest.SpyInstance;
	let ufoEmojiRecordedSuccessSpy: jest.SpyInstance;
	let ufoEmojiRecordedFailureSpy: jest.SpyInstance;

	beforeEach(() => {
		ufoEmojiRecordedStartSpy = jest.spyOn(emojiRecordUFO, 'start');
		ufoEmojiRecordedSuccessSpy = jest.spyOn(emojiRecordUFO, 'success');
		ufoEmojiRecordedFailureSpy = jest.spyOn(emojiRecordUFO, 'failure');
	});

	afterEach(() => {
		ufoEmojiRecordedStartSpy.mockRestore();
		ufoEmojiRecordedSuccessSpy.mockRestore();
		ufoEmojiRecordedFailureSpy.mockRestore();
		jest.clearAllMocks();
	});

	it('waits for an anchor before displaying a positioned typeahead', async () => {
		const emojiProvider = getEmojiResourcePromise();
		const onOpen = jest.fn<ReturnType<OnLifecycle>, Parameters<OnLifecycle>>();
		const { rerender } = await setupTypeAhead({
			emojiProvider,
			query: 'grin',
			position: 'below',
			onOpen,
		});

		await emojiProvider;
		expect(screen.queryByText(grinEmoji.shortName)).toBeNull();
		expect(emojiTypeAheadRef.current?.count()).toBe(0);

		const anchor = document.createElement('div');
		rerender(
			<EmojiTypeAhead
				ref={emojiTypeAheadRef}
				emojiProvider={emojiProvider}
				query="grin"
				position="below"
				target={anchor}
				onOpen={onOpen}
			/>,
		);

		expect(await screen.findByText(grinEmoji.shortName)).toBeVisible();
		expect(onOpen).toHaveBeenCalledTimes(1);
		expect(emojiTypeAheadRef.current?.count()).toBeGreaterThan(0);
	});

	it('should display max emoji by default', async () => {
		const { container } = await setupTypeAhead();
		const emojiItems = await findEmojiItems(container);
		expect(emojiItems).toHaveLength(defaultListLimit);
		await expect(container).toBeAccessible();
	});

	it('should limit results to those matching "thumbs"', async () => {
		const { container } = await setupTypeAhead({
			query: 'thumbs',
		});
		const emojiItems = await findEmojiItems(container);
		expect(emojiItems.length).toEqual(2);
	});

	it('should limit result to matching "ball"', async () => {
		const { container } = await setupTypeAhead({
			query: 'ball',
		});
		const emojiItems = await findEmojiItems(container);
		expect(emojiItems.length).toEqual(2);
	});

	it('should change selection when navigating next', async () => {
		const { container } = await setupTypeAhead();

		const emojiItems = await findEmojiItems(container);
		expect(emojiItems).toHaveLength(defaultListLimit);

		// First emoji selected
		await isEmojiTypeAheadItemSelected(container, allEmojis[0].shortName);
		emojiTypeAheadRef.current?.selectNext();
		// Second emoji selected
		await waitFor(() => isEmojiTypeAheadItemSelected(container, allEmojis[1].shortName));
	});

	it('should change selection when navigating previous', async () => {
		const { container } = await setupTypeAhead();

		const emojiItems = await findEmojiItems(container);
		expect(emojiItems).toHaveLength(defaultListLimit);

		emojiTypeAheadRef.current?.selectPrevious();
		// Last emoji selected
		await waitFor(() =>
			isEmojiTypeAheadItemSelected(container, allEmojis[defaultListLimit - 1].shortName),
		);
	});

	it('should choose current selection when chooseCurrentSelection called', async () => {
		let choseEmoji: OptionalEmojiDescription;
		const { container } = await setupTypeAhead({
			onSelection: (_emojiId, emoji) => {
				choseEmoji = emoji;
			},
		});

		const emojiItems = await findEmojiItems(container);
		expect(emojiItems).toHaveLength(defaultListLimit);

		emojiTypeAheadRef.current?.selectNext();
		// Second emoji selected
		await waitFor(() => isEmojiTypeAheadItemSelected(container, allEmojis[1].shortName));

		emojiTypeAheadRef.current?.chooseCurrentSelection();
		await waitFor(() => expect(choseEmoji?.id).toEqual(allEmojis[1].id));
	});

	it('should choose clicked selection when item clicked', async () => {
		let choseEmoji: OptionalEmojiDescription;
		const fireEventSpy: (payload: AnalyticsEventPayload) => void = jest.fn();

		const emojiProvider = getEmojiResourcePromise();
		let selectionRecorded = false;

		const { container } = await setupTypeAhead({
			emojiProvider,
			onSelection: (_emojiId, emoji) => {
				choseEmoji = emoji;
			},
			createAnalyticsEvent: getCreateAnalyticsSpy(fireEventSpy),
		});

		const emojiItems = await findEmojiItems(container);
		expect(emojiItems).toHaveLength(defaultListLimit);

		const provider = await emojiProvider;

		provider.recordSelection = () => {
			selectionRecorded = true;
			return Promise.resolve();
		};

		const item = await getEmojiTypeAheadItemById(container, allEmojis[2].shortName);
		await userEvent.click(item);

		expect(choseEmoji?.shortName).toEqual(allEmojis[2].shortName);
		expect(fireEventSpy).toHaveBeenCalledWith(
			expect.objectContaining(
				withEmojiIds(
					withSessionId(typeaheadSelectedEvent(false, expect.any(Number), choseEmoji!, allEmojis)),
				),
			),
		);

		await waitFor(() => expect(selectionRecorded).toBe(true));
		expect(fireEventSpy).toHaveBeenLastCalledWith(
			expect.objectContaining(
				withSessionId(recordSucceededEmoji(choseEmoji)(SearchSourceTypes.TYPEAHEAD)),
			),
		);

		expect(ufoEmojiRecordedStartSpy).toHaveBeenCalled();
		expect(ufoEmojiRecordedSuccessSpy).toHaveBeenCalled();
		expect(ufoEmojiRecordedFailureSpy).not.toHaveBeenCalled();
	});

	it('should fire insertion failed event if provider recordSelection fails', async () => {
		let choseEmoji: OptionalEmojiDescription;
		const fireEventSpy: (payload: AnalyticsEventPayload) => void = jest.fn();

		const emojiProvider = getEmojiResourcePromise();
		let failureOccurred = false;

		const { container } = await setupTypeAhead({
			emojiProvider,
			onSelection: (_emojiId, emoji) => {
				choseEmoji = emoji;
			},
			createAnalyticsEvent: getCreateAnalyticsSpy(fireEventSpy),
		});
		await findEmojiItems(container);

		const provider = await emojiProvider;

		provider.recordSelection = () => {
			failureOccurred = true;
			return Promise.reject({ code: 403, reason: 'Forbidden' });
		};

		const item = await getEmojiTypeAheadItemById(container, allEmojis[2].shortName);
		await userEvent.click(item);

		await waitFor(() => expect(failureOccurred).toBe(true));
		await waitFor(() => {
			expect(fireEventSpy).toHaveBeenLastCalledWith(
				expect.objectContaining(
					withSessionId(recordFailedEmoji(choseEmoji)(SearchSourceTypes.TYPEAHEAD)),
				),
			);

			expect(ufoEmojiRecordedStartSpy).toHaveBeenCalled();
			expect(ufoEmojiRecordedSuccessSpy).not.toHaveBeenCalled();
			expect(ufoEmojiRecordedFailureSpy).toHaveBeenCalled();
		});
	});

	it('should record selection on EmojiProvider even with no onSelection property', async () => {
		const emojiResourcePromise = getEmojiResourcePromise();
		const { container } = await setupTypeAhead({
			emojiProvider: emojiResourcePromise,
		});

		const emojiItems = await findEmojiItems(container);
		expect(emojiItems).toHaveLength(defaultListLimit);

		const item = await getEmojiTypeAheadItemById(container, allEmojis[2].shortName);
		await userEvent.click(item);

		// now ensure the MockEmojiProvider was called and records selection
		const provider = await emojiResourcePromise;

		expect(provider.recordedSelections).toHaveLength(1);
		expect(provider.recordedSelections[0].shortName).toEqual(allEmojis[2].shortName);
	});

	it('should record selection on EmojiProvider and call onSelection property', async () => {
		let choseEmoji: OptionalEmojiDescription;

		const emojiResourcePromise = getEmojiResourcePromise();
		const { container } = await setupTypeAhead({
			emojiProvider: emojiResourcePromise,
			onSelection: (_emojiId, emoji) => {
				choseEmoji = emoji;
			},
		});

		const emojiItems = await findEmojiItems(container);
		expect(emojiItems).toHaveLength(defaultListLimit);

		const item = await getEmojiTypeAheadItemById(container, allEmojis[2].shortName);
		await userEvent.click(item);
		expect(choseEmoji?.id).toEqual(allEmojis[2].id);

		// now ensure the MockEmojiProvider was also called and records selection
		const provider = await emojiResourcePromise;
		expect(provider.recordedSelections).toHaveLength(1);
		expect(provider.recordedSelections[0].shortName).toEqual(allEmojis[2].shortName);
	});

	it('should fire onOpen on initial display', async () => {
		const onOpen = jest.fn<ReturnType<OnLifecycle>, Parameters<OnLifecycle>>();
		const onClose = jest.fn<ReturnType<OnLifecycle>, Parameters<OnLifecycle>>();

		const { container } = await setupTypeAhead({
			onOpen,
			onClose,
		});

		const emojiItems = await findEmojiItems(container);
		expect(emojiItems).toHaveLength(defaultListLimit);

		expect(onOpen).toHaveBeenCalledTimes(1);
		expect(onClose).not.toHaveBeenCalled();
	});

	it('should fire onOpen when first result shown', async () => {
		const onOpen = jest.fn<ReturnType<OnLifecycle>, Parameters<OnLifecycle>>();
		const onClose = jest.fn<ReturnType<OnLifecycle>, Parameters<OnLifecycle>>();
		const emojiProvider = getEmojiResourcePromise();

		const { rerender, container } = await setupTypeAhead({
			onOpen,
			onClose,
			query: 'zeroresults',
			emojiProvider,
		});

		let emojiItems = container.querySelectorAll('.ak-emoji-typeahead-item');
		expect(emojiItems.length).toBe(0);

		await waitFor(() => expect(onOpen).toHaveBeenCalledTimes(1));
		expect(onClose).toHaveBeenCalledTimes(1);
		rerender(
			<EmojiTypeAhead
				emojiProvider={emojiProvider}
				query=""
				ref={emojiTypeAheadRef}
				onOpen={onOpen}
				onClose={onClose}
			/>,
		);

		emojiItems = await findEmojiItems(container);
		await waitFor(async () => expect(await itemsVisible(container)).toBe(true));

		expect(emojiItems).toHaveLength(defaultListLimit);
		expect(onOpen).toHaveBeenCalledTimes(2);
		expect(onClose).toHaveBeenCalledTimes(1);
	});

	it('should fire onClose when no matches', async () => {
		const onOpen = jest.fn<ReturnType<OnLifecycle>, Parameters<OnLifecycle>>();
		const onClose = jest.fn<ReturnType<OnLifecycle>, Parameters<OnLifecycle>>();

		const emojiProvider = getEmojiResourcePromise();
		const { rerender, container } = await setupTypeAhead({
			onOpen,
			onClose,
			emojiProvider,
		});

		let emojiItems = await findEmojiItems(container);
		expect(emojiItems).toHaveLength(defaultListLimit);

		expect(onOpen).toHaveBeenCalledTimes(1);
		expect(onClose).not.toHaveBeenCalled();

		rerender(
			<EmojiTypeAhead
				emojiProvider={emojiProvider}
				query="zeroresults"
				ref={emojiTypeAheadRef}
				onOpen={onOpen}
				onClose={onClose}
			/>,
		);

		await waitFor(() =>
			expect(container.querySelector('.ak-emoji-typeahead-item')).not.toBeInTheDocument(),
		);
		expect(onOpen).toHaveBeenCalledTimes(1);
		expect(onClose).toHaveBeenCalledTimes(1);
	});

	it('should fire cancelled analytic when unmounted', async () => {
		const fireEventSpy: (payload: AnalyticsEventPayload) => void = jest.fn();

		const { unmount } = await setupTypeAhead({
			createAnalyticsEvent: getCreateAnalyticsSpy(fireEventSpy),
		});
		await waitFor(() =>
			expect(fireEventSpy).toHaveBeenCalledWith(
				withEmojiIds(withSessionId(typeaheadRenderedEvent(expect.any(Number)))),
			),
		);
		unmount();
		expect(fireEventSpy).toHaveBeenCalledWith(
			withEmojiIds(withSessionId(typeaheadCancelledEvent(expect.any(Number)))),
		);
	});

	it('should find two matches when querying "boom"', async () => {
		// Confirm initial state for later conflicting shortName tests
		const { container } = await setupTypeAhead({
			query: 'boom',
		});

		const emojiItems = await findEmojiItems(container);
		expect(emojiItems).toHaveLength(2);
	});

	it('should highlight emojis by matching on id then falling back to shortName', async () => {
		const { container } = await setupTypeAhead({
			query: 'boom',
		});
		await findEmojiItems(container);

		const item = await getEmojiTypeAheadItemById(container, standardBoomEmoji.shortName);
		await userEvent.hover(item);

		await isEmojiTypeAheadItemSelected(container, standardBoomEmoji.shortName);
	});

	it('should highlight correct emoji regardless of conflicting shortName', async () => {
		const { container } = await setupTypeAhead({
			query: 'boom',
		});
		await findEmojiItems(container);

		const item = await getEmojiTypeAheadItemById(container, atlassianBoomEmoji.shortName);
		await userEvent.hover(item);

		await isEmojiTypeAheadItemSelected(container, atlassianBoomEmoji.shortName);
	});

	it('should retain selected match across search refinement', async () => {
		const emojiProvider = getEmojiResourcePromise();
		const { container, rerender } = await setupTypeAhead({
			query: 'fla',
			emojiProvider,
		});
		await findEmojiItems(container);

		let item = await getEmojiTypeAheadItemById(container, blackFlagEmoji.shortName);
		await userEvent.hover(item);

		await isEmojiTypeAheadItemSelected(container, blackFlagEmoji.shortName);

		const itemCount = await itemsVisibleCount(container);
		rerender(
			<EmojiTypeAhead emojiProvider={emojiProvider} query="flag_b" ref={emojiTypeAheadRef} />,
		);

		await waitFor(async () =>
			expect((await findEmojiItems(container)).length).toBeLessThan(itemCount),
		);

		await isEmojiTypeAheadItemSelected(container, blackFlagEmoji.shortName);
	});

	it('should default to exact ascii selection first', async () => {
		const { container } = await setupTypeAhead({
			query: ':O',
		});
		expect((await itemsVisibleCount(container)) > 1).toEqual(true);
		await isEmojiTypeAheadItemSelected(container, openMouthEmoji.shortName);
	});

	it('should fire onSelection if a query ends in a colon and has an exact match with one emoji shortName', async () => {
		const onSelection = jest.fn<ReturnType<OnEmojiEvent>, Parameters<OnEmojiEvent>>();
		const fireEventSpy: (payload: AnalyticsEventPayload) => void = jest.fn();

		const { container } = await setupTypeAhead({
			onSelection,
			query: ':grin:',
			createAnalyticsEvent: getCreateAnalyticsSpy(fireEventSpy),
		});
		await findEmojiItems(container);

		expect(onSelection).toHaveBeenCalledTimes(1);
		await waitFor(() =>
			expect(fireEventSpy).toHaveBeenCalledWith(
				expect.objectContaining(
					withEmojiIds(
						withSessionId(
							typeaheadSelectedEvent(
								true,
								expect.any(Number),
								grinEmoji,
								[grinEmoji],
								':grin:',
								true,
							),
						),
					),
				),
			),
		);
	});

	it('should not fire onSelection if a query ends in a colon and more than one emoji has an exact shortName match', async () => {
		const onSelection = jest.fn<ReturnType<OnEmojiEvent>, Parameters<OnEmojiEvent>>();

		const { container } = await setupTypeAhead({
			onSelection,
			query: ':boom:',
		});
		expect((await itemsVisibleCount(container)) > 1).toEqual(true);
		expect(onSelection).not.toHaveBeenCalled();
	});

	it('should not fire onSelection if a query ends in a colon and an odd number of emoji have an exact shortName match', async () => {
		const onSelection = jest.fn<ReturnType<OnEmojiEvent>, Parameters<OnEmojiEvent>>();

		const { container } = await setupTypeAhead({
			onSelection,
			query: ':ftfy:',
		});
		expect(
			(await itemsVisibleCount(container)) > 1 && (await itemsVisibleCount(container)) % 2 === 1,
		).toEqual(true);
		expect(onSelection).not.toHaveBeenCalled();
	});

	it('should not fire onSelection if a query ends in a colon and no emojis have an exact shortName match', async () => {
		const onSelection = jest.fn<ReturnType<OnEmojiEvent>, Parameters<OnEmojiEvent>>();

		await setupTypeAhead({
			onSelection,
			query: ':blah:',
		});
		expect(screen.queryByRole('img')).not.toBeInTheDocument();
		expect(onSelection).not.toHaveBeenCalled();
	});

	it('should perform case insensitive exact shortName matching', async () => {
		const onSelection = jest.fn<ReturnType<OnEmojiEvent>, Parameters<OnEmojiEvent>>();

		await setupTypeAhead({
			onSelection,
			query: ':GRIN:',
		});
		await waitFor(() => expect(onSelection).toHaveBeenCalledTimes(1));
	});

	it('should display emojis without skin tone variations by default', async () => {
		const { container } = await setupTypeAhead({
			query: 'raised_hand',
		});
		expect((await itemsVisibleCount(container)) === 1).toEqual(true);
		const typeaheadEmoji = await getSelectedEmojiTypeAheadItem(container);
		expect(typeaheadEmoji).toHaveAttribute('data-emoji-id', ':raised_hand:');
	});

	it('should display emojis using the skin tone preference provided by the EmojiResource', async () => {
		const emojiProvider = getEmojiResourcePromise();
		emojiProvider.then((provider) => provider.setSelectedTone(1));

		const { container } = await setupTypeAhead({
			emojiProvider,
			query: 'raised_hand',
		});
		expect((await itemsVisibleCount(container)) === 1).toEqual(true);
		const typeaheadEmoji = await getSelectedEmojiTypeAheadItem(container);
		expect(typeaheadEmoji).toHaveAttribute('data-emoji-id', ':raised_hand::skin-tone-2:');
	});

	it('should include skin tone details for analytics', async () => {
		let choseEmoji: OptionalEmojiDescription;
		const emojiProvider = getEmojiResourcePromise();
		emojiProvider.then((provider) => provider.setSelectedTone(5));
		const fireEventSpy = jest.fn();

		const { container } = await setupTypeAhead({
			emojiProvider,
			query: 'raised_hand',
			createAnalyticsEvent: getCreateAnalyticsSpy(fireEventSpy),
			onSelection: (_emojiId, emoji) => {
				choseEmoji = emoji;
			},
		});
		expect((await itemsVisibleCount(container)) === 1).toEqual(true);
		const typeaheadEmoji = await getSelectedEmojiTypeAheadItem(container);
		expect(typeaheadEmoji).toHaveAttribute('data-emoji-id', ':raised_hand::skin-tone-6:');
		const item = await getEmojiTypeAheadItemById(container, ':raised_hand::skin-tone-6:');
		await userEvent.click(item);
		expect(fireEventSpy).toHaveBeenCalledWith(
			expect.objectContaining(
				withEmojiIds(
					withSessionId(
						typeaheadSelectedEvent(
							false,
							expect.any(Number),
							choseEmoji!,
							[choseEmoji!],
							'raised_hand',
							false,
						),
					),
				),
			),
		);
		expect(fireEventSpy).toHaveBeenCalledWith(
			expect.objectContaining({
				attributes: expect.objectContaining({
					skinToneModifier: 'dark',
					baseEmojiId: '270b',
				}),
			}),
		);
	});
});
