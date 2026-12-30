import { fg } from '@atlaskit/platform-feature-flags/fg';

import { DROPPED_PARAM_VALUE } from './constants';
import { HELPER_LINK_PATHWAY } from './helperLinkPathway';
import type { RovoChatLinkSurface, RovoChatParams } from './types';

export type LinkLaunchEntry = 'url' | 'helper';

type LinkLaunchFieldKey =
	| 'triggerOpen'
	| 'pathway'
	| 'prompt'
	| 'skill'
	| 'insertPrompt'
	| 'initiator'
	| 'conversationId'
	| 'agentId'
	| 'rovoJourneyId'
	| 'surface';

// Every key is required and may be undefined, so a key the builder leaves out does not compile.
export type LinkLaunchFields = {
	[K in LinkLaunchFieldKey]: K extends 'surface'
		? RovoChatLinkSurface | undefined
		: RovoChatParams[K];
};

// The launch fields the helper carries. It clears the rest, which a direct link honors. To carry
// another, add it here and have readChatLinkFields keep it from the helper's input.
const HELPER_CARRIED_FIELDS = ['prompt', 'skill', 'surface'] as const;

export type HelperCarriedLinkLaunchField = (typeof HELPER_CARRIED_FIELDS)[number];

export const isLinkSkillEnabled = (): boolean =>
	// eslint-disable-next-line @atlaskit/platform/no-preconditioning -- Existing violation exposed by feature-gate subpath linting.
	fg('rovo_chat_campaign_new_params') && fg('rovo_chat_url_param_fixes');

// The colon keeps the action outside the slug alphabet, including the named skill "browse".
export const BROWSE_SKILLS = ':browse';

// A slug is an exact catalog key. In particular, a slash in the prompt is never a selector.
export const readLinkSkill = (value: unknown): string | undefined =>
	typeof value === 'string' &&
	value !== DROPPED_PARAM_VALUE &&
	(value === BROWSE_SKILLS || /^[a-zA-Z0-9-]+$/.test(value)) &&
	isLinkSkillEnabled()
		? value
		: undefined;

// The address can hold any text. An unknown surface is ignored, and Chat opens in its default.
const toLinkSurface = (surface: unknown): RovoChatLinkSurface | undefined =>
	surface === 'sidebar' || surface === 'mini-modal' ? surface : undefined;

/**
 * The launch fields for a link in the address and for the helper. The fallback link writes the
 * defined fields in this order. An undefined field hides the page address's own at hydration.
 */
export const buildLinkLaunchFields = (
	params: RovoChatParams,
	entry: LinkLaunchEntry,
): LinkLaunchFields => {
	const fields: LinkLaunchFields = {
		triggerOpen: params.triggerOpen,
		pathway: params.pathway,
		prompt: params.prompt,
		skill: readLinkSkill(params.skill),
		insertPrompt: params.insertPrompt,
		initiator: params.initiator,
		conversationId: params.conversationId,
		agentId: params.agentId,
		rovoJourneyId: params.rovoJourneyId,
		surface: toLinkSurface(params.surface),
	};
	if (entry === 'helper') {
		const carried: readonly LinkLaunchFieldKey[] = HELPER_CARRIED_FIELDS;
		(Object.keys(fields) as LinkLaunchFieldKey[])
			.filter((name) => !carried.includes(name))
			.forEach((name) => {
				fields[name] = undefined;
			});
		fields.pathway = HELPER_LINK_PATHWAY;
	}
	return fields;
};
