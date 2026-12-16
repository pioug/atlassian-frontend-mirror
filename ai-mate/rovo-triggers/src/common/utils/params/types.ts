export type RovoChatPathway =
	| 'chat'
	| 'agents-browse'
	| 'agents-create'
	| 'pulse'
	| 'remix'
	| 'all-conversations'
	| 'library'
	| 'all-spaces'
	| 'recommended-spaces'
	| 'ai-inbox'
	| 'scheduled-details';

export type RovoChatOpenMode = 'sidebar' | 'mini-modal' | 'large-modal';

/** The surfaces a link can ask Chat to open in. */
export type RovoChatLinkSurface = Extract<RovoChatOpenMode, 'sidebar' | 'mini-modal'>;

export interface BaseRovoChatParams {
	pathway: RovoChatPathway;
	agentId: string;
	conversationId: string;
	prompt: string;
	skill?: string;
	cloudId: string;
	triggerOpen: boolean;
	initiator: string;
	insertPrompt: 'highlight-action';
	stagingAreaOpen: boolean;
	messageIdSelectedForPreview: string;
	invocationIdSelectedForPreview: string;
	promptLibraryOpen: boolean;
	rovoJourneyId: string;
	searchQuery: string;
	spaceId: string;
	/** As written in the link. Narrow it with `buildLinkLaunchFields` before use. */
	surface?: string;
}

export type ValidPrefix = 'rovoChat';
export type ValidParam = keyof BaseRovoChatParams;
export type BooleanValidParam = {
	[K in ValidParam]: NonNullable<BaseRovoChatParams[K]> extends boolean ? K : never;
}[ValidParam];
export type ValidPrefixedParam = `${ValidPrefix}${ValidParam}`;

type ParamsByPathway = {
	[P in RovoChatPathway]: BaseRovoChatParams & { pathway: P };
};

export type RovoChatParams = Partial<ParamsByPathway[RovoChatPathway]>;
