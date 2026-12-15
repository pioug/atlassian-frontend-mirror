import React from 'react';

import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import type { EmojiProvider } from '@atlaskit/emoji/types';
import { grinEmoji } from '@atlaskit/util-data-test/emoji-samples';
import { getTestEmojiResource } from '@atlaskit/util-data-test/get-test-emoji-resource';

import { renderWithIntl } from '../__tests__/_testing-library';
import { ReactionsDialogHeader } from './ReactionsDialogHeader';

jest.mock('@atlaskit/emoji/resourced-emoji', () => ({
	__esModule: true,
	default: ({ emojiId }: { emojiId: { id: string } }) => <span>{emojiId.id}</span>,
}));

// Isolate header behaviour from the modal focus manager and linked tab panels.
jest.mock('@atlaskit/tabs/tab', () => ({
	__esModule: true,
	default: ({ children }: React.PropsWithChildren) => <button type="button">{children}</button>,
}));
jest.mock('@atlaskit/tabs/tab-list', () => ({
	__esModule: true,
	default: ({ children }: React.PropsWithChildren) => (
		<div role="group" aria-label="Reaction tabs">
			{children}
		</div>
	),
}));

jest.mock('@atlaskit/modal-dialog/modal-header', () => ({
	__esModule: true,
	default: ({ children }: React.PropsWithChildren) => <header>{children}</header>,
}));
jest.mock('@atlaskit/modal-dialog/modal-title', () => ({
	__esModule: true,
	default: ({ children }: React.PropsWithChildren) => <>{children}</>,
}));

const reaction = {
	ari: 'item',
	containerAri: 'container',
	emojiId: '1f44d',
	count: 1,
	reacted: false,
};

const renderHeader = (
	overrides: Partial<React.ComponentProps<typeof ReactionsDialogHeader>> = {},
) => {
	const findByEmojiId = jest
		.fn<ReturnType<EmojiProvider['findByEmojiId']>, Parameters<EmojiProvider['findByEmojiId']>>()
		.mockResolvedValue({ ...grinEmoji(), name: 'thumbs up' });
	const fixtureProvider: Promise<EmojiProvider> = getTestEmojiResource();
	const emojiProvider = fixtureProvider.then((provider) =>
		Object.assign(provider, { findByEmojiId }),
	);
	const handleNextPage = jest.fn();
	const handlePreviousPage = jest.fn();

	renderWithIntl(
		<ReactionsDialogHeader
			currentPage={1}
			currentReactions={[reaction]}
			emojiProvider={emojiProvider}
			handleNextPage={handleNextPage}
			handlePreviousPage={handlePreviousPage}
			maxPages={1}
			totalReactionsCount={1}
			{...overrides}
		/>,
	);

	return { findByEmojiId, handleNextPage, handlePreviousPage };
};

it('renders the total and the current page of emoji tabs without navigation for a single page', () => {
	renderHeader();

	expect(screen.getByText('1 total reaction')).toBeInTheDocument();
	const tab = within(screen.getByRole('group', { name: 'Reaction tabs' })).getByRole('button');
	expect(within(tab).getByText('1f44d')).toBeInTheDocument();
	expect(within(tab).getByText('1')).toBeInTheDocument();
	expect(screen.queryByRole('button', { name: 'Left Navigate' })).not.toBeInTheDocument();
	expect(screen.queryByRole('button', { name: 'Right Navigate' })).not.toBeInTheDocument();
});

it.each([
	{ currentPage: 1, previous: false, next: true },
	{ currentPage: 2, previous: true, next: true },
	{ currentPage: 3, previous: true, next: false },
])(
	'shows only available pagination actions on page $currentPage',
	async ({ currentPage, previous, next }) => {
		const user = userEvent.setup();
		const { handleNextPage, handlePreviousPage } = renderHeader({ currentPage, maxPages: 3 });
		const left = screen.queryByRole('button', { name: 'Left Navigate' });
		const right = screen.queryByRole('button', { name: 'Right Navigate' });

		expect(Boolean(left)).toBe(previous);
		expect(Boolean(right)).toBe(next);
		if (left) {
			await user.click(left);
		}
		if (right) {
			await user.click(right);
		}
		expect(handlePreviousPage).toHaveBeenCalledTimes(Number(previous));
		expect(handleNextPage).toHaveBeenCalledTimes(Number(next));
	},
);

it('looks up the name on focus and reuses the cached name on hover', async () => {
	const { findByEmojiId } = renderHeader();
	const tab = within(screen.getByRole('group', { name: 'Reaction tabs' })).getByRole('button');
	expect(findByEmojiId).not.toHaveBeenCalled();

	const user = userEvent.setup();
	await user.tab();
	expect(tab).toHaveFocus();
	await waitFor(() => expect(findByEmojiId).toHaveBeenCalledWith({ id: '1f44d', shortName: '' }));
	expect(findByEmojiId).toHaveBeenCalledTimes(1);

	await user.hover(within(tab).getByText('1f44d'));
	expect(await screen.findByRole('tooltip')).toHaveTextContent('Thumbs Up');
	expect(findByEmojiId).toHaveBeenCalledTimes(1);
});
