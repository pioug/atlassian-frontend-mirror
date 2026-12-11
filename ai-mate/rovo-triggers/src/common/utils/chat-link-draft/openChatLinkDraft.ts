import { fg } from '@atlaskit/platform-feature-flags/fg';

import { publish } from '../../../main';
import { type ChatLinkDraftInput, Topics } from '../../../types';
import { ROVO_VALID_PARAMS } from '../params/constants';
import { getQueryPartName } from '../params/getQueryPartName';
import { getRovoParamName } from '../params/getRovoParamName';
import { HELPER_LINK_PATHWAY } from '../params/helperLinkPathway';
import { addPrefix, getRovoParams } from '../params/index';
import { hasPendingLinkHydration } from '../params/link-launch';
import { CAMPAIGN_PARAM } from '../params/link-launch-outcome';
import type { ValidParam } from '../params/types';
import { ATL_ORIGIN_PARAM } from './atlOriginParam';
import { getChatLinkDraftLaunchFields } from './getChatLinkDraftLaunchFields';
import { navigateToUrl } from './navigateToUrl';
import { type ChatLinkDraftFields, readChatLinkDraftInput } from './readChatLinkDraftInput';

/**
 * - `opened`: something on this page claimed the launch during the call. It then owns delivery,
 *   also when a subscriber failed afterwards. It does not confirm that the draft is on screen.
 * - `navigated`: nothing claimed it, so the helper started loading the equivalent link. It does
 *   not confirm that the page opens Chat once it has loaded.
 * - `blocked`: the launch is usable, but nothing claimed it and loading a link would replace Chat
 *   state: state the page's address already carries, or a link the page was opened with whose
 *   draft Chat has not shown yet. Nothing was opened or loaded, and the caller should not load a
 *   link of its own either.
 * - `rejected`: the input is not a usable chat link, or the rollout is off. Nothing was opened or
 *   loaded, and the caller can do what it did before the helper.
 */
export type ChatLinkDraftResult = 'opened' | 'navigated' | 'blocked' | 'rejected';

// The event has a source of its own, not `ai-mate` or `input-prompt-box`, because Jira ignores a
// requested surface for those two.
const CHAT_LINK_DRAFT_SOURCE = 'chat-link-draft';
const CLOUD_ID_NAME: ValidParam = 'cloudId';
const CLOUD_ID_PARAM = addPrefix(CLOUD_ID_NAME);
const PATHWAY_NAME: ValidParam = 'pathway';
// Home keeps a chat it has not started yet under this key, beside the Chat params.
const PENDING_CHAT_ID_PARAM = 'rovoPendingChatId';

const isChatParamName = (name: string): name is ValidParam =>
	(ROVO_VALID_PARAMS as readonly string[]).includes(name);

// Whether the page's own address already carries Chat state: a param Chat reads other than the
// site, or a pending chat. Home's Chat page keeps its view there (a Space, the Library, a
// conversation), and a launch Chat has not consumed yet sits there too. The link below would
// replace that state with this launch's, so such a page is not loaded again. Each host's rules for
// what the state means are not repeated here: any of it, with any value, counts. The one exception
// is the plain chat pathway, which the link writes itself and Home leaves in the address of an
// empty chat.
// Keys are named the way the link reader names them, and the raw query is read so an unreadable
// value hides nothing.
const hasChatStateInAddress = (): boolean =>
	Array.from(new URLSearchParams(window.location.search)).some(([key, value]) => {
		if (key === PENDING_CHAT_ID_PARAM) {
			return true;
		}
		const name = getRovoParamName(key);
		if (name === undefined || !isChatParamName(name) || name === CLOUD_ID_NAME) {
			return false;
		}
		return !(name === PATHWAY_NAME && value === HELPER_LINK_PATHWAY);
	});

const toQueryPart = ([name, value]: [string, string]): string =>
	`${name}=${encodeURIComponent(value)}`;

