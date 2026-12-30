import { fg } from '@atlaskit/platform-feature-flags/fg';

import { getApprovedLinkDraftPrompt } from '../approved-link-drafts/getApprovedLinkDraftPrompt';
import {
	readLinkDraftContent,
	type LinkDraftInput,
} from '../approved-link-drafts/readLinkDraftContent';
import { ATL_ORIGIN_PARAM } from '../chat-link-draft/atlOriginParam';
import { readChatLinkDraftInput } from '../chat-link-draft/readChatLinkDraftInput';
import {
	BROWSE_SKILLS,
	buildLinkLaunchFields,
	isLinkSkillEnabled,
	readLinkSkill,
	type HelperCarriedLinkLaunchField,
	type LinkLaunchFields,
} from './buildLinkLaunchFields';
import { DROPPED_PARAM_VALUE, ROVO_PARAM_PREFIX } from './constants';
import { getRovoParams, updatePageRovoParams } from './index';
import {
	addLinkLaunchOutcomeListener,
	type LinkLaunchRecord,
	now,
	readLinkAttribution,
	reportLinkLaunchOutcome,
	toLinkLaunchSurface,
} from './link-launch-outcome';
import type { RovoChatLinkSurface, RovoChatParams } from './types';

/** A surface Chat read from a launch, or `default` when it read none. */
export type LinkLaunchSurface = 'sidebar' | 'mini-modal' | 'default';

export type LinkSkillFallback = 'skill-unavailable' | 'skill-timeout';

/** A launch's record, and whether the launch only opens the skill browser. */
export type LinkLaunchRecordWithBrowse = LinkLaunchRecord & { browseOnly?: boolean };

/**
 * Why Chat did not finish a launch it took as the link asked, or `none` when it did. The catalog
 * describes each. The surface reasons are for a launch Chat finished in another surface.
 */
export type LinkLaunchFallbackReason =
	| 'none'
	| 'surfaceUnavailable'
	| 'surfaceForced'
	| 'unknownValue'
	| 'unsentContent'
	| 'userEdited'
	| 'prefillFailed'
	| LinkSkillFallback
	| 'expired'
	| 'conversationChanged'
	| 'chatClosed'
	| 'navigatedAway'
	| 'pageHidden'
	| 'superseded'
	| 'disabled'
	| 'cancelled';

/**
 * The attributes of one `rovoChatLink handled` event, described in Chat's event catalog
 * (`conversation-assistant/docs/rovo-chat-link-handled-event-catalog.yaml`). No URL, prompt or
 * other free text is recorded.
 */
export type LinkLaunchOutcome = {
	/** `send` is a click `sendChatLink` sent, which requests no draft and records no time to open. */
	entry: 'link' | 'helper' | 'send';
	requestedDraft: boolean;
	requestedOpen: boolean;
	requestedSurface: LinkLaunchSurface;
	appliedDraft: boolean;
	reviewBannerHidden: boolean;
	appliedOpen: boolean;
	appliedSurface: LinkLaunchSurface;
	fallbackReason: LinkLaunchFallbackReason;
	timeToOpenMs?: number;
	legacyHandling: boolean;
	originId?: string;
	campaignId?: string;
};

/**
 * Hands each settled launch to one subscriber, the first one still subscribed. Outcomes settled
 * before any subscriber, up to ten, go to the first one to subscribe. Returns the unsubscribe.
 */
export function subscribeToLinkLaunchOutcomes(
	listener: (outcome: LinkLaunchOutcome) => void,
): () => void {
	return addLinkLaunchOutcomeListener(listener);
}

/** What `beginLinkLaunchFromPrompt` takes in place of a bare prompt. */
export type HelperLinkLaunchInput = Partial<
	Pick<LinkLaunchFields, HelperCarriedLinkLaunchField>
> & { prompt: string };

const WAIT_FOR_COMPOSER_MS = 30_000;
// Start once at hydration so remounting the editor never restarts the catalog wait.
const SKILL_TIMEOUT_MS = 5_000;
type DraftSkill = { browse: true; slug?: never } | { slug: string; deadline: number };

