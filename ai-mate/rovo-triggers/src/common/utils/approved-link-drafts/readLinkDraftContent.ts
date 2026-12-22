import { parseChatLinkDraftUrl } from '../chat-link-draft/parseChatLinkDraftUrl';
import { ROVO_PARAM_PREFIX } from '../params/constants';
import { CAMPAIGN_PARAM, toLinkLaunchSurface } from '../params/link-launch-outcome';
import type { ApprovedLinkDraftLink } from './approvedLinkDrafts';
import { LINK_DRAFT_CONTENT_KEYS } from './linkDraftContentKeys';

/** A launch's original input: a link's query, or what the in-product message helper was given. */
export type LinkDraftInput =
	| { entry: 'url'; query: URLSearchParams }
	| { entry: 'helper'; input: unknown };

type ContentKey = keyof ApprovedLinkDraftLink;

const CONTENT_KEYS: readonly string[] = LINK_DRAFT_CONTENT_KEYS;
const isContentKey = (key: string): key is ContentKey => CONTENT_KEYS.includes(key);

// The Chat parameters that say how the draft opens, and the values they may carry. They are
// allowed on a link with an approved draft and are not part of an entry.
const DELIVERY_FIELDS: Record<string, (value: string) => boolean> = {
	rovoChatPathway: (value) => value === 'chat',
	rovoChatTriggerOpen: (value) => value === 'true',
	rovoChatSurface: (value) => toLinkLaunchSurface(value) !== 'default',
};
const PATHWAY_KEY = 'rovoChatPathway';
const CHAT_KEY_PREFIX = ROVO_PARAM_PREFIX.toLowerCase();

// The fields a typed helper call may carry. The origin and the campaign are tracking only.
const PERMITTED_HELPER_FIELDS = ['prompt', 'skill', 'surface', 'campaign', 'atlOrigin'];

// Every Chat key must be spelled exactly, appear once and have a role. Nothing else Chat reads
// from a link is allowed: a conversation, an agent, attached context or a key Chat does not know.
const readQuery = (query: URLSearchParams): ApprovedLinkDraftLink | undefined => {
	const content: Partial<Record<ContentKey, string>> = {};
	const seen = new Set<string>();
	for (const [key, value] of query) {
		// Tracking only: its presence, value and number of occurrences change nothing.
		if (key === CAMPAIGN_PARAM || !key.toLowerCase().startsWith(CHAT_KEY_PREFIX)) {
			continue;
		}
		const isDelivery =
			// @ts-expect-error - TS2532/TS2722 - Multiple new diagnostics on this line: TS2532, TS2722.
			Object.prototype.hasOwnProperty.call(DELIVERY_FIELDS, key) && DELIVERY_FIELDS[key](value);
		if (seen.has(key) || !(isContentKey(key) || isDelivery)) {
			return undefined;
		}
		seen.add(key);
		if (isContentKey(key)) {
			content[key] = value;
		}
	}
	const { rovoChatPrompt } = content;
	return seen.has(PATHWAY_KEY) && rovoChatPrompt !== undefined
		? { ...content, rovoChatPrompt }
		: undefined;
};

const readHelperInput = (input: unknown): ApprovedLinkDraftLink | undefined => {
	if (typeof input !== 'object' || input === null || Array.isArray(input)) {
		return undefined;
	}
	if ('url' in input) {
		// Only the URL is checked, by the rules for a link. `isChatLink` is not read: a URL without
		// `rovoChatPathway=chat` matches no entry and keeps the review banner.
		const url = parseChatLinkDraftUrl(input.url);
		return url ? readQuery(url.searchParams) : undefined;
	}
	const { prompt, skill, surface }: { prompt?: unknown; skill?: unknown; surface?: unknown } =
		input;
	if (
		typeof prompt !== 'string' ||
		(skill !== undefined && typeof skill !== 'string') ||
		!Object.keys(input).every((key) => PERMITTED_HELPER_FIELDS.includes(key)) ||
		(surface !== undefined && toLinkLaunchSurface(surface) === 'default')
	) {
		return undefined;
	}
	return { rovoChatPrompt: prompt, ...(skill !== undefined && { rovoChatSkill: skill }) };
};

/**
 * The content of a launch's original input, in the form an entry of `approvedLinkDrafts.ts`
 * holds it, or undefined when the input carries something no entry can approve.
 */
export const readLinkDraftContent = (source: LinkDraftInput): ApprovedLinkDraftLink | undefined =>
	source.entry === 'url' ? readQuery(source.query) : readHelperInput(source.input);
