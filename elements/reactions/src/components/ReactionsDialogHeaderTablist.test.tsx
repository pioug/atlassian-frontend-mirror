import React from 'react';

import { screen, within } from '@testing-library/react';

import type { EmojiProvider } from '@atlaskit/emoji/types';
import Tabs from '@atlaskit/tabs/tabs';
import { getTestEmojiResource } from '@atlaskit/util-data-test/get-test-emoji-resource';
import { skipAutoA11y } from '@atlassian/a11y-jest-testing/skip-decorator';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { renderWithIntl } from '../__tests__/_testing-library';
import { ReactionsDialogHeader } from './ReactionsDialogHeader';

jest.mock('@atlaskit/emoji/resourced-emoji', () => ({
	__esModule: true,
	default: ({ emojiId }: { emojiId: { id: string } }) => <span>{emojiId.id}</span>,
}));

// The real modal chrome needs a Modal parent; the tablist structure is what matters here.
jest.mock('@atlaskit/modal-dialog/modal-header', () => ({
	__esModule: true,
	default: ({ children }: React.PropsWithChildren) => <header>{children}</header>,
}));
jest.mock('@atlaskit/modal-dialog/modal-title', () => ({
	__esModule: true,
	default: ({ children }: React.PropsWithChildren) => <>{children}</>,
}));

const reactions = [
	{ ari: 'item', containerAri: 'container', emojiId: '1f44d', count: 1, reacted: false },
	{ ari: 'item', containerAri: 'container', emojiId: '1f44e', count: 2, reacted: false },
];

// Page 1 of 3 renders the next-page control but not the previous-page one.
const renderHeader = () => {
	const emojiProvider: Promise<EmojiProvider> = getTestEmojiResource();

	return renderWithIntl(
		<Tabs id="reactions-dialog-tabs">
			<ReactionsDialogHeader
				currentPage={1}
				currentReactions={reactions}
				emojiProvider={emojiProvider}
				handleNextPage={jest.fn()}
				handlePreviousPage={jest.fn()}
				maxPages={3}
				totalReactionsCount={3}
			/>
		</Tabs>,
	);
};

describe('ReactionsDialogHeader tablist structure', () => {
	it('lets the tablist own nothing but tabs when the accessibility fix is enabled', async () => {
		passGate('platform_ally_emoji_fixes_various_2');
		const { container } = renderHeader();

		const tablist = screen.getByRole('tablist');
		const tabs = within(tablist).getAllByRole('tab');
		expect(tabs).toHaveLength(reactions.length);

		// The pagination control is a sibling of the tablist rather than one of its children.
		expect(
			within(tablist).queryByRole('button', { name: 'Right Navigate' }),
		).not.toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'Right Navigate' })).toBeInTheDocument();

		// TabList sizes the set from its own children, so dropping the button makes this honest.
		tabs.forEach((tab) => {
			expect(tab).toHaveAttribute('aria-setsize', String(reactions.length));
		});

		// aria-required-children is resolved. The one violation left is the dangling aria-controls
		// tracked by ENGHEALTH-74085 — drop this count to 0 when that lands.
		await expect(container).toBeAccessible({ violationCount: 1 });
	});

	it(
		'preserves the existing tablist contents when the accessibility fix is disabled',
		// The automatic audit is skipped because this renders the violation the gate still hides.
		skipAutoA11y(() => {
			failGate('platform_ally_emoji_fixes_various_2');
			renderHeader();

			const tablist = screen.getByRole('tablist');
			const tabs = within(tablist).getAllByRole('tab');
			expect(tabs).toHaveLength(reactions.length);
			expect(within(tablist).getByRole('button', { name: 'Right Navigate' })).toBeInTheDocument();
			// The button counts towards the set size while it sits inside the tablist.
			expect(tabs[0]).toHaveAttribute('aria-setsize', String(reactions.length + 1));
		}),
	);
});
