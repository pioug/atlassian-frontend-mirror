import React from 'react';

import { screen } from '@testing-library/react';

import ResourcedEmoji from '@atlaskit/emoji/resourced-emoji';
import type { EmojiProvider } from '@atlaskit/emoji/types';
import { getTestEmojiRepository } from '@atlaskit/util-data-test/get-test-emoji-repository';
import { getTestEmojiResource } from '@atlaskit/util-data-test/get-test-emoji-resource';

import { required } from '../__tests__/_required';
import {
	mockReactDomWarningGlobal,
	renderWithIntl,
	useFakeTimers,
} from '../__tests__/_testing-library';
import { PARTICLE_COUNT, ReactionParticleEffect } from './ReactionParticleEffect';

const emojiRepository = getTestEmojiRepository();
const grinning = required(
	emojiRepository.findByShortName(':grinning:'),
	'the :grinning: test emoji',
);

jest.mock('@atlaskit/emoji/resourced-emoji', () => ({
	...jest.requireActual('@atlaskit/emoji/resourced-emoji'),
	__esModule: true,
	default: jest.fn(() => <>ResourcedEmoji</>),
}));

const renderReactionParticleEffect = () =>
	renderWithIntl(
		<ReactionParticleEffect
			emojiId={{ id: grinning.id, shortName: ' ' }}
			emojiProvider={getTestEmojiResource() as Promise<EmojiProvider>}
		/>,
	);

describe('@atlaskit/reactions/components/ReactionParticleEffect', () => {
	mockReactDomWarningGlobal();
	useFakeTimers();

	it('should add particle effect to the emoji', () => {
		renderReactionParticleEffect();
		const emojis = screen.getAllByText(`ResourcedEmoji`);
		expect(emojis.length).toBe(PARTICLE_COUNT);
	});

	it('should render PARTICLE_COUNT ResourcedEmoji instances when optimisticImageURL is provided', () => {
		renderWithIntl(
			<ReactionParticleEffect
				emojiId={{ id: grinning.id, shortName: ' ' }}
				emojiProvider={getTestEmojiResource() as Promise<EmojiProvider>}
				optimisticImageURL="https://cdn.example.com/emoji/thumbsup.png"
			/>,
		);
		const emojis = screen.getAllByText(`ResourcedEmoji`);
		expect(emojis.length).toBe(PARTICLE_COUNT);
	});

	describe('a11y', () => {
		it('should set aria-hidden="true" on container', () => {
			const { container } = renderWithIntl(
				<ReactionParticleEffect
					emojiId={{ id: grinning.id, shortName: ' ' }}
					emojiProvider={getTestEmojiResource() as Promise<EmojiProvider>}
				/>,
			);
			const particleContainer = container.querySelector('div');
			expect(particleContainer).toHaveAttribute('aria-hidden', 'true');
		});
	});

	it('gives every particle the requested emoji and optimistic image', () => {
		const emojiProvider = getTestEmojiResource() as Promise<EmojiProvider>;
		const emojiId = { id: grinning.id, shortName: grinning.shortName };
		const optimisticImageURL = '/optimistic-particle.png';

		const renderEmoji = jest.mocked(ResourcedEmoji);
		renderEmoji.mockClear();

		renderWithIntl(<ReactionParticleEffect {...{ emojiProvider, emojiId, optimisticImageURL }} />);

		expect(renderEmoji).toHaveBeenCalledTimes(PARTICLE_COUNT);
		for (const [props] of renderEmoji.mock.calls) {
			expect(props).toEqual(
				expect.objectContaining({ emojiProvider, emojiId, optimisticImageURL }),
			);
		}
	});
});
