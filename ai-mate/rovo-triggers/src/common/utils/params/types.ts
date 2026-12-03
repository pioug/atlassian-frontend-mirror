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

export interface BaseRovoChatParams {
	pathway: RovoChatPathway;
	agentId: string;
	conversationId: string;
	prompt: string;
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
