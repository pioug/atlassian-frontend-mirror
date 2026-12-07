import React from 'react';

import { screen, waitFor, within } from '@testing-library/react';

import { type EmojiProvider } from '@atlaskit/emoji/types';
import { getTestEmojiResource } from '@atlaskit/util-data-test/get-test-emoji-resource';

import { renderWithIntl } from '../__tests__/_testing-library';
import { ari, containerAri } from '../MockReactionsClient';
import { Reaction } from './Reaction';

it('renders decorative emoji particles without adding another accessible reaction', async () => {
	const emojiProvider = getTestEmojiResource() as Promise<EmojiProvider>;
	const reaction = {
		ari,
		containerAri,
		emojiId: '1f600',
		count: 2,
		reacted: true,
	};
	const interactionHandlers = {
		onClick: () => {},
		onFocused: () => {},
		onMouseEnter: () => {},
	};

	const { container, rerender } = renderWithIntl(
		<Reaction {...interactionHandlers} reaction={reaction} emojiProvider={emojiProvider} />,
	);
	const button = await screen.findByRole('button', { pressed: true });
	expect(within(button).getByText('2')).toBeInTheDocument();

	rerender(
		<Reaction
			{...interactionHandlers}
			reaction={reaction}
			emojiProvider={emojiProvider}
			showParticleEffect
			flash
		/>,
	);

	await waitFor(() =>
		expect(container.querySelectorAll('[aria-hidden="true"] [data-emoji-id="1f600"]')).toHaveLength(
			4,
		),
	);
	expect(screen.getAllByRole('button')).toEqual([button]);

	rerender(<Reaction {...interactionHandlers} reaction={reaction} emojiProvider={emojiProvider} />);
	expect(container.querySelectorAll('[aria-hidden="true"] [data-emoji-id="1f600"]')).toHaveLength(
		0,
	);
	expect(screen.getByRole('button', { pressed: true })).toBe(button);
});
