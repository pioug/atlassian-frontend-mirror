import type { AgentInteractionsEventPayload } from '../actions/groups/agent-interactions';
import type { AgentPickerEventPayload } from '../actions/groups/agent-picker';
import type { AgentProfileEventPayload } from '../actions/groups/agent-profile';
import type { AuthEventPayload } from '../actions/groups/auth';
import type { BrowseAgentsEventPayload } from '../actions/groups/browse-agents';
import type { CreateFlowEventPayload } from '../actions/groups/create-flow';
import type { DebugEventPayload } from '../actions/groups/debug';
import type { EditingEventPayload } from '../actions/groups/editing';
import type { EvaluationEventPayload } from '../actions/groups/evaluation';
import type { InsightsEventPayload } from '../actions/groups/insights';
import type { KnowledgeFiltersEventPayload } from '../actions/groups/knowledge-filters';
import type { ModelPreferencesEventPayload } from '../actions/groups/model-preferences';
import type { SubagentInteractionsEventPayload } from '../actions/groups/subagent-interactions';
import type { ToolsEventPayload } from '../actions/groups/tools';
import type { TriggerEventPayload } from '../actions/groups/triggers';
import type { ValueCalculatorEventPayload } from '../actions/groups/value-calculator';

export type RemainingRequired<T, P extends Partial<T>> = Required<Omit<T, keyof P>>;

export type BaseAgentAnalyticsAttributes = {
	touchPoint?: string;
	/** Agent UUID, not the ARI. From an ARI, use `RovoAgentAri.parse(ari).agentId` in a try/catch. */
	agentId?: string;
	/** Agent ARI, `ari:cloud:rovo::agent/activation/{activationId}/{agentId}`. */
	agentAri?: string;
};

export type BrowseCardAnalyticsContext = {
	browseSessionId?: string;
	modalEntrypointSource?: string;
	category?: string;
	section?: 'hero' | 'codingAgents' | 'recommended' | 'templates' | 'categoryResults';
	sectionPosition?: number;
	cardSource?:
		| 'recommendations'
		| 'availableCodingAgents'
		| 'marketplace'
		| 'templates'
		| 'agentSearch';
	placementReason?:
		| 'firstRecommendation'
		| 'jiraCodingAgent'
		| 'ursRecommendation'
		| 'usageRankedFallback';
	agentType?: 'codingAgent' | 'rovoAgent' | 'template' | 'unknown';
	isJiraCodingAgent?: boolean;
	isPopular?: boolean;
	interactionElement?: 'card' | 'chatButton' | 'menuTrigger' | 'menuItem';
};

/**
 * Common attributes for events scoped to a single versioned agent.
 *
 * Extends `BaseAgentAnalyticsAttributes` with versioning state so DS can
 * distinguish first-publish vs republish, edits-on-draft vs edits-after-publish,
 * etc. without needing a separate event per state.
 *
 * - `agentIsPublished` — sourced from the BE `AgentStudioAssistant.isPublished`
 *   field. Whether the agent has at least one published version.
 * - `agentVersionNumber` — the version number the event relates to (e.g. the
 *   version being edited or published). Sourced from the BE
 *   `AgentStudioAssistant.version.versionNumber` field.
 *
 * Apply to every event scoped to a single agent (CRUD, publish, AND usage events).
 * Pre-mutation create-flow events stay attribute-free — no `agentId` exists yet.
 */
export type VersionedAgentAttributes = BaseAgentAnalyticsAttributes & {
	agentIsPublished?: boolean | null;
	agentVersionNumber?: number | null;
};

/**
 * Attributes for events fired after a mutation settles.
 *
 * - `traceId` — the gateway trace ID of the mutation request, or `null` when it
 *   couldn't be captured (e.g. the operation was resolved through a chat action).
 *
 * Set with `getMutationTraceId`, which returns `null` until both
 * `agent-create-anywhere-instrumentation` and `rovo_agent_analytics_trace_id` are on.
 */
export type MutationTraceAttributes = {
	traceId: string | null;
};

/**
 * `rovoAgentError` payload for errors raised by a mutation. Annotate post-mutation
 * error payloads with `satisfies MutationErrorEventPayload` so `traceId` is required.
 */
export type MutationErrorEventPayload = ErrorEventPayload & {
	attributes: MutationTraceAttributes;
};

/** Common library attribute injected into all events */
export const LIBRARY_ATTRIBUTE = 'agents-analytics' as const;

/**
 * Generic error event payload type.
 * Use with `trackAgentEvent()` to track error events.
 */
export type ErrorEventPayload = {
	actionSubject: 'rovoAgentError';
	action: string;
	attributes: {
		error: { message: string };
		[key: string]: unknown;
	};
};

/**
 * Union of all event payload types.
 * Use with `trackAgentEvent()` for typed event tracking.
 */
export type EventPayload =
	| AuthEventPayload
	| EditingEventPayload
	| AgentInteractionsEventPayload
	| AgentPickerEventPayload
	| AgentProfileEventPayload
	| BrowseAgentsEventPayload
	| SubagentInteractionsEventPayload
	| DebugEventPayload
	| ToolsEventPayload
	| TriggerEventPayload
	| EvaluationEventPayload
	| InsightsEventPayload
	| ValueCalculatorEventPayload
	| ErrorEventPayload
	| KnowledgeFiltersEventPayload
	| ModelPreferencesEventPayload
	| CreateFlowEventPayload;
