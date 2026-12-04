import { fg } from '@atlaskit/platform-feature-flags/fg';

import { ROVO_PARAM_PREFIX } from './constants';
import { getRovoParams, updatePageRovoParams } from './index';
import type { RovoChatParams } from './types';

const WAIT_FOR_COMPOSER_MS = 30_000;

type Landing = {
	cloudId?: string;
	conversationId?: string;
	open: boolean;
	hydrate?: RovoChatParams;
};

// Canceling pending actions must not re-arm their input while it is still in the URL.
let consumedInputKey: string | undefined;
let landing: Landing | undefined;
let draft: { conversationId: string; controller: AbortController } | undefined;
let hostRoute: ReturnType<typeof getHostRoute> | undefined;
let deadline: ReturnType<typeof setTimeout> | undefined;

function getHostRoute() {
	const { pathname, search, hash } = window.location;
	// Chat rewrites its own parameters while the opener and editor are mounting.
	const hostParams = new URLSearchParams();
	const params = new URLSearchParams(search);
	for (const [name, value] of params) {
		if (!name.startsWith(ROVO_PARAM_PREFIX) && name !== 'cloudId') {
			hostParams.append(name, value);
		}
	}
	hostParams.sort();
	return {
		key: JSON.stringify([pathname, hostParams.toString(), hash]),
		cloudId: params.get('cloudId'),
	};
}

function cancelIfHostRouteChanged(): void {
	if (!hostRoute) return;
	const next = getHostRoute();
	// Home can fill in a missing cloudId during startup without navigating.
	if (
		hostRoute.key !== next.key ||
		(hostRoute.cloudId !== null && next.cloudId !== hostRoute.cloudId)
	) {
		cancelLinkLaunch();
	} else {
		hostRoute = next;
	}
}

export function checkLinkLaunchGateAndCancelIfDisabled(): boolean {
	const enabled = fg('rovo_chat_url_param_fixes');
	if (!enabled && (landing || draft)) {
		cancelLinkLaunch();
	}
	return enabled;
}

function stopWaiting(): void {
	hostRoute = undefined;
	clearTimeout(deadline);
	window.removeEventListener('pagehide', cancelLinkLaunch);
	window.removeEventListener('popstate', cancelLinkLaunch);
}

function waitForConsumer(): void {
	hostRoute ??= getHostRoute();
	clearTimeout(deadline);
	deadline = setTimeout(cancelLinkLaunch, WAIT_FOR_COMPOSER_MS);
	window.addEventListener('pagehide', cancelLinkLaunch);
	window.addEventListener('popstate', cancelLinkLaunch);
}

export function cancelLinkLaunch(): void {
	if (!landing && !draft) return;
	landing = undefined;
	const previous = draft;
	draft = undefined;
	stopWaiting();
	previous?.controller.abort();
}

function finishLandingAction(): void {
	if (!landing?.open && !landing?.hydrate) {
		landing = undefined;
		if (!draft) {
			stopWaiting();
		}
	}
}

export function isLinkLaunchInput(params: RovoChatParams): boolean {
	// A promptless link to an existing conversation leaves its open trigger for the agent session card.
	return (
		params.pathway === 'chat' &&
		Boolean(params.prompt || (params.triggerOpen && !params.conversationId))
	);
}

/** After a URL write, allow a fresh visit to the same link without discarding pending actions. */
export function releaseLinkInputAfterCleanup(params?: RovoChatParams): void {
	if (consumedInputKey !== undefined && !isLinkLaunchInput(params ?? getRovoParams())) {
		consumedInputKey = undefined;
	}
}

function capture(params: RovoChatParams, paramsToClear?: RovoChatParams): void {
	const {
		pathway,
		prompt,
		insertPrompt,
		triggerOpen,
		initiator,
		conversationId,
		agentId,
		rovoJourneyId,
		cloudId,
	} = params;
	cancelIfHostRouteChanged();
	if (
		landing &&
		((cloudId && cloudId !== landing.cloudId) ||
			(conversationId && conversationId !== landing.conversationId))
	) {
		cancelLinkLaunch();
	}
	if (!isLinkLaunchInput(params)) {
		releaseLinkInputAfterCleanup(params);
		return;
	}

	const hydration = {
		pathway,
		prompt,
		insertPrompt,
		triggerOpen,
		initiator,
		conversationId,
		agentId,
		rovoJourneyId,
	};
	// A host query change can carry the same unconsumed URL fields to the next issue.
	const inputKey = JSON.stringify([window.location.pathname, cloudId, hydration]);
	if (consumedInputKey === inputKey) {
		return;
	}
	cancelLinkLaunch();
	consumedInputKey = inputKey;
	landing = {
		cloudId,
		conversationId,
		open: Boolean(triggerOpen),
		hydrate: hydration,
	};
	waitForConsumer();
	const consumed = {
		prompt: undefined,
		insertPrompt: undefined,
		// Hydration owns cleanup of a linked conversation's trigger. The session card also reads it.
		...(!conversationId && { triggerOpen: undefined }),
		initiator: undefined,
	};
	if (paramsToClear) {
		Object.assign(paramsToClear, consumed);
	} else {
		updatePageRovoParams(consumed, { historyMode: 'replace' });
		releaseLinkInputAfterCleanup();
	}
}

/** Both the opener and hydration can mount first. Each takes only its own action. */
export function takeLinkOpen(params: RovoChatParams): boolean | undefined {
	if (!params.triggerOpen && !landing) {
		releaseLinkInputAfterCleanup(params);
		return undefined;
	}
	capture(params);
	if (!landing) {
		return consumedInputKey === undefined ? undefined : false;
	}
	const open = landing.open;
	landing.open = false;
	finishLandingAction();
	return open;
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
		cancelLinkLaunch();
	}
}

/** A fresh empty conversation can reuse the same ID. */
export function cancelPendingLinkDraft(conversationId?: string): void {
	if (
		(landing?.hydrate &&
			(!landing.conversationId || !conversationId || landing.conversationId === conversationId)) ||
		(draft && (conversationId === undefined || draft.conversationId === conversationId))
	) {
		cancelLinkLaunch();
	}
}

export function beginLinkDraft(conversationId: string): AbortSignal {
	cancelIfHostRouteChanged();
	draft?.controller.abort();
	const controller = new AbortController();
	draft = { conversationId, controller };
	waitForConsumer();
	return controller.signal;
}

/** Claim synchronously before mutating the editor, including after asynchronous resolution. */
export function claimLinkDraft(signal: AbortSignal, conversationId: string): boolean {
	cancelIfHostRouteChanged();
	if (!draft || draft.controller.signal !== signal || draft.conversationId !== conversationId) {
		return false;
	}
	if (!checkLinkLaunchGateAndCancelIfDisabled()) {
		return false;
	}
	draft = undefined;
	finishLandingAction();
	return true;
}
