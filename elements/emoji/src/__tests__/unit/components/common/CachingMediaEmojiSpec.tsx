import React from 'react';

import { screen } from '@testing-library/react';

import { CachingMediaEmoji } from '../../../../components/common/CachingMediaEmoji';
import { EmojiCommonProvider } from '../../../../context/EmojiCommonProvider';
import type { EmojiProvider } from '../../../../types';
import { mediaEmoji } from '../../_test-data';
import { renderWithIntl } from '../../_testing-library';
import { teamWaveEmoji } from '../_component-test-data';

describe('CachingMediaEmoji', () => {
	it('shows a titled placeholder until the provider returns the tokenized image', async () => {
		const getMediaEmojiDescriptionURLWithInlineToken = jest.fn().mockResolvedValue(teamWaveEmoji);
		const provider = { getMediaEmojiDescriptionURLWithInlineToken } as unknown as EmojiProvider;
		renderWithIntl(
			<EmojiCommonProvider emojiProvider={provider}>
				<CachingMediaEmoji emoji={mediaEmoji} showTooltip />
			</EmojiCommonProvider>,
		);

		expect(screen.getByRole('status', { name: mediaEmoji.shortName })).toHaveAttribute(
			'title',
			mediaEmoji.shortName,
		);
		expect(getMediaEmojiDescriptionURLWithInlineToken).toHaveBeenCalledWith(mediaEmoji);
		expect(await screen.findByAltText('Team wave')).toHaveAttribute('src', '/wave.png');
		expect(screen.queryByRole('status')).toBeNull();
	});
});
