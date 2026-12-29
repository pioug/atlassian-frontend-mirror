import React from 'react';

import { screen, waitFor } from '@testing-library/react';

import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';

import type { EmojiProvider } from '../../../../api/EmojiResource';
import ResourcedEmoji from '../../../../components/common/ResourcedEmoji';
import { evilburnsEmoji } from '../../_test-data';
import { renderWithIntl } from '../../_testing-library';

const mockEmojiRender = jest.fn();

jest.mock('../../../../components/common/Emoji', () => ({
	__esModule: true,
	default: (props: { emoji: { shortName: string } }) => {
		mockEmojiRender(props);
		return <span>{props.emoji.shortName}</span>;
	},
}));

const emojiId = { id: evilburnsEmoji.id, shortName: evilburnsEmoji.shortName };

type ExtraProps = { fitToHeight?: number; showTooltip?: boolean };

const renderEmoji = async (initialProps: ExtraProps = {}) => {
	const provider = {
		fetchByEmojiId: jest.fn().mockReturnValue(evilburnsEmoji),
	} as unknown as EmojiProvider;
	const emojiProvider = Promise.resolve(provider);
	const result = renderWithIntl(
		<ResourcedEmoji emojiId={emojiId} emojiProvider={emojiProvider} {...initialProps} />,
	);
	await screen.findByText(evilburnsEmoji.shortName);
	await waitFor(() => expect(provider.fetchByEmojiId).toHaveBeenCalledTimes(1));
	mockEmojiRender.mockClear();
	return {
		provider,
		rerenderWith: (nextEmojiId: typeof emojiId, nextProps: ExtraProps = {}) =>
			result.rerender(
				<ResourcedEmoji emojiId={nextEmojiId} emojiProvider={emojiProvider} {...nextProps} />,
			),
	};
};

describe('ResourcedEmoji re-renders', () => {
	describe('with platform_emoji_reduce_rerenders on', () => {
		beforeEach(() => mockExpEnabled('platform_emoji_reduce_rerenders'));

		it('does not re-render or refetch when the parent re-renders with the same emojiId', async () => {
			const { provider, rerenderWith } = await renderEmoji();

			rerenderWith(emojiId);

			expect(mockEmojiRender).not.toHaveBeenCalled();
			expect(provider.fetchByEmojiId).toHaveBeenCalledTimes(1);
		});

		it('does not re-render or refetch when the parent passes a new emojiId object with the same values', async () => {
			const { provider, rerenderWith } = await renderEmoji();

			rerenderWith({ ...emojiId });

			expect(mockEmojiRender).not.toHaveBeenCalled();
			expect(provider.fetchByEmojiId).toHaveBeenCalledTimes(1);
		});

		it('re-renders when another prop changes', async () => {
			const { rerenderWith } = await renderEmoji();

			rerenderWith(emojiId, { showTooltip: true });

			expect(mockEmojiRender).toHaveBeenCalled();
		});

		it('re-renders when a prop set to undefined is replaced by a different prop', async () => {
			const { rerenderWith } = await renderEmoji({ fitToHeight: undefined });

			rerenderWith(emojiId, { showTooltip: true });

			expect(mockEmojiRender).toHaveBeenCalled();
		});

		it('re-renders but does not refetch when another prop changes with a new emojiId object of the same values', async () => {
			const { provider, rerenderWith } = await renderEmoji();

			rerenderWith({ ...emojiId }, { showTooltip: true });

			expect(mockEmojiRender).toHaveBeenCalled();
			expect(provider.fetchByEmojiId).toHaveBeenCalledTimes(1);
		});

		it('refetches when the emojiId values change', async () => {
			const { provider, rerenderWith } = await renderEmoji();
			const nextEmojiId = { id: 'other-id', shortName: ':other:' };

			rerenderWith(nextEmojiId);

			await waitFor(() =>
				expect(provider.fetchByEmojiId).toHaveBeenLastCalledWith(nextEmojiId, false, undefined),
			);
		});
	});

	describe('with platform_emoji_reduce_rerenders off', () => {
		beforeEach(() => mockExpDisabled('platform_emoji_reduce_rerenders'));

		it('re-renders when the parent re-renders with the same emojiId', async () => {
			const { provider, rerenderWith } = await renderEmoji();

			rerenderWith(emojiId);

			expect(mockEmojiRender).toHaveBeenCalledTimes(1);
			expect(provider.fetchByEmojiId).toHaveBeenCalledTimes(1);
		});

		it('refetches when the parent passes a new emojiId object with the same values', async () => {
			const { provider, rerenderWith } = await renderEmoji();

			rerenderWith({ ...emojiId });

			await waitFor(() => expect(provider.fetchByEmojiId).toHaveBeenCalledTimes(2));
		});
	});
});