/** What the opener does for a link in the address. */
export type LinkOpen = {
	/** As `takeLinkOpen` returns it. */
	open: boolean | undefined;
	/** The surface to ask the host for when Chat opens. Undefined leaves the host's default. */
	surface?: RovoChatLinkSurface;
	/** The open is still pending in the launch. Take it again once the host has its mini-modal. */
	held?: true;
	/** The open was passed to `openHost`, so the caller does not open Chat again. */
	hostOpened?: true;
};

/**
 * Opens Chat in the host for a launch, in the surface given, or in the host's default without
 * one. A host that knows which surface Chat is in afterwards returns it, and the launch records
 * that surface in place of the one it asked for.
 */
export type LinkOpenHost = (surface?: RovoChatLinkSurface) => unknown;

/**
 * How a link that asks for the mini-modal is taken: kept until the host has one, or opened in the
 * sidebar. `holdAnySurface` also keeps a link that asks for the sidebar.
 */
type LinkMiniModalHandling = 'hold' | 'holdAnySurface' | 'unsupported';

type DraftResult = {
	inserted: boolean;
	reviewBannerHidden: boolean;
	skillFallback?: LinkSkillFallback | 'none';
};

type Landing = {
	cloudId?: string;
	conversationId?: string;
	open: boolean;
	/** The surface a link in the address asked for. The helper's opener reads its own. */
	surface?: RovoChatLinkSurface;
	/** The link named a surface Chat does not know, so it was ignored. */
	unknownSurface?: boolean;
	hydrate?: RovoChatParams;
	/** Staged by the in-product message helper, not read from the address. */
	fromHelper?: boolean;
	/** The approved wording of the launch's draft, when it may open without the review banner. */
	approvedPrompt?: string;
	/** The opener is holding the open until the host has its mini-modal. */
	openHeld?: boolean;
	/** What the editor reported for the draft while the open was held. Recorded with the open. */
	heldDraft?: DraftResult;
	/** The host is opening Chat for this launch. The open is taken once and settled afterwards. */
	hostOpening?: boolean;
};

// Canceling pending actions must not re-arm their input while it is still in the URL.
let consumedInputKey: string | undefined;
let landing: Landing | undefined;
let draft:
	| {
			conversationId: string;
			controller: AbortController;
			skill?: DraftSkill;
			fromHelper: boolean;
			approvedPrompt?: string;
	  }
	| undefined;
// The source of the launch hydration last took, for the draft it then begins.
let hydratedFromHelper = false;
// The approved wording of the launch hydration last took, for the draft it then begins.
let hydratedApprovedPrompt: string | undefined;
let hostRoute: ReturnType<typeof getHostRoute> | undefined;
let deadline: ReturnType<typeof setTimeout> | undefined;
// What the current launch asked for, until Chat settles it and records its outcome once.
let launchRecord: LinkLaunchRecordWithBrowse | undefined;
// The draft the editor claimed and has not yet reported inserting.
let claimedDraft: AbortSignal | undefined;
// The last link recorded while the URL cleanup gate is off, a mode that tracks no launch, until
// hydration reads an address without it.
let legacyLaunchKey: string | undefined;

/** Why a caller cancels a launch. `none` is reserved for a launch Chat finished. */
type LinkLaunchCancelReason = Exclude<
	LinkLaunchFallbackReason,
	'none' | 'surfaceUnavailable' | 'surfaceForced' | 'unknownValue'
>;

/**
 * The approved wording of a launch's draft, or undefined when the draft keeps its review banner.
 *
 * This is the only place a draft is checked against the approved list. It runs where the launch
 * is built, for a link and for the helper alike, on the original input and on the prompt the
 * launch goes on to insert. Nothing a caller says about approval is read. A failure here keeps
 * the banner and never stops the launch.
 */
