import type { ApprovedLinkDraftLink } from './approvedLinkDrafts';

/**
 * The Chat parameters that decide what the composer receives. A link's values for these must
 * equal an approved link's exactly. A parameter added here is compared as soon as it is added.
 */
export const LINK_DRAFT_CONTENT_KEYS: readonly (keyof ApprovedLinkDraftLink)[] = [
	'rovoChatPrompt',
	'rovoChatSkill',
	'rovoChatMode',
];
