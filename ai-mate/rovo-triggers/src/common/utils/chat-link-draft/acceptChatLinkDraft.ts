import { fg } from '@atlaskit/platform-feature-flags/fg';

import type { ChatLinkDraftPayload } from '../../../types';
import { getRovoParams } from '../params/index';
import {
	beginLinkLaunchFromPrompt,
	checkLinkLaunchGateAndCancelIfDisabled,
	hasPendingLinkHydration,
	isLinkLaunchInput,
} from '../params/link-launch';
import {
	type LinkLaunchRecord,
	now,
	reportLinkLaunchOutcome,
	toOriginId,
} from '../params/link-launch-outcome';
import { type ChatLinkDraftFields, readChatLinkDraftInput } from './readChatLinkDraftInput';

/**
 * Chat's side of `openChatLinkDraft`. Returns the fields Chat opens with once it has taken the
 * launch, or undefined to leave the launch to the helper, which then loads the equivalent link or
 * returns `'blocked'`.
 *
 * Chat reads the original input itself and rechecks the rollout, so it trusts neither the
 * publisher nor the helper's own checks. A payload relayed over postMessage has no `claim`
 * function, and the helper refuses a claim once it has handed the launch to navigation, so
 * neither can start a launch.
 *
 * A claim is final: the helper will not load the link afterwards. Everything that can turn the
 * launch down therefore runs before the claim, and the draft is staged straight after it.
 *
 * `isChatAvailable` is whether the Chat this page opens can deliver a staged draft. With
 * `hasUnsentContent` the launch is still claimed, so the page is not reloaded, but no draft is
 * staged: Chat opens as it is and the user's own text and attachments are left alone.
 */
export const acceptChatLinkDraft = (
	payload: ChatLinkDraftPayload,
	{ isChatAvailable, hasUnsentContent }: { isChatAvailable: boolean; hasUnsentContent: boolean },
): ChatLinkDraftFields | undefined => {
	const { input, claim }: { input?: unknown; claim?: unknown } = payload.data ?? {};
	if (!isChatAvailable || typeof claim !== 'function') {
		return undefined;
	}
	const fields = readChatLinkDraftInput(input);
	if (!fields) {
		return undefined;
	}
	// The rollout gates are read only for a launch Chat could take, so other events do not log an
	// exposure for them.
	if (!fg('rovo_chat_campaign_new_params')) {
		return undefined;
	}
	// The draft is delivered the way a link's is, so it needs what a link needs: strict booleans,
	// tolerant decoding, and the one-time launch handling behind the URL cleanup gate.
	if (!fg('rovo_chat_strict_boolean_url_params')) {
		return undefined;
	}
	if (!fg('rovo_chat_params_single_decode')) {
		return undefined;
	}
	if (!checkLinkLaunchGateAndCancelIfDisabled()) {
		return undefined;
	}
	// A link the page was opened with comes first: still in the address it would replace this
	// draft at hydration, and already staged it would be discarded by this one. A link to a
	// preview in a conversation has no prompt, and this draft would open a new chat instead.
	// Hydration takes the preview params out of the address, so they block a launch only until
	// Chat has read them. The helper sees the same state and reports the launch as blocked.
	//
	// A link that only opens a conversation is not checked: hydration can leave its params in the
	// address for as long as the conversation is shown, and they would block every later launch.
	const params = getRovoParams();
	if (
		isLinkLaunchInput(params) ||
		params.stagingAreaOpen ||
		params.messageIdSelectedForPreview ||
		params.invocationIdSelectedForPreview ||
		hasPendingLinkHydration('address')
	) {
		return undefined;
	}
	if (claim() !== true) {
		return undefined;
	}
	// The caller opens Chat in the returned surface. The host can still open another one.
	const surface = fields.surface ?? 'default';
	const originId = toOriginId(fields.atlOrigin);
	const startedAt = now();
	const record: LinkLaunchRecord = {
		entry: 'helper',
		requestedDraft: true,
		requestedOpen: true,
		requestedSurface: surface,
		appliedOpen: true,
		appliedSurface: surface,
		legacyHandling: false,
		...(originId !== undefined && { originId }),
		...(fields.campaignId !== undefined && { campaignId: fields.campaignId }),
		startedAt,
		// The caller opens Chat as soon as this returns.
		openedAt: startedAt,
	};
	if (hasUnsentContent) {
		reportLinkLaunchOutcome(record, { appliedDraft: false, fallbackReason: 'unsentContent' });
	} else {
		// The original input goes with the launch, which checks it against the approved drafts.
		beginLinkLaunchFromPrompt(fields, record, input);
	}
	return fields;
};