function readApprovedPrompt(
	source: LinkDraftInput,
	prompt: string | undefined,
	skill: string | undefined,
): string | undefined {
	try {
		// The prompt the launch inserts must be the one the original input carries.
		const inputPrompt =
			source.entry === 'url'
				? getRovoParams().prompt
				: readChatLinkDraftInput(source.input)?.prompt;
		if (prompt === undefined || inputPrompt !== prompt) {
			return undefined;
		}
		const approvedPrompt = getApprovedLinkDraftPrompt(source, prompt);
		if (approvedPrompt === undefined || readLinkDraftContent(source)?.rovoChatSkill !== skill) {
			return undefined;
		}
		// The gates are read only for a draft on the approved list, so other launches do not log an
		// exposure for them. The URL cleanup gate must also be on.
		if (!fg('rovo_chat_campaign_new_params')) {
			return undefined;
		}
		return fg('rovo_chat_url_param_fixes') ? approvedPrompt : undefined;
	} catch {
		return undefined;
	}
}

function settleLaunch(
	fallbackReason: LinkLaunchFallbackReason,
	appliedDraft = false,
	reviewBannerHidden = false,
): void {
	const record = launchRecord;
	launchRecord = undefined;
	if (record) {
		reportLinkLaunchOutcome(record, { appliedDraft, reviewBannerHidden, fallbackReason });
	}
}

// A recorded launch with a draft is finished only once the editor reports inserting it. Until
// then it keeps its deadline and page listeners, so it is settled even when no draft ever starts.
function isAwaitingDraft(): boolean {
	// Browser-only links wait for the same editor claim without requesting a draft.
	return Boolean(launchRecord?.requestedDraft || launchRecord?.browseOnly);
}

const expireLinkLaunch = (): void => cancelLinkLaunch('expired');
const cancelLinkLaunchOnPageHide = (): void => cancelLinkLaunch('pageHidden');
const cancelLinkLaunchOnPopState = (): void => cancelLinkLaunch('navigatedAway');

function getHostRoute() {
	const { pathname, search, hash } = window.location;
	// Chat rewrites its own parameters while the opener and editor are mounting, and origin tracing
	// removes `atlOrigin` without navigating, sometimes after Chat has taken the launch.
	const hostParams = new URLSearchParams();
	const params = new URLSearchParams(search);
	for (const [name, value] of params) {
		if (!name.startsWith(ROVO_PARAM_PREFIX) && name !== 'cloudId' && name !== ATL_ORIGIN_PARAM) {
			hostParams.append(name, value);
		}
	}
	hostParams.sort();
	return {
		key: JSON.stringify([pathname, hostParams.toString(), hash]),
		cloudId: params.get('cloudId'),
	};
}

/** Identifies the host page a link landed on. Chat's own parameters do not change it. */
export function getLinkHostRouteKey(): string {
	return getHostRoute().key;
}

function cancelIfHostRouteChanged(): void {
	if (!hostRoute) return;
	const next = getHostRoute();
	// Home can fill in a missing cloudId during startup without navigating.
	if (
		hostRoute.key !== next.key ||
		(hostRoute.cloudId !== null && next.cloudId !== hostRoute.cloudId)
	) {
		cancelLinkLaunch('navigatedAway');
	} else {
		hostRoute = next;
	}
}

export function checkLinkLaunchGateAndCancelIfDisabled(): boolean {
	const enabled = fg('rovo_chat_url_param_fixes');
	if (!enabled && (landing || draft || launchRecord)) {
		cancelLinkLaunch('disabled');
	}
	return enabled;
}

function stopWaiting(): void {
	hostRoute = undefined;
	clearTimeout(deadline);
	window.removeEventListener('pagehide', cancelLinkLaunchOnPageHide);
	window.removeEventListener('popstate', cancelLinkLaunchOnPopState);
}

function waitForConsumer(): void {
	hostRoute ??= getHostRoute();
	clearTimeout(deadline);
	deadline = setTimeout(expireLinkLaunch, WAIT_FOR_COMPOSER_MS);
	window.addEventListener('pagehide', cancelLinkLaunchOnPageHide);
	window.addEventListener('popstate', cancelLinkLaunchOnPopState);
}

/** Discards the pending launch. The reason is recorded with its outcome. */
export function cancelLinkLaunch(reason: LinkLaunchCancelReason = 'cancelled'): void {
	hydratedFromHelper = false;
	hydratedApprovedPrompt = undefined;
	claimedDraft = undefined;
	const recorded = launchRecord !== undefined;
	settleLaunch(reason, landing?.heldDraft?.inserted, landing?.heldDraft?.reviewBannerHidden);
	if (!landing && !draft) {
		if (recorded) {
			stopWaiting();
		}
		return;
	}
	landing = undefined;
	const previous = draft;
	draft = undefined;
	stopWaiting();
	previous?.controller.abort();
}

