import React from 'react';

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { type EmojiProvider } from '@atlaskit/emoji/types';
import { getTestEmojiResource } from '@atlaskit/util-data-test/get-test-emoji-resource';

import { renderWithIntl } from '../__tests__/_testing-library';
import { ari, containerAri } from '../MockReactionsClient';
import { ReactionPicker, Reaction } from './index';

const emojiProvider = getTestEmojiResource() as Promise<EmojiProvider>;

function ReactionSelection() {
	const [emojiId, setEmojiId] = React.useState<string>();

	return (
		<>
			<ReactionPicker
				emojiProvider={emojiProvider}
				onSelection={setEmojiId}
				pickerQuickReactionEmojiIds={[{ id: '1f44d', shortName: ':thumbsup:' }]}
			/>
			{emojiId && (
				<Reaction
					emojiProvider={emojiProvider}
					reaction={{ ari, containerAri, emojiId, count: 1, reacted: true }}
					onClick={() => setEmojiId(undefined)}
					onFocused={() => {}}
					onMouseEnter={() => {}}
				/>
			)}
		</>
	);
}

it('passes a picker selection to a reaction through the component exports', async () => {
	const user = userEvent.setup();
	renderWithIntl(<ReactionSelection />);

	await user.click(screen.getByRole('button', { name: 'Add a reaction' }));
	await user.click(await screen.findByRole('button', { name: /:thumbsup:/ }));
	const reaction = await screen.findByRole('button', { pressed: true });

	expect(reaction).toHaveAttribute('data-emoji-id', '1f44d');
	await user.click(reaction);
	expect(reaction).not.toBeInTheDocument();
});