// The same page with only this launch's Chat params. The URL the caller passed is never loaded.
const getLinkUrl = (fields: ChatLinkDraftFields): string => {
	const { atlOrigin, campaignId } = fields;
	const { origin, pathname, search, hash } = window.location;
	// The page's own query parts are copied as written, so its router reads the same values after
	// the reload. Every `rovoChat` key is left out. The only one Chat reads that a page can have
	// here is the site, which is written back below; a key Chat does not read is dropped.
	// An origin on the page belongs to the visit that opened it, not to this launch, so it is left
	// out as well.
	const pageParts = (search ? search.slice(1).split('&') : []).filter((part) => {
		const name = getQueryPartName(part);
		return name !== ATL_ORIGIN_PARAM && getRovoParamName(name) === undefined;
	});
	// The fields Chat stages in place, plus the open trigger.
	const launchFields = { ...getChatLinkDraftLaunchFields(fields), triggerOpen: true };
	const launchParts = Object.entries(launchFields)
		.filter(([, value]) => value !== undefined)
		.map(([name, value]): [string, string] => [
			addPrefix(name as ValidParam),
			// Chat decodes every value twice. Encoding each twice keeps one such as "50% off" intact.
			encodeURIComponent(String(value)),
		]);
	// Home reads the site from the cloud ID, so the one in effect stays. It is read the way Home
	// reads it, which accepts more than one spelling of the key and takes the last value, and is
	// written back under the one key.
	// An empty value is kept too, because Home treats it as a given site.
	const { cloudId } = getRovoParams();
	if (cloudId !== undefined) {
		launchParts.unshift([CLOUD_ID_PARAM, encodeURIComponent(cloudId)]);
	}
	// The button URL's origin goes with the launch, so the landing is attributed to the click.
	if (atlOrigin !== undefined) {
		launchParts.push([ATL_ORIGIN_PARAM, atlOrigin]);
	}
	// The page that loads the link records the campaign ID.
	if (campaignId !== undefined) {
		launchParts.push([CAMPAIGN_PARAM, campaignId]);
	}
	// The requested surface is left out. Chat opened from a URL does not read it yet, so it would
	// change nothing and stay behind in the address bar.
	return `${origin}${pathname}?${[...pageParts, ...launchParts.map(toQueryPart)].join('&')}${hash}`;
};

/**
 * Opens a link's prompt in Rovo Chat on the current site as an editable draft. It never sends the
 * prompt. Pass the button URL an in-product message is configured with, or the link's fields.
 *
 * When Chat on the page takes the launch, the draft opens in place with no reload. Otherwise the
 * call loads the equivalent link, so the page reloads, unless that would replace Chat state (see
 * `'blocked'`). A launch goes one way or the other, never both, so the draft is delivered at most
 * once.
 *
 * The link carries the prompt in the page's request URL, where request logs can keep it. Pass
 * only copy a message is configured with, never text the user typed or text taken from the page.
 */
export const openChatLinkDraft = (input: ChatLinkDraftInput): ChatLinkDraftResult => {
	const fields = readChatLinkDraftInput(input);
	if (!fields) {
		return 'rejected';
	}
	// The rollout gates are read only for a launch that can go ahead, so other calls do not log an
	// exposure for them. Reading a URL above can already have read the link reader's own gates.
	// With the rollout off the helper does nothing, and the caller keeps what it does today.
	if (!fg('rovo_chat_campaign_new_params')) {
		return 'rejected';
	}
	// Chat removes the prompt from the address bar once the draft is in. Without the URL fixes that
	// cleanup drops the page's own query and hash, which the link below was built to keep.
	if (!fg('rovo_chat_url_param_fixes')) {
		return 'rejected';
	}
	// The legacy link reader drops every Chat param when one of them cannot be decoded, which
	// would lose the page's site or this launch after the reload.
	if (!fg('rovo_chat_params_single_decode')) {
		return 'rejected';
	}

	let isSettled = false;
	try {
		publish(Topics.AI_MATE, {
			type: 'chat-link-draft',
			source: CHAT_LINK_DRAFT_SOURCE,
			data: {
				input,
				claim: () => {
					if (isSettled) {
						return false;
					}
					isSettled = true;
					return true;
				},
			},
		});
	} catch (error) {
		// Subscribers run during publish and one that throws stops the rest. A claim made before
		// the error stands: whoever claimed the launch owns its delivery and its recovery.
		// The error is thrown again afterwards so error tracking still sees the broken subscriber.
		// Delivery comes first, so a page that unloads for the link can lose the report.
		setTimeout(() => {
			throw error;
		});
	}
	if (isSettled) {
		return 'opened';
	}

	// Subscribers run during publish. Nothing can claim the launch from here on.
	isSettled = true;
	// Read after subscribers have run, since they can change the address, for example by opening a
	// Space or a conversation. The link is built from the same address just below.
	// A link the page was opened with can already be out of the address and waiting for Chat.
	// Loading this launch's link would discard it too.
	if (hasChatStateInAddress() || hasPendingLinkHydration('address')) {
		return 'blocked';
	}
	navigateToUrl(getLinkUrl(fields));
	return 'navigated';
};
