import { AGENT_MENTION_LOAD_ERROR_ID, type MentionDescription } from '@atlaskit/mention/types';

import { INVITE_ITEM_DESCRIPTION } from '../InviteItem';

// Ignored via go/ees005
// eslint-disable-next-line require-unicode-regexp
const SUFFIX_WITH_EXTRA_WORDS_REGEX = /\s[^\s]+\s/;

// Ignored via go/ees005
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const isTeamType = (userType: any): boolean => userType === 'TEAM';

// Ignored via go/ees005
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const isTeamStats = (stat: any): boolean => stat && !isNaN(stat.teamMentionDuration);

export const isInviteItem = (mention: MentionDescription): boolean =>
	mention && mention.id === INVITE_ITEM_DESCRIPTION.id;

const isAgentUserType = (userType: string | undefined): boolean =>
	userType === 'APP' || userType === 'AGENT';

export const isAgentMention = (
	mention: Pick<MentionDescription, 'appType' | 'userType'>,
): boolean => isAgentUserType(mention.userType) || mention.appType === 'agent';

/**
 * True when the mention is explicitly an agent, not a generic APP/bot.
 * Prefer this over `isAgentMention` when ordering the search display
 * list — bare `userType: 'APP'` is a bot unless `appType === 'agent'`.
 */
export const isExplicitAgentMention = (
	mention: Pick<MentionDescription, 'appType' | 'userType'>,
): boolean => mention.appType === 'agent' || mention.userType === 'AGENT';

export const isAgentMentionLoadError = (
	mention:
		| (Partial<Pick<MentionDescription, 'appType' | 'id' | 'isPlaceholder' | 'userType'>> & {
				placeholderType?: string;
		  })
		| undefined,
): boolean =>
	mention?.id === AGENT_MENTION_LOAD_ERROR_ID &&
	mention.isPlaceholder === true &&
	mention.placeholderType === 'error' &&
	mention.appType === 'agent';

/**
 * Connect/app bots and teams. Explicit agents are excluded so they can be
 * lifted above this group in the hardcoded display order.
 */
export const isBotOrTeamMention = (
	mention: Pick<MentionDescription, 'appType' | 'userType'>,
): boolean => {
	if (isExplicitAgentMention(mention)) {
		return false;
	}
	return mention.userType === 'TEAM' || mention.userType === 'APP';
};

type MentionDisplayGroup = 'people' | 'agents' | 'bots-teams';

export const getMentionDisplayGroup = (
	mention: Pick<MentionDescription, 'appType' | 'userType'>,
): MentionDisplayGroup => {
	if (isExplicitAgentMention(mention)) {
		return 'agents';
	}
	if (isBotOrTeamMention(mention)) {
		return 'bots-teams';
	}
	return 'people';
};

// Preserve provider order within each group, including when several names match exactly.
export const orderMentionsForDisplay = <
	T extends Pick<MentionDescription, 'appType' | 'userType' | 'name'>,
>(
	mentions: readonly T[],
	query: string = '',
): T[] => {
	const groups: Record<MentionDisplayGroup, T[]> = { people: [], agents: [], 'bots-teams': [] };
	for (const mention of mentions) {
		groups[getMentionDisplayGroup(mention)].push(mention);
	}

	const grouped = [...groups.people, ...groups.agents, ...groups['bots-teams']];
	const normalizedQuery = query.trim().toLowerCase();
	if (!normalizedQuery) {
		return grouped;
	}

	const exact: T[] = [];
	const other: T[] = [];
	for (const mention of grouped) {
		if (mention.name?.trim().toLowerCase() === normalizedQuery) {
			exact.push(mention);
		} else {
			other.push(mention);
		}
	}
	return [...exact, ...other];
};

export const MENTION_SECTION_LIMIT = 5;

// Typed searches hide the section headings but keep the People and Agents limits.
export const limitMentionSearchResults = (mentions: MentionDescription[]): MentionDescription[] => {
	const counts = { people: 0, agents: 0 };
	return mentions.filter((mention) => {
		const group = getMentionDisplayGroup(mention);
		if (group === 'bots-teams' || isInviteItem(mention)) {
			return true;
		}
		counts[group] += 1;
		return counts[group] <= MENTION_SECTION_LIMIT;
	});
};

/**
 * Actions
 */
export const shouldKeepInviteItem = (query: string, firstQueryWithoutResults: string): boolean => {
	if (!firstQueryWithoutResults) {
		return true;
	}
	const lastIndexWithResults = firstQueryWithoutResults.length - 1;
	let suffix = query.slice(lastIndexWithResults);
	if (query[lastIndexWithResults - 1] === ' ') {
		suffix = ' ' + suffix;
	}
	const depletedExtraWords = SUFFIX_WITH_EXTRA_WORDS_REGEX.test(suffix);
	return !depletedExtraWords;
};
