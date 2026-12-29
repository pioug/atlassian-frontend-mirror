import React from 'react';

import { act, screen, waitFor } from '@testing-library/react';

import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';

import type { EmojiProvider } from '../../../../api/EmojiResource';
import ResourcedEmoji from '../../../../components/common/ResourcedEmoji';
import { evilburnsEmoji } from '../../_test-data';
import { renderWithIntl } from '../../_testing-library';

const optimisticImageURL = 'https://example.com/optimistic.png';

const renderOptimisticEmoji = async () => {
	const provider = {
		fetchByEmojiId: jest.fn().mockReturnValue(evilburnsEmoji),
	} as unknown as EmojiProvider;
	let resolveProvider: (provider: EmojiProvider) => void = () => {};
	const emojiProvider = new Promise<EmojiProvider>((resolve) => {
		resolveProvider = resolve;
	});
	renderWithIntl(
		<ResourcedEmoji
			emojiId={{ id: evilburnsEmoji.id, shortName: evilburnsEmoji.shortName }}
			emojiProvider={emojiProvider}
			optimisticImageURL={optimisticImageURL}
		/>,
	);
	const imageBeforeProvider = await screen.findByAltText(evilburnsEmoji.shortName);

	await act(async () => resolveProvider(provider));
	await waitFor(() => expect(provider.fetchByEmojiId).toHaveBeenCalled());

	return { imageBeforeProvider, imageAfterProvider: screen.getByAltText(evilburnsEmoji.shortName) };
};

describe('ResourcedEmoji optimistic image', () => {
	it('keeps the same image element when the emojiProvider resolves, with platform_emoji_reduce_rerenders on', async () => {
		mockExpEnabled('platform_emoji_reduce_rerenders');

		const { imageBeforeProvider, imageAfterProvider } = await renderOptimisticEmoji();

		expect(imageAfterProvider).toBe(imageBeforeProvider);
	});

	it('replaces the image element when the emojiProvider resolves, with platform_emoji_reduce_rerenders off', async () => {
		mockExpDisabled('platform_emoji_reduce_rerenders');

		const { imageBeforeProvider, imageAfterProvider } = await renderOptimisticEmoji();

		expect(imageAfterProvider).not.toBe(imageBeforeProvider);
	});
});
