import { type BooleanValidParam, type ValidParam, type ValidPrefix } from './types';

export const ROVO_PARAM_PREFIX: ValidPrefix = 'rovoChat';

// Only the original router parameters use the `!=false` predicate. Applying it to a new
// parameter would reject URLs that previously matched.
const usesLegacyRouterPredicate = {
	pathway: true,
	agentId: true,
	conversationId: true,
	prompt: true,
	cloudId: true,
	triggerOpen: true,
	insertPrompt: true,
	stagingAreaOpen: true,
	messageIdSelectedForPreview: true,
	invocationIdSelectedForPreview: true,
	promptLibraryOpen: true,
	rovoJourneyId: true,
	searchQuery: true,
	spaceId: false,
	initiator: false,
} satisfies Record<ValidParam, boolean>;

export const ROVO_VALID_PARAMS = Object.keys(usesLegacyRouterPredicate) as ValidParam[];
export const RESOURCE_ROUTER_PARAMS: readonly ValidParam[] = ROVO_VALID_PARAMS.filter(
	(param) => usesLegacyRouterPredicate[param],
);

// A record so that adding a boolean field to BaseRovoChatParams, required or optional, fails to
// compile until it is listed here.
const ROVO_BOOLEAN_PARAM_RECORD: Record<BooleanValidParam, true> = {
	triggerOpen: true,
	stagingAreaOpen: true,
	promptLibraryOpen: true,
};
// Object.keys returns string[], but the record's keys are exactly BooleanValidParam.
export const ROVO_BOOLEAN_PARAMS = Object.keys(
	ROVO_BOOLEAN_PARAM_RECORD,
) as readonly BooleanValidParam[];
