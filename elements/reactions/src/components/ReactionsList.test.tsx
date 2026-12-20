import React from 'react';

import { render, screen } from '@testing-library/react';

import { type ProfileCardWrapper, type ReactionSummary } from '../types';
import { ReactionsList } from './ReactionsList';
import { ReactionView, type ReactionViewProps } from './ReactionView';

jest.mock('./ReactionView', () => ({
	ReactionView: jest.fn(({ reaction }: ReactionViewProps) => (
		<div data-testid="selected-reaction">{reaction.emojiId}</div>
	)),
}));

const reaction = {
	ari: 'item',
	containerAri: 'container',
	count: 1,
	reacted: false,
};
const reactions: ReactionSummary[] = [
	{ ...reaction, emojiId: '1f44d' },
	{ ...reaction, emojiId: '2764' },
];
const ProfileWrapper: ProfileCardWrapper = ({ children }) => <>{children}</>;

it('renders only the selected reaction and forwards its profile wrapper', () => {
	const { rerender } = render(
		<ReactionsList
			reactions={reactions}
			selectedEmojiId="1f44d"
			ProfileCardWrapper={ProfileWrapper}
		/>,
	);

	expect(screen.getAllByTestId('selected-reaction')).toHaveLength(1);
	expect(screen.getByTestId('selected-reaction')).toHaveTextContent('1f44d');
	const renderCalls = jest.mocked(ReactionView).mock.calls;
	// @ts-expect-error - TS2532 - Object is possibly undefined.
	expect(renderCalls[renderCalls.length - 1][0]).toEqual({
		reaction: reactions[0],
		ProfileCardWrapper: ProfileWrapper,
	});

	rerender(<ReactionsList reactions={reactions} selectedEmojiId="2764" />);

	expect(screen.getAllByTestId('selected-reaction')).toHaveLength(1);
	expect(screen.getByTestId('selected-reaction')).toHaveTextContent('2764');
});

it.each([{ reactions }, { reactions: [] }])(
	'renders no panel when the selection is missing',
	async (props) => {
		const { container } = render(<ReactionsList {...props} selectedEmojiId="missing" />);

		expect(screen.queryByTestId('selected-reaction')).not.toBeInTheDocument();
		await expect(container).toBeAccessible();
	},
);
