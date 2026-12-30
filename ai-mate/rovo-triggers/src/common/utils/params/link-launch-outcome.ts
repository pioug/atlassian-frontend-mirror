import { fg } from '@atlaskit/platform-feature-flags/fg';

import { ATL_ORIGIN_PARAM } from '../chat-link-draft/atlOriginParam';
// Types only: the link reader imports this module at run time.
import type { ChatLinkFields } from '../chat-link-draft/readChatLinkFields';
import { ROVO_PARAM_PREFIX } from './constants';
// Types only: the public entry imports this module at run time.
import type { LinkLaunchFallbackReason, LinkLaunchOutcome, LinkLaunchSurface } from './link-launch';

export type LinkLaunchRecord = Omit<
	LinkLaunchOutcome,
	'entry' | 'appliedDraft' | 'reviewBannerHidden' | 'fallbackReason' | 'timeToOpenMs'
> & {
	/** A send is never tracked as a launch. `reportLinkSendOutcome` records it at the click. */
	entry: Exclude<LinkLaunchOutcome['entry'], 'send'>;
	/** On the `performance.now()` clock, where 0 is navigation start. */
	startedAt: number;
	/** When Chat opened for the launch, on the same clock. */
	openedAt?: number;
	/** When the draft went in, for a launch that was settled later than that. */
	draftShownAt?: number;
	/** Chat opened the launch, but not in the surface the link named. */
	surfaceFallback?: Extract<
		LinkLaunchFallbackReason,
		'surfaceUnavailable' | 'surfaceForced' | 'unknownValue'
	>;
};

/** Recorded for an attribution value that is present but not usable. */
const INVALID_ATTRIBUTION_VALUE = 'invalid';

/** The opaque campaign ID Marketing adds to a link. Chat never acts on its value. */
export const CAMPAIGN_PARAM: string = `${ROVO_PARAM_PREFIX}Campaign`;

const CAMPAIGN_ID_SHAPE = /^[A-Za-z0-9._-]{1,64}$/;
// The origin ID rules of the origin tracing library, which this public package cannot depend on.
const ORIGIN_ID_SHAPE = /^[-_a-zA-Z0-9]{1,36}$/;
// Outcomes settled before any Chat has subscribed, for example while Chat is still loading.
const MAX_QUEUED_OUTCOMES = 10;

export const now = (): number => performance.now();

/** A campaign ID as given, `invalid` when it breaks the documented shape, or undefined if absent. */
export const toCampaignId = (value: unknown): string | undefined => {
	if (value === undefined) {
		return undefined;
	}
	return typeof value === 'string' && CAMPAIGN_ID_SHAPE.test(value)
		? value
		: INVALID_ATTRIBUTION_VALUE;
};

/**
 * The origin ID inside an `atlOrigin` value, the key MarTech's `origin landed` event records.
 * No other origin field is read. `invalid` when the value cannot be decoded or its ID is not
 * valid, undefined when there is no origin.
 */
export const toOriginId = (atlOrigin: string | null | undefined): string | undefined => {
	if (!atlOrigin) {
		return undefined;
	}
	try {
		// Padded as the tracing library pads it, so both read the same ID from a part-padded origin.
		const padding = '==='.slice(0, (4 - (atlOrigin.length % 4)) % 4);
		const parsed: unknown = JSON.parse(
			atob(atlOrigin.replace(/-/g, '+').replace(/_/g, '/') + padding),
		);
		const id = typeof parsed === 'object' && parsed !== null ? Reflect.get(parsed, 'i') : undefined;
		return typeof id === 'string' && ORIGIN_ID_SHAPE.test(id) ? id : INVALID_ATTRIBUTION_VALUE;
	} catch {
		return INVALID_ATTRIBUTION_VALUE;
	}
};

/** The surface Chat reads from a launch. An unknown value is ignored, as Chat ignores it. */
export const toLinkLaunchSurface = (value: unknown): LinkLaunchSurface =>
	value === 'sidebar' || value === 'mini-modal' ? value : 'default';

/**
 * The campaign ID in a query, read straight from the query so Chat's own parameter reader cannot
 * change it. A repeated parameter is ambiguous and recorded as `invalid`.
 */
export const readCampaignId = (query: URLSearchParams): string | undefined => {
	const values = query.getAll(CAMPAIGN_PARAM);
	if (values.length === 0) {
		return undefined;
	}
	return values.length === 1 ? toCampaignId(values[0]) : INVALID_ATTRIBUTION_VALUE;
};

/**
 * Read the campaign and origin from the current address. Origin tracing can remove `atlOrigin`
 * before Chat reads the launch. If it is absent, fall back to the page-load origin unless both
 * campaign IDs are present and differ.
 */
export const readLinkAttribution = (
	pageLoadQuery?: URLSearchParams,
): Pick<LinkLaunchRecord, 'originId' | 'campaignId'> => {
	try {
		const query = new URLSearchParams(window.location.search);
		const campaignId = readCampaignId(query);
		const initialCampaign = pageLoadQuery && readCampaignId(pageLoadQuery);
		// Adding or removing a campaign ID alone doesn't establish a different launch.
		// Keep the origin for the matching page-load link unless the IDs conflict.
		const changedCampaign =
			initialCampaign !== undefined && campaignId !== undefined && initialCampaign !== campaignId;
		const originId = toOriginId(
			query.get(ATL_ORIGIN_PARAM) ??
				(changedCampaign ? undefined : pageLoadQuery?.get(ATL_ORIGIN_PARAM)),
		);
		return {
			...(originId !== undefined && { originId }),
			...(campaignId !== undefined && { campaignId }),
		};
	} catch {
		return {};
	}
};

