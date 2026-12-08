import { fg } from '@atlaskit/platform-feature-flags/fg';

/**
 * Returns the `traceId` attribute for a Rovo Agent event fired after a mutation, or `null`
 * while `agent-create-anywhere-instrumentation` or `rovo_agent_analytics_trace_id` is off.
 */
export const getMutationTraceId = (traceId: string | null | undefined): string | null =>
	// eslint-disable-next-line @atlaskit/platform/no-preconditioning -- rovo_agent_analytics_trace_id rolls out separately but only while agent-create-anywhere-instrumentation is on; remove when either gate is cleaned up.
	fg('agent-create-anywhere-instrumentation') && fg('rovo_agent_analytics_trace_id')
		? (traceId ?? null)
		: null;
