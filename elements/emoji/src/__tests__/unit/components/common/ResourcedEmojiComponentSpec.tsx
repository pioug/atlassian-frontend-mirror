import React from 'react';

import { act, fireEvent, screen, waitFor } from '@testing-library/react';

import { ResourcedEmojiComponent } from '../../../../components/common/ResourcedEmojiComponent';
import type { EmojiDescription, EmojiProvider } from '../../../../types';
import { renderWithIntl } from '../../_testing-library';
import { teamWaveEmoji } from '../_component-test-data';

const emojiId = { id: teamWaveEmoji.id, shortName: teamWaveEmoji.shortName, fallback: '👋' };

describe('ResourcedEmojiComponent', () => {
	it('renders a busy placeholder while resolving and reports the image load outcome', async () => {
		let resolveEmoji!: (emoji: EmojiDescription) => void;
		const pendingEmoji = new Promise<EmojiDescription>((resolve) => {
			resolveEmoji = resolve;
		});
		const fetchByEmojiId = jest.fn().mockReturnValue(pendingEmoji);
		const provider = { fetchByEmojiId } as unknown as EmojiProvider;
		const onEmojiLoadSuccess = jest.fn();
		const onEmojiLoadFail = jest.fn();

		const { container } = renderWithIntl(
			<ResourcedEmojiComponent
				emojiId={emojiId}
				emojiProvider={Promise.resolve(provider)}
				onEmojiLoadSuccess={onEmojiLoadSuccess}
				onEmojiLoadFail={onEmojiLoadFail}
			/>,
		);

		expect(screen.getByRole('status', { name: ':team-wave:' })).toHaveAttribute(
			'aria-busy',
			'true',
		);
		await waitFor(() => expect(fetchByEmojiId).toHaveBeenCalledWith(emojiId, false, undefined));
		await expect(container).toBeAccessible();

		await act(async () => resolveEmoji(teamWaveEmoji));
		const image = screen.getByAltText('Team wave');
		expect(image).toHaveAttribute('src', '/wave.png');
		await expect(container).toBeAccessible();

		fireEvent.load(image);
		expect(onEmojiLoadSuccess).toHaveBeenCalledWith('team-wave');
		fireEvent.error(image);
		expect(onEmojiLoadFail).toHaveBeenCalledWith('team-wave', 'load error');
		expect(screen.getByText('👋')).toBeInTheDocument();
		await expect(container).toBeAccessible();
	});

	it.each([
		[() => Promise.resolve(undefined), 'failed to find'],
		[() => Promise.reject(new Error('Service unavailable')), 'failed to load'],
	] as const)('uses the caller fallback when lookup reports %s', async (lookup, reason) => {
		const provider = { fetchByEmojiId: lookup } as unknown as EmojiProvider;
		const onEmojiLoadFail = jest.fn();
		const { container } = renderWithIntl(
			<ResourcedEmojiComponent
				emojiId={emojiId}
				emojiProvider={Promise.resolve(provider)}
				customFallback="Emoji unavailable"
				onEmojiLoadFail={onEmojiLoadFail}
			/>,
		);

		expect(await screen.findByText('Emoji unavailable')).toBeInTheDocument();
		expect(onEmojiLoadFail).toHaveBeenCalledWith('team-wave', reason);
		expect(screen.queryByRole('status')).toBeNull();
		await expect(container).toBeAccessible();
	});

	it('uses the specified provider lookup order for a synchronous emoji result', async () => {
		const lookupOrder = ['site', 'standard'];
		const fetchByEmojiId = jest.fn().mockReturnValue(teamWaveEmoji);
		const provider = { fetchByEmojiId } as unknown as EmojiProvider;
		renderWithIntl(
			<ResourcedEmojiComponent
				emojiId={emojiId}
				emojiProvider={Promise.resolve(provider)}
				emojiProviderLookupOrder={lookupOrder}
			/>,
		);

		expect(await screen.findByAltText('Team wave')).toHaveAttribute('src', '/wave.png');
		expect(fetchByEmojiId).toHaveBeenCalledWith(emojiId, false, lookupOrder);
		expect(screen.queryByRole('status')).not.toBeInTheDocument();
	});
});