type Listener = (outcome: LinkLaunchOutcome) => void;

const listeners: Listener[] = [];
const queued: LinkLaunchOutcome[] = [];

// eslint-disable-next-line @atlaskit/platform/inline-usage -- Existing violation exposed by feature-gate subpath linting.
const isRecording = (): boolean => fg('rovo_chat_campaign_attribution');

/** How many outcomes wait for a subscriber. Tests read it, since a gate keeps one value per test. */
export const getQueuedOutcomeCount = (): number => queued.length;

const deliver = (outcome: LinkLaunchOutcome): void => {
	const listener = listeners[0];
	if (!listener) {
		if (queued.length >= MAX_QUEUED_OUTCOMES) {
			queued.shift();
		}
		queued.push(outcome);
		return;
	}
	try {
		listener(outcome);
	} catch {
		// Recording an outcome must never affect the launch it describes.
	}
};

/**
 * Records how Chat settled one launch. Each launch is reported once. Nothing is recorded with the
 * `rovo_chat_campaign_attribution` gate off. This never throws, so a failure to record cannot
 * stop the draft.
 */
export const reportLinkLaunchOutcome = (
	record: LinkLaunchRecord,
	{
		appliedDraft,
		reviewBannerHidden = false,
		fallbackReason,
	}: {
		appliedDraft: boolean;
		/** Whether the composer showed the applied draft without its review banner. */
		reviewBannerHidden?: boolean;
		fallbackReason: LinkLaunchFallbackReason;
	},
): void => {
	try {
		if (!isRecording()) {
			return;
		}
		const shown = appliedDraft || fallbackReason === 'none';
		const shownAt = shown ? (record.draftShownAt ?? now()) : record.openedAt;
		const getTimeToOpenMs = () => {
			if (record.legacyHandling) {
				return 0;
			}
			return shownAt === undefined
				? undefined
				: Math.max(0, Math.round(shownAt - record.startedAt));
		};

		const timeToOpenMs = getTimeToOpenMs();
		// Each attribute is named, so nothing else a caller puts on the record reaches the event.
		// `reportLinkSendOutcome` builds a send's outcome: an attribute added here goes there too.
		const outcome: LinkLaunchOutcome = {
			entry: record.entry,
			requestedDraft: record.requestedDraft,
			requestedOpen: record.requestedOpen,
			requestedSurface: record.requestedSurface,
			appliedDraft,
			// Only a draft that reached the composer can have been shown without its banner.
			reviewBannerHidden: appliedDraft && reviewBannerHidden,
			appliedOpen: record.appliedOpen,
			appliedSurface: record.appliedSurface,
			// A reason the draft was not applied comes first. The surfaces record the fallback too.
			fallbackReason:
				fallbackReason === 'none' ? (record.surfaceFallback ?? 'none') : fallbackReason,
			...(timeToOpenMs !== undefined && { timeToOpenMs }),
			legacyHandling: record.legacyHandling,
			...(record.originId !== undefined && { originId: record.originId }),
			...(record.campaignId !== undefined && { campaignId: record.campaignId }),
		};
		deliver(outcome);
	} catch {
		// Recording an outcome must never affect the launch it describes.
	}
};

/**
 * Records one click an in-product button sent with `sendChatLink`, at the click. The button
 * publishes `chat-new` and nothing on that path reports back what the host did. So the applied
 * open and surface repeat what the link asked for, and no time to open is recorded. Pass the
 * button link's fields as the link reader returned them.
 *
 * Nothing is recorded with the `rovo_chat_campaign_attribution` gate off. This never throws, so a
 * failure to record cannot stop the send.
 */
export const reportLinkSendOutcome = ({
	surface,
	atlOrigin,
	campaignId,
}: Pick<ChatLinkFields, 'surface' | 'atlOrigin' | 'campaignId'>): void => {
	try {
		if (!isRecording()) {
			return;
		}
		const requestedSurface = surface ?? 'default';
		const originId = toOriginId(atlOrigin);
		// The attributes `reportLinkLaunchOutcome` builds for a launch, named here for a send.
		deliver({
			entry: 'send',
			// The prompt is sent, not drafted.
			requestedDraft: false,
			requestedOpen: true,
			requestedSurface,
			appliedDraft: false,
			reviewBannerHidden: false,
			appliedOpen: true,
			appliedSurface: requestedSurface,
			fallbackReason: 'none',
			legacyHandling: false,
			...(originId !== undefined && { originId }),
			...(campaignId !== undefined && { campaignId }),
		});
	} catch {
		// Recording an outcome must never affect the send it describes.
	}
};

/**
 * Hands each settled launch to one listener, the first one still added. Outcomes settled before
 * any listener, up to ten, go to the first one added. Returns the removal. Other packages use
 * `subscribeToLinkLaunchOutcomes` from `link-launch`.
 */
export const addLinkLaunchOutcomeListener = (listener: Listener): (() => void) => {
	listeners.push(listener);
	if (listeners[0] === listener) {
		const pending = queued.splice(0);
		// The gate is read again, so outcomes held while it was turned off are dropped.
		if (isRecording()) {
			pending.forEach(deliver);
		}
	}
	return () => {
		const index = listeners.indexOf(listener);
		if (index !== -1) {
			listeners.splice(index, 1);
		}
	};
};