function finishLandingAction(): void {
	if (!landing?.open && !landing?.hydrate) {
		landing = undefined;
		if (!draft && !isAwaitingDraft()) {
			stopWaiting();
			// Both of its actions have been taken.
			settleLaunch('none');
		}
	}
}

export function isLinkLaunchInput(params: RovoChatParams): boolean {
	// A promptless link to an existing conversation leaves its open trigger for the agent session card.
	return (
		params.pathway === 'chat' &&
		Boolean(
			params.prompt ||
			readLinkSkill(params.skill) ||
			(params.triggerOpen && !params.conversationId),
		)
	);
}

/** After a URL write, allow a fresh visit to the same link without discarding pending actions. */
export function releaseLinkInputAfterCleanup(params?: RovoChatParams): void {
	if (consumedInputKey !== undefined && !isLinkLaunchInput(params ?? getRovoParams())) {
		consumedInputKey = undefined;
	}
}

function capture(params: RovoChatParams, paramsToClear?: RovoChatParams): void {
	const { triggerOpen, conversationId, cloudId } = params;
	cancelIfHostRouteChanged();
	if (
		landing &&
		((cloudId && cloudId !== landing.cloudId) ||
			(conversationId && conversationId !== landing.conversationId))
	) {
		cancelLinkLaunch('navigatedAway');
	}
	if (!isLinkLaunchInput(params)) {
		releaseLinkInputAfterCleanup(params);
		return;
	}

	const hydration = buildLinkLaunchFields(params, 'url');
	// A host query change can carry the same unconsumed URL fields to the next issue.
	const inputKey = JSON.stringify([window.location.pathname, cloudId, hydration]);
	if (consumedInputKey === inputKey) {
		return;
	}
	cancelLinkLaunch('superseded');
	consumedInputKey = inputKey;
	landing = {
		cloudId,
		conversationId,
		open: Boolean(triggerOpen),
		surface: hydration.surface,
		unknownSurface: params.surface !== undefined && !hydration.surface,
		hydrate: hydration,
		// Read before the cleanup below, while the address still has every key the link carried.
		approvedPrompt: readApprovedPrompt(
			{ entry: 'url', query: new URLSearchParams(window.location.search) },
			hydration.prompt,
			hydration.skill,
		),
	};
	// Read before the cleanup below, while the address still has everything the link carried.
	const pageLoadQuery = getPageLoadLaunchQuery(params, true);
	launchRecord = {
		...getLinkRecordFields(params, false, readLinkAttribution(pageLoadQuery)),
		browseOnly: hydration.skill === BROWSE_SKILLS && !hydration.prompt,
		// A link the page was loaded with started at navigation start.
		startedAt: pageLoadQuery ? 0 : now(),
	};
	waitForConsumer();
	const consumed = {
		// Consume even an invalid slug with its launch, but leave it alone during rollback.
		...(params.skill !== undefined && isLinkSkillEnabled() && { skill: undefined }),
		prompt: undefined,
		insertPrompt: undefined,
		// Hydration owns cleanup of a linked conversation's trigger. The session card also reads it.
		...(!conversationId && { triggerOpen: undefined }),
		initiator: undefined,
		surface: undefined,
	};
	if (paramsToClear) {
		Object.assign(paramsToClear, consumed);
	} else {
		updatePageRovoParams(consumed, { historyMode: 'replace' });
		releaseLinkInputAfterCleanup();
	}
}

// The fields that identify a launch, the way a link's address carries them.
const getLaunchKey = (params: RovoChatParams): string =>
	JSON.stringify([
		params.pathway,
		params.prompt,
		readLinkSkill(params.skill),
		params.insertPrompt,
		Boolean(params.triggerOpen),
		params.conversationId,
		params.agentId,
		params.cloudId,
		params.surface,
	]);

// The page's navigation entry once a launch has been recorded from it. The browser returns the
// same entry object for the life of the page.
let usedPageLoadEntry: PerformanceEntry | undefined;

