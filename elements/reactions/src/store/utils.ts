import {
	type Updater,
	type ReactionsReadyState,
	ReactionStatus,
	type ReactionSummary,
} from '../types';

const compareEmojiId = (l: string, r: string): number => {
	return l.localeCompare(r);
};

type ReactionSummarySortFunction = (a: ReactionSummary, b: ReactionSummary) => number;

const sortByRelevance: ReactionSummarySortFunction = (a: ReactionSummary, b: ReactionSummary) => {
	if (a.count > b.count) {
		return -1;
	} else if (a.count < b.count) {
		return 1;
	} else {
		return compareEmojiId(a.emojiId, b.emojiId);
	}
};

const sortByPreviousPosition = (reactions: ReactionSummary[]): ReactionSummarySortFunction => {
	type Indexes = { [emojiId: string]: number };
	const indexes = reactions.reduce<Indexes>((map, reaction, index) => {
		map[reaction.emojiId] = index;
		return map;
	}, {});

	const getPosition = ({ emojiId }: ReactionSummary) =>
		indexes[emojiId] === undefined ? reactions.length : indexes[emojiId];

	return (a, b) => getPosition(a) - getPosition(b);
};

export const readyState = (reactions: ReactionSummary[]): ReactionsReadyState => ({
	status: ReactionStatus.ready,
	reactions: reactions.filter((reaction) => reaction.count > 0),
});

export const byEmojiId =
	(emojiId: string) =>
	(reaction: ReactionSummary): boolean =>
		reaction.emojiId === emojiId;

export const addOne = (reaction: ReactionSummary): ReactionSummary => ({
	...reaction,
	count: reaction.count + 1,
	reacted: true,
});

export const removeOne = (reaction: ReactionSummary): ReactionSummary => ({
	...reaction,
	count: reaction.count - 1,
	reacted: false,
});

export function updateByEmojiId(
	emojiId: string,
	updater: ReactionSummary,
): (reaction: ReactionSummary) => ReactionSummary;
export function updateByEmojiId(
	emojiId: string,
	updater: Updater<ReactionSummary> | ReactionSummary,
): (reaction: ReactionSummary) => void | ReactionSummary;
export function updateByEmojiId(
	emojiId: string,
	updater: Updater<ReactionSummary> | ReactionSummary,
): (reaction: ReactionSummary) => void | ReactionSummary {
	return (reaction) =>
		reaction.emojiId === emojiId
			? updater instanceof Function
				? updater(reaction)
				: updater
			: reaction;
}

export const getReactionsSortFunction = (
	reactions?: ReactionSummary[],
): ReactionSummarySortFunction =>
	reactions && reactions.length ? sortByPreviousPosition(reactions) : sortByRelevance;

export const flattenAris = (a: string[], b: string[]): string[] => a.concat(b);

export function isRealErrorFromService(errorCode?: number): boolean {
	// we don't count 401 or 403 as a real error from services
	return !errorCode || !(errorCode === 401 || errorCode === 403);
}
