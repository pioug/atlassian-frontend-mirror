import React from 'react';

import { screen } from '@testing-library/react';
import * as sinon from 'sinon';

import { EmojiResource } from '../../../../api/EmojiResource';
import { CachingMediaEmoji } from '../../../../components/common/CachingMediaEmoji';
import { EmojiCommonProvider } from '../../../../context/EmojiCommonProvider';
import { mediaEmoji } from '../../_test-data';
import { renderWithIntl } from '../../_testing-library';
import { teamWaveEmoji } from '../_component-test-data';

describe('CachingMediaEmoji', () => {
	it('shows a titled placeholder until the provider returns the tokenized image', async () => {
		let resolveEmoji!: (emoji: typeof teamWaveEmoji) => void;
		const pendingEmoji = new Promise<typeof teamWaveEmoji>((resolve) => {
			resolveEmoji = resolve;
		});
		const getMediaEmojiDescriptionURLWithInlineToken = jest.fn().mockReturnValue(pendingEmoji);
		const provider = Object.assign(sinon.createStubInstance(EmojiResource), {
			getMediaEmojiDescriptionURLWithInlineToken,
		});
		const { container } = renderWithIntl(
			<EmojiCommonProvider emojiProvider={provider}>
				<CachingMediaEmoji emoji={mediaEmoji} showTooltip />
			</EmojiCommonProvider>,
		);

		expect(screen.getByRole('status', { name: mediaEmoji.shortName })).toHaveAttribute(
			'title',
			mediaEmoji.shortName,
		);
		expect(getMediaEmojiDescriptionURLWithInlineToken).toHaveBeenCalledWith(mediaEmoji);
		await expect(container).toBeAccessible();
		resolveEmoji(teamWaveEmoji);
		expect(await screen.findByAltText('Team wave')).toHaveAttribute('src', '/wave.png');
		expect(screen.queryByRole('status')).toBeNull();
		await expect(container).toBeAccessible();
	});
});