/**
 * The page-load query when the page was loaded with this launch, or undefined. Only that launch
 * may read the join keys origin tracing has already removed from the address, so a later launch
 * on the page, or one after a link Chat did not handle, never inherits them. `take` marks the
 * entry used, so a later visit to the same link in the app is not taken for the page load.
 */
function getPageLoadLaunchQuery(params: RovoChatParams, take = false): URLSearchParams | undefined {
	try {
		const [entry] = performance.getEntriesByType('navigation');
		if (!entry || entry === usedPageLoadEntry) {
			return undefined;
		}
		const url = new URL(entry.name);
		// The path is not compared: hosts rewrite it before Chat reads the launch. The cost: when
		// Chat never takes the page-load link, a later in-app launch with the same pathway, prompt,
		// trigger, conversation, agent, site and surface matches this entry and inherits its origin and
		// navigation-start timing. Such a launch on another route is most likely the arrival itself,
		// carried over by a redirect that kept the query.
		if (getLaunchKey(getRovoParams(url.href)) !== getLaunchKey(params)) {
			return undefined;
		}
		if (take) {
			usedPageLoadEntry = entry;
		}
		return url.searchParams;
	} catch {
		return undefined;
	}
}

/**
 * The join keys of the link in the page's address, read before Chat cleans the address up.
 * Pass them to `reportLegacyLinkLaunch`. Reading an address without a link ends the last legacy
 * launch, so a later visit to the same link is recorded again.
 */
export function readLinkLaunchAttribution(
	params: RovoChatParams,
): Pick<LinkLaunchRecord, 'originId' | 'campaignId'> {
	if (!isLinkLaunchInput(params)) {
		legacyLaunchKey = undefined;
		return {};
	}
	return readLinkAttribution(getPageLoadLaunchQuery(params));
}

// What a link asked for, read from the params Chat took it from. The applied surface is set once
// Chat opens with it.
function getLinkRecordFields(
	params: RovoChatParams,
	legacyHandling: boolean,
	attribution: Pick<LinkLaunchRecord, 'originId' | 'campaignId'>,
): Omit<LinkLaunchRecord, 'startedAt'> {
	return {
		entry: 'link',
		requestedDraft:
			(Boolean(params.prompt) && params.prompt !== DROPPED_PARAM_VALUE) ||
			(params.skill !== BROWSE_SKILLS && Boolean(readLinkSkill(params.skill))),
		requestedOpen: Boolean(params.triggerOpen),
		requestedSurface: toLinkLaunchSurface(params.surface),
		appliedOpen: legacyHandling && Boolean(params.triggerOpen),
		appliedSurface: 'default',
		legacyHandling,
		...attribution,
	};
}

/**
 * Records a link Chat applied while the URL cleanup gate is off. That handling tracks no launch,
 * so the draft counts as applied once Chat has handed it to the composer, and a remount that sees
 * the same link again is not recorded twice. Pass the join keys read with
 * `readLinkLaunchAttribution` before that handling rewrote the address.
 */
export function reportLegacyLinkLaunch(
	params: RovoChatParams,
	attribution: Pick<LinkLaunchRecord, 'originId' | 'campaignId'>,
): void {
	try {
		if (!isLinkLaunchInput(params)) {
			return;
		}
		// That handling removes a prompt before applying it, so a prompt is always a new launch. The
		// open trigger can stay in the address, so the same link seen again without its prompt is
		// the launch already recorded. A link from another campaign is a new launch. The origin is
		// left out: tracing removes it from the address, so a remount would read none.
		const key = JSON.stringify([
			window.location.pathname,
			params.cloudId,
			params.conversationId,
			Boolean(params.triggerOpen),
			attribution.campaignId,
		]);
		if (!params.prompt && key === legacyLaunchKey) {
			return;
		}
		legacyLaunchKey = key;
		// Hydration reads the join keys again on each pass until it records the launch.
		getPageLoadLaunchQuery(params, true);
		const fields = getLinkRecordFields(params, true, attribution);
		reportLinkLaunchOutcome(
			{ ...fields, startedAt: 0 },
			{
				appliedDraft: fields.requestedDraft,
				fallbackReason: 'none',
			},
		);
	} catch {
		// Recording an outcome must never affect the launch it describes.
	}
}

