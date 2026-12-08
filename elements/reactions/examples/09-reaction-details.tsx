import React from 'react';

import { type EmojiProvider } from '@atlaskit/emoji/types';
import { getEmojiResource } from '@atlaskit/util-data-test/get-emoji-resource';

import { ConnectedReactionsView } from '../src/containers/ConnectedReactionsView/ConnectedReactionsView';
import { ari, containerAri, MockReactionsClient } from '../src/MockReactionsClient';
import { ExtendedReactions } from '../src/shared/constants';
import { type ReactionSummary } from '../src/types';
import { ExampleWrapper } from './utils';

const emojiProvider = getEmojiResource() as Promise<EmojiProvider>;

const reactions: ReactionSummary[] = [
	{
		ari,
		containerAri,
		emojiId: '1f44d',
		count: 6,
		reacted: false,
		users: [
			{
				id: 'ada',
				displayName: 'Ada',
				agent: { name: 'Research assistant' },
			},
			{ id: 'ben', displayName: 'Ben' },
			{ id: 'cora', displayName: 'Cora' },
			{ id: 'drew', displayName: 'Drew' },
			{ id: 'emma', displayName: 'Emma' },
			{ id: 'finn', displayName: 'Finn' },
		],
	},
	{
		ari,
		containerAri,
		emojiId: '1f525',
		count: 1,
		reacted: false,
		users: [{ id: 'grace', displayName: 'Grace' }],
	},
	...ExtendedReactions.filter(({ id }) => id !== '1f44d' && id !== '1f525')
		.slice(0, 7)
		.map(({ id }, index) => ({
			ari,
			containerAri,
			emojiId: id!,
			count: 1,
			reacted: false,
			users: [{ id: `person-${index}`, displayName: `Reactor ${index + 1}` }],
		})),
];

class ReactionDetailsClient extends MockReactionsClient {
	override getReactions() {
		return Promise.resolve({ [ari]: reactions });
	}

	override getDetailedReaction(reactionContainerAri: string, reactionAri: string, emojiId: string) {
		const reaction = reactions.find((entry) => entry.emojiId === emojiId);
		return reaction
			? Promise.resolve(reaction)
			: super.getDetailedReaction(reactionContainerAri, reactionAri, emojiId);
	}
}

export default function ReactionDetailsExample(): React.JSX.Element {
	return (
		<ExampleWrapper client={new ReactionDetailsClient()}>
			{(store) => (
				<ConnectedReactionsView
					ari={ari}
					containerAri={containerAri}
					emojiProvider={emojiProvider}
					store={store}
					allowUserDialog
				/>
			)}
		</ExampleWrapper>
	);
}
