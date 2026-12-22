import type { ChatLinkDraftSurface } from '../../../types';
import { DROPPED_PARAM_VALUE } from '../params/constants';
import { getRovoParams } from '../params/index';
import { readCampaignId, toCampaignId } from '../params/link-launch-outcome';
import { ATL_ORIGIN_PARAM } from './atlOriginParam';
import { parseChatLinkDraftUrl } from './parseChatLinkDraftUrl';

/** A link's fields. A link can name a skill and carry no prompt, so the prompt is optional. */
export type ChatLinkFields = {
	prompt?: string;
	skill?: string;
	surface?: ChatLinkDraftSurface;
	// The button URL's or the input's origin, as written. Only its shape has been checked.
	atlOrigin?: string;
	campaignId?: string;
};

// Keyed by the surface type, so a surface added to the type has to be added here to compile.
const SURFACES: Record<ChatLinkDraftSurface, true> = { sidebar: true, 'mini-modal': true };

const isSurface = (surface: unknown): surface is ChatLinkDraftSurface =>
	typeof surface === 'string' && Object.prototype.hasOwnProperty.call(SURFACES, surface);

// An origin is URL-safe base64 of a short JSON object. Only that shape is checked here, so text
// of any other kind cannot ride along. The page that loads the link validates the content, with
// the origin tracing library this public package cannot depend on.
const ATL_ORIGIN_SHAPE = /^[A-Za-z0-9_-]{1,256}={0,2}$/;

const toAtlOrigin = (atlOrigin: unknown): string | undefined =>
	typeof atlOrigin === 'string' && ATL_ORIGIN_SHAPE.test(atlOrigin) ? atlOrigin : undefined;

// A prompt with an unpaired surrogate cannot be written into a link.
const canBeEncoded = (prompt: string): boolean => {
	try {
		encodeURIComponent(prompt);
		return true;
	} catch {
		return false;
	}
};

const isUsablePrompt = (prompt: unknown): prompt is string =>
	typeof prompt === 'string' &&
	prompt.trim().length > 0 &&
	prompt !== DROPPED_PARAM_VALUE &&
	canBeEncoded(prompt);

const toFields = (
	prompt: unknown,
	skill: unknown,
	surface: unknown,
	campaignId: string | undefined,
	atlOrigin: string | undefined,
): ChatLinkFields => ({
	...(isUsablePrompt(prompt) && { prompt }),
	...(typeof skill === 'string' && { skill }),
	// An unknown surface is ignored, as an unknown link value is, and Chat opens in its default.
	...(isSurface(surface) && { surface }),
	...(atlOrigin !== undefined && { atlOrigin }),
	...(campaignId !== undefined && { campaignId }),
});

const readUrl = (url: unknown, isChatLink: boolean): ChatLinkFields | undefined => {
	const parsed = parseChatLinkDraftUrl(url);
	if (!parsed) {
		return undefined;
	}
	// The reader a direct link goes through, so decoding and repeated keys resolve the same way.
	const params: { pathway?: unknown; prompt?: unknown; skill?: unknown; surface?: unknown } =
		getRovoParams(parsed.href);
	// Other pathways carry a prompt too, so a URL is a Chat link only by its pathway, unless the
	// caller says it is one. This is the only place the pathway of helper input is checked.
	if (!isChatLink && params.pathway !== 'chat') {
		return undefined;
	}
	// The join keys are read as a link's are.
	return toFields(
		params.prompt,
		params.skill,
		params.surface,
		readCampaignId(parsed.searchParams),
		toAtlOrigin(parsed.searchParams.get(ATL_ORIGIN_PARAM)),
	);
};

/**
 * Reduces helper input, a button URL or a link's fields by name, to the link fields Chat acts on,
 * or undefined when it is not a chat link. A prompt Chat would not use is left out. Only the query
 * of a URL is read: nothing here or downstream navigates to it. The draft helper, Chat and the
 * in-product send path all read input through this, so a link reads the same way for each.
 */
export const readChatLinkFields = (input: unknown): ChatLinkFields | undefined => {
	if (typeof input !== 'object' || input === null) {
		return undefined;
	}
	if ('url' in input) {
		// Only exactly true counts, so a relayed value of another kind cannot skip the check.
		return readUrl(input.url, 'isChatLink' in input && input.isChatLink === true);
	}
	const {
		prompt,
		skill,
		surface,
		campaign,
		atlOrigin,
	}: {
		prompt?: unknown;
		skill?: unknown;
		surface?: unknown;
		campaign?: unknown;
		atlOrigin?: unknown;
	} = input;
	return toFields(prompt, skill, surface, toCampaignId(campaign), toAtlOrigin(atlOrigin));
};