/**
 * Starts the launch a link would, from a prompt Chat has already validated and accepted from the
 * in-product message helper. Nothing is written to the address, and hydration takes the draft
 * once, as it does for a link. Chat is opened by whoever accepted the launch, not from here.
 * Pass the launch's record to have its outcome recorded once Chat settles it.
 *
 * Pass the helper's original input as `input` for the draft to be checked against the approved
 * list. Without it, or when it does not carry the same prompt, the draft keeps its review banner.
 */
export function beginLinkLaunchFromPrompt(
	launch: string | HelperLinkLaunchInput,
	record?: LinkLaunchRecordWithBrowse,
	input?: unknown,
): void {
	// Rebuilt here, so a caller cannot bypass the helper's rules.
	const fields = buildLinkLaunchFields(
		typeof launch === 'string' ? { prompt: launch } : launch,
		'helper',
	);
	cancelLinkLaunch('superseded');
	// capture() drops a launch whose site or conversation differs from the page's.
	const { cloudId, conversationId } = getRovoParams();
	landing = {
		cloudId,
		conversationId,
		open: false,
		fromHelper: true,
		// The draft goes to a new conversation, whatever the page's address names.
		hydrate: fields,
		approvedPrompt: readApprovedPrompt({ entry: 'helper', input }, fields.prompt, fields.skill),
	};
	launchRecord = record;
	waitForConsumer();
}

/**
 * Whether a launch from the given source still has a draft that no hydration has taken. A launch
 * from the address also counts until the editor has inserted its draft, so nothing replaces it.
 * A link that only opens Chat has no draft, so it does not count.
 */
export function hasPendingLinkHydration(source: 'address' | 'helper'): boolean {
	cancelIfHostRouteChanged();
	if (landing?.hydrate) {
		return source === 'helper'
			? Boolean(landing.fromHelper)
			: !landing.fromHelper && Boolean(landing.hydrate.prompt || landing.hydrate.skill);
	}
	return source === 'address' && draft !== undefined && !draft.fromHelper;
}

// The caller has already checked the URL cleanup gate. Only check the campaign gate
// for links that request a supported surface so other opens do not log exposures.
// eslint-disable-next-line @atlaskit/platform/inline-usage -- Existing violation exposed by feature-gate subpath linting.
const areNewLinkOptionsOn = (): boolean => fg('rovo_chat_campaign_new_params');

function toAppliedSurface(
	surface: RovoChatLinkSurface | undefined,
	miniModal?: LinkMiniModalHandling,
): RovoChatLinkSurface | undefined {
	if (!surface || !areNewLinkOptionsOn()) {
		return undefined;
	}
	return surface === 'mini-modal' && miniModal === 'unsupported' ? 'sidebar' : surface;
}

// The surface the host reports Chat is in. A host that throws has reported none, and must not
// leave the launch unfinished.
function openInHost(
	openHost: LinkOpenHost,
	surface: RovoChatLinkSurface | undefined,
): RovoChatLinkSurface | undefined {
	try {
		const reported = openHost(surface);
		return reported === 'sidebar' || reported === 'mini-modal' ? reported : undefined;
	} catch {
		return undefined;
	}
}

