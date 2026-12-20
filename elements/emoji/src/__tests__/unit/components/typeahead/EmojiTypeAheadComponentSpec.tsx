import React, { createRef } from 'react';

import { act, screen } from '@testing-library/react';
import * as sinon from 'sinon';

import { EmojiResource, type OnEmojiProviderChange } from '../../../../api/EmojiResource';
import EmojiTypeAheadComponent from '../../../../components/typeahead/EmojiTypeAheadComponent';
import { SearchSort, type EmojiProvider } from '../../../../types';
import { renderWithIntl } from '../../_testing-library';
import { teamWaveEmoji } from '../_component-test-data';

function createProvider() {
	const subscribe = jest.fn<void, [OnEmojiProviderChange]>();
	const unsubscribe = jest.fn();
	const filter = jest.fn();
	const provider: EmojiProvider = Object.assign(sinon.createStubInstance(EmojiResource), {
		subscribe,
		unsubscribe,
		filter,
		getSelectedTone: () => 3,
	});
	provider.recordSelection = undefined;
	return { provider, subscribe, unsubscribe, filter };
}

describe('EmojiTypeAheadComponent', () => {
	it('changes sorting with the query and resubscribes when the provider changes', () => {
		const first = createProvider();
		const second = createProvider();
		const { rerender, unmount } = renderWithIntl(
			<EmojiTypeAheadComponent emojiProvider={first.provider} query=":" listLimit={4} />,
		);
		// @ts-expect-error - TS2488 - Value may be undefined.
		const [listener] = first.subscribe.mock.calls[0];
		expect(first.filter).toHaveBeenLastCalledWith(':', {
			limit: 4,
			skinTone: 3,
			sort: SearchSort.UsageFrequency,
		});

		rerender(<EmojiTypeAheadComponent emojiProvider={first.provider} query="wave" listLimit={4} />);
		expect(first.filter).toHaveBeenLastCalledWith('wave', {
			limit: 4,
			skinTone: 3,
			sort: SearchSort.Default,
		});
		expect(first.subscribe).toHaveBeenCalledTimes(1);

		rerender(
			<EmojiTypeAheadComponent emojiProvider={second.provider} query="wave" listLimit={4} />,
		);
		expect(first.unsubscribe).toHaveBeenCalledWith(listener);
		expect(second.subscribe).toHaveBeenCalledWith(listener);
		expect(second.filter).toHaveBeenCalledWith(
			'wave',
			expect.objectContaining({ sort: SearchSort.Default }),
		);

		unmount();
		expect(second.unsubscribe).toHaveBeenCalledWith(listener);
	});

	it('uses the latest selection callback without repeating the same provider search', () => {
		const { provider, subscribe, filter } = createProvider();
		const initialSelection = jest.fn();
		const updatedSelection = jest.fn();
		const query = teamWaveEmoji.shortName;
		const { rerender } = renderWithIntl(
			<EmojiTypeAheadComponent
				emojiProvider={provider}
				query={query}
				onSelection={initialSelection}
			/>,
		);

		rerender(
			<EmojiTypeAheadComponent
				emojiProvider={provider}
				query={query}
				onSelection={updatedSelection}
			/>,
		);
		// @ts-expect-error - TS2488 - Value may be undefined.
		const [listener] = subscribe.mock.calls[0];
		act(() => listener.result?.({ query, emojis: [teamWaveEmoji] }));

		expect(filter).toHaveBeenCalledTimes(1);
		expect(initialSelection).not.toHaveBeenCalled();
		expect(updatedSelection).toHaveBeenCalledWith(
			expect.objectContaining({ id: teamWaveEmoji.id }),
			teamWaveEmoji,
			undefined,
		);
	});

	it('announces visibility changes and selects only a unique exact short name', async () => {
		const { provider, subscribe } = createProvider();
		const onOpen = jest.fn();
		const onClose = jest.fn();
		const onSelection = jest.fn();
		const ref = createRef<EmojiTypeAheadComponent>();
		const { container } = renderWithIntl(
			<EmojiTypeAheadComponent
				ref={ref}
				emojiProvider={provider}
				onOpen={onOpen}
				onClose={onClose}
				onSelection={onSelection}
			/>,
		);
		// @ts-expect-error - TS2488 - Value may be undefined.
		const [listener] = subscribe.mock.calls[0];

		act(() => listener.result?.({ query: 'none', emojis: [] }));
		expect(screen.queryByTestId('spinner-wrapper')).toBeNull();
		expect(onClose).toHaveBeenCalledTimes(1);
		await expect(container).toBeAccessible();

		const duplicate = { ...teamWaveEmoji, id: 'another-wave', name: 'Another wave' };
		act(() => listener.result?.({ query: ':TEAM-WAVE:', emojis: [teamWaveEmoji, duplicate] }));
		expect(onOpen).toHaveBeenCalledTimes(2);
		expect(onSelection).not.toHaveBeenCalled();
		expect(ref.current?.count()).toBe(2);
		await expect(container).toBeAccessible();

		act(() => listener.result?.({ query: ':TEAM-WAVE:', emojis: [teamWaveEmoji] }));
		expect(onSelection).toHaveBeenCalledTimes(1);
		expect(onSelection).toHaveBeenCalledWith(
			expect.objectContaining({ id: 'team-wave' }),
			teamWaveEmoji,
			undefined,
		);
		expect(ref.current?.count()).toBe(1);
	});

	it('reports a committed exact match without also reporting cancellation on unmount', () => {
		const { provider, subscribe } = createProvider();
		const createAnalyticsEvent = jest.fn().mockReturnValue({ fire: jest.fn() });
		const { unmount } = renderWithIntl(
			<EmojiTypeAheadComponent
				emojiProvider={provider}
				query={teamWaveEmoji.shortName}
				createAnalyticsEvent={createAnalyticsEvent}
			/>,
		);
		// @ts-expect-error - TS2488 - Value may be undefined.
		const [listener] = subscribe.mock.calls[0];
		act(() => listener.result?.({ query: teamWaveEmoji.shortName, emojis: [teamWaveEmoji] }));

		unmount();

		expect(createAnalyticsEvent).toHaveBeenCalledWith(
			expect.objectContaining({
				action: 'pressed',
				actionSubject: 'emojiTypeahead',
				attributes: expect.objectContaining({ exactMatch: true }),
			}),
		);
		expect(createAnalyticsEvent).not.toHaveBeenCalledWith(
			expect.objectContaining({ action: 'cancelled', actionSubject: 'emojiTypeahead' }),
		);
	});
});
