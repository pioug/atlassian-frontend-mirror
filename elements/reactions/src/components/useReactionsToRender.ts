import { useMemo } from 'react';

import { type QuickReactionEmojiSummary, type ReactionSummary } from '../types';

/**
 * The reactions to render, in display order and sorted by count
 */
export const useReactionsToRender = ({
	hideDefaultReactions,
	quickReactionEmojis,
	reactions,
}: {
	hideDefaultReactions: boolean;
	quickReactionEmojis?: QuickReactionEmojiSummary;
	reactions: ReactionSummary[];
}): {
	memorizedReactions: ReactionSummary[];
	sortedReactions: ReactionSummary[];
} => {
	/**
	 * Get the reactions that we want to render are any reactions with a count greater than zero as well as any default emoji not already shown
	 */
	const memorizedReactions = useMemo(() => {
		//
		/**
		 * If reactions not empty, don't show quick reactions Pre defined emoji or if its empty and default reactions not hidden => return the current list of reactions
		 */
		if (
			(reactions.length === 0 && hideDefaultReactions) ||
			reactions.length > 0 ||
			!quickReactionEmojis
		) {
			return reactions;
		}

		// add any missing default reactions
		const { ari, containerAri, emojiIds } = quickReactionEmojis;
		const items: ReactionSummary[] = emojiIds
			.filter((emojiId) => !reactions.some((reaction) => reaction.emojiId === emojiId))
			.map((emojiId) => {
				return {
					ari,
					containerAri,
					emojiId,
					count: 0,
					reacted: false,
				};
			});
		return reactions.concat(items);
	}, [quickReactionEmojis, reactions, hideDefaultReactions]);

	const sortedReactions = useMemo(() => {
		return [...memorizedReactions].sort((a, b) => b?.count - a?.count);
	}, [memorizedReactions]);

	return { memorizedReactions, sortedReactions };
};
