import React, { useState } from 'react';

import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { type EmojiProvider } from '@atlaskit/emoji/types';
import { getTestEmojiResource } from '@atlaskit/util-data-test/get-test-emoji-resource';

import { renderWithIntl } from '../__tests__/_testing-library';
import { ari, containerAri } from '../MockReactionsClient';
import { ReactionsDialog } from './ReactionsDialog';
import { ReactionsDialogTrigger } from './ReactionsDialogTrigger';

const emojiProvider = getTestEmojiResource() as Promise<EmojiProvider>;
const reaction = {
	ari,
	containerAri,
	emojiId: '1f44d',
	count: 1,
	reacted: false,
	users: [{ id: 'ada', displayName: 'Ada' }],
};

function ReactionDetails() {
	const [isOpen, setIsOpen] = useState(false);

	return (
		<>
			<ReactionsDialogTrigger onClick={() => setIsOpen(true)} />
			{isOpen && (
				<ReactionsDialog
					emojiProvider={emojiProvider}
					handleCloseReactionsDialog={() => setIsOpen(false)}
					reactions={[reaction]}
					selectedEmojiId={reaction.emojiId}
				/>
			)}
		</>
	);
}

it('opens the reactions dialog from the standalone trigger with the keyboard', async () => {
	const user = userEvent.setup();
	renderWithIntl(<ReactionDetails />);

	const trigger = screen.getByRole('button', { name: 'View all user reactions' });
	await user.tab();
	expect(trigger).toHaveFocus();
	await user.keyboard('{Enter}');

	const dialog = await screen.findByRole('dialog');
	expect(within(dialog).getByText('Ada')).toBeInTheDocument();
	await user.keyboard('{Escape}');
	expect(dialog).not.toBeInTheDocument();
	expect(trigger).toHaveFocus();
});
