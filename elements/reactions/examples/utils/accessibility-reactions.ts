import { getMockEmojisForReactions } from '@atlaskit/editor-test-helpers/mock-emojis';
import type { EmojiId, EmojiProvider } from '@atlaskit/emoji/types';
import { currentUser, getEmojiProvider } from '@atlaskit/util-data-test/get-emoji-provider';

import type { ReactionSummary } from '../../src/types/reaction';

export const emojiProvider: Promise<EmojiProvider> = getEmojiProvider(
	{ currentUser },
	getMockEmojisForReactions,
);

export const thumbsUp: EmojiId = { id: '1f44d', shortName: ':thumbsup:' };

export const grinningFace: EmojiId = { id: '1f600', shortName: ':grinning:' };

export const reactions: [ReactionSummary, ReactionSummary] = [
	{
		ari: 'item',
		containerAri: 'container',
		count: 2,
		emojiId: '1f600',
		reacted: false,
		users: [
			{ id: 'zoe', displayName: 'Zoe Foster' },
			{ id: 'avery', displayName: 'Avery Chen', agent: { name: 'Design reviewer' } },
		],
	},
	{
		ari: 'item',
		containerAri: 'container',
		count: 8,
		emojiId: '1f44d',
		reacted: true,
		users: [{ id: 'casey', displayName: 'Casey Park' }],
	},
];