function takeOpen(
	params: RovoChatParams,
	withSurface: boolean,
	miniModal?: LinkMiniModalHandling,
	openHost?: LinkOpenHost,
): LinkOpen {
	if (!params.triggerOpen && !landing) {
		releaseLinkInputAfterCleanup(params);
		return { open: undefined };
	}
	capture(params);
	if (!landing) {
		if (consumedInputKey !== undefined) {
			return { open: false };
		}
		// A link that only opens a conversation is not a launch. The opener falls back to its
		// initial trigger, and the surface applies to that open. capture() cleans up only after a
		// launch, so the surface is taken out of the address here, once the rollout that reads it
		// is on.
		if (withSurface && params.surface !== undefined && areNewLinkOptionsOn()) {
			updatePageRovoParams({ surface: undefined }, { historyMode: 'replace' });
		}
		const surface = withSurface
			? toAppliedSurface(buildLinkLaunchFields(params, 'url').surface, miniModal)
			: undefined;
		return { open: undefined, ...(surface && { surface }) };
	}
	if (landing.hostOpening) {
		return { open: false };
	}
	const open = landing.open;
	const surface = open && withSurface ? toAppliedSurface(landing.surface, miniModal) : undefined;
	if (
		(miniModal === 'hold' && surface === 'mini-modal') ||
		(miniModal === 'holdAnySurface' && surface)
	) {
		landing.openHeld = true;
		return { open: false, held: true };
	}
	const result: LinkOpen = {
		open,
		...(surface && { surface }),
		...(open && openHost && { hostOpened: true as const }),
	};
	const openedLanding = landing;
	const openedRecord = launchRecord;
	// The open stays pending while the host runs, so the launch is settled only with its answer.
	landing.hostOpening = true;
	const reported = open && openHost ? openInHost(openHost, surface) : undefined;
	openedLanding.hostOpening = false;
	if (landing !== openedLanding || launchRecord !== openedRecord) {
		// The host cancelled or replaced the launch, so there is nothing of this open's to record.
		return result;
	}
	// Read after the host ran, which can finish the draft as it opens.
	const { heldDraft } = landing;
	landing.open = false;
	if (open && launchRecord) {
		launchRecord.appliedOpen = true;
		launchRecord.openedAt = now();
		if (surface) {
			// Only a surface Chat asked for is replaced, so nothing changes with the gates off.
			const applied = reported ?? surface;
			launchRecord.appliedSurface = applied;
			if (applied !== landing.surface) {
				launchRecord.surfaceFallback =
					landing.surface === 'sidebar' ? 'surfaceForced' : 'surfaceUnavailable';
			}
		} else if (withSurface && landing.unknownSurface && areNewLinkOptionsOn()) {
			launchRecord.surfaceFallback = 'unknownValue';
		}
	}
	finishLandingAction();
	if (heldDraft) {
		settleDraft(heldDraft);
	}
	return result;
}

/** Both the opener and hydration can mount first. Each takes only its own action. */
export function takeLinkOpen(params: RovoChatParams): boolean | undefined {
	return takeOpen(params, false).open;
}

/**
 * `takeLinkOpen`, with the surface the link asked Chat to open in. The surface is set only when
 * the opener should pass it to the host: Chat is opening, the value is one a link can ask for, and
 * the rollout for new link options is on.
 *
 * With `miniModal` set to `'hold'`, a launch that asks for the mini-modal keeps its open and
 * returns `held`. The open stays part of the launch, so cancelling the launch drops it, and it is
 * recorded when a later call takes it. `'holdAnySurface'` does the same for a launch that asks for
 * either surface. With `'unsupported'`, for a page that has no mini-modal, a link that asks for it
 * is opened and recorded as a sidebar open.
 *
 * With `openHost`, a launch's open is passed to it and the result has `hostOpened`. The surface
 * the host returns is the one recorded: `surfaceForced` when a link that asked for the sidebar is
 * in the mini-modal, `surfaceUnavailable` when one that asked for the mini-modal is in the
 * sidebar. An open that is not a launch's is left to the caller, as without `openHost`.
 */
export function takeLinkOpenWithSurface(
	params: RovoChatParams,
	miniModal?: LinkMiniModalHandling,
	openHost?: LinkOpenHost,
): LinkOpen {
	return takeOpen(params, true, miniModal, openHost);
}

export function takeLinkHydration(
	params: RovoChatParams,
	autoSelect: boolean,
	paramsToClear?: RovoChatParams,
): RovoChatParams | undefined {
	if (!autoSelect) {
		releaseLinkInputAfterCleanup(params);
		return undefined;
	}
	capture(params, paramsToClear);
	if (!landing?.hydrate) {
		return undefined;
	}
	const hydration = landing.hydrate;
	hydratedFromHelper = Boolean(landing.fromHelper);
	hydratedApprovedPrompt = landing.approvedPrompt;
	landing.hydrate = undefined;
	finishLandingAction();
	return hydration;
}

export function hasPendingLinkDraft(conversationId: string | undefined): boolean {
	cancelIfHostRouteChanged();
	return draft !== undefined && draft.conversationId === conversationId;
}

export function leaveLinkConversation(nextId: string | undefined): void {
	if (draft || (landing && landing.conversationId !== nextId)) {
		cancelLinkLaunch('conversationChanged');
	}
}

/**
 * Called when the user edits the composer, or with `conversationChanged` when Chat starts another
 * conversation. A fresh empty conversation can reuse the same ID.
 */
export function cancelPendingLinkDraft(
	conversationId?: string,
	reason: LinkLaunchCancelReason = 'userEdited',
): void {
	if (
		(landing?.hydrate &&
			(!landing.conversationId || !conversationId || landing.conversationId === conversationId)) ||
		(draft && (conversationId === undefined || draft.conversationId === conversationId))
	) {
		cancelLinkLaunch(reason);
	}
}

export function beginLinkDraft(conversationId: string, skill?: string): AbortSignal {
	cancelIfHostRouteChanged();
	draft?.controller.abort();
	const controller = new AbortController();
	let draftSkill: DraftSkill | undefined;
	if (skill === BROWSE_SKILLS) {
		draftSkill = { browse: true };
	} else if (skill) {
		draftSkill = { slug: skill, deadline: Date.now() + SKILL_TIMEOUT_MS };
	}
	draft = {
		conversationId,
		controller,
		skill: draftSkill,
		fromHelper: hydratedFromHelper,
		approvedPrompt: hydratedApprovedPrompt,
	};
	// One launch approves one draft.
	hydratedApprovedPrompt = undefined;
	waitForConsumer();
	return controller.signal;
}

export function getLinkDraftSkill(signal: AbortSignal): DraftSkill | undefined {
	return draft?.controller.signal === signal ? draft.skill : undefined;
}

/**
 * The approved wording of the draft begun with this signal, or undefined when the draft keeps its
 * review banner. Show the banner unless the inserted draft is exactly this text, as plain text.
 * Approval belongs to this one draft: a later insertion starts without it.
 */
export function getApprovedLinkDraftPromptForDraft(signal: AbortSignal): string | undefined {
	return draft?.controller.signal === signal ? draft.approvedPrompt : undefined;
}

/**
 * Claim synchronously before mutating the editor, including after asynchronous resolution. Then
 * report with `finishLinkDraft` whether the editor took the draft. A claim never reported is
 * recorded as `expired`.
 */
export function claimLinkDraft(signal: AbortSignal, conversationId: string): boolean {
	cancelIfHostRouteChanged();
	if (!draft || draft.controller.signal !== signal || draft.conversationId !== conversationId) {
		return false;
	}
	if (!checkLinkLaunchGateAndCancelIfDisabled()) {
		return false;
	}
	draft = undefined;
	claimedDraft = signal;
	finishLandingAction();
	return true;
}

/**
 * Reports whether the editor inserted the draft it claimed with this signal. The launch is
 * recorded then, with `prefillFailed` when the editor could not insert it. Later reports for the
 * same claim are ignored. Pass `reviewBannerHidden` as true when the composer showed the inserted
 * draft without its review banner, so the launch records that.
 */
export function finishLinkDraft(
	signal: AbortSignal,
	inserted: boolean,
	reviewBannerHidden = false,
	skillFallback?: LinkSkillFallback | 'none',
): void {
	if (claimedDraft !== signal) {
		return;
	}
	claimedDraft = undefined;
	if (!launchRecord) {
		return;
	}
	const result = { inserted, reviewBannerHidden, skillFallback };
	// The outcome waits for an open the opener is holding, so it records that open too.
	if (landing?.openHeld || landing?.hostOpening) {
		landing.heldDraft = result;
		if (inserted) {
			launchRecord.draftShownAt = now();
		}
		return;
	}
	settleDraft(result);
}

function settleDraft({ inserted, reviewBannerHidden, skillFallback }: DraftResult): void {
	settleLaunch(
		skillFallback ?? (inserted ? 'none' : 'prefillFailed'),
		inserted,
		reviewBannerHidden,
	);
	if (!landing && !draft) {
		stopWaiting();
	}
}
