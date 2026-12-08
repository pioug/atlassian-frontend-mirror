import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { getMutationTraceId } from './getMutationTraceId';

describe('getMutationTraceId', () => {
	it('returns the trace id with agent-create-anywhere-instrumentation and rovo_agent_analytics_trace_id on', () => {
		passGate('agent-create-anywhere-instrumentation');
		passGate('rovo_agent_analytics_trace_id');

		expect(getMutationTraceId('trace-1')).toBe('trace-1');
	});

	it('returns null for a missing trace id with both gates on', () => {
		passGate('agent-create-anywhere-instrumentation');
		passGate('rovo_agent_analytics_trace_id');

		expect(getMutationTraceId(undefined)).toBeNull();
	});

	it('returns null with rovo_agent_analytics_trace_id off', () => {
		passGate('agent-create-anywhere-instrumentation');
		failGate('rovo_agent_analytics_trace_id');

		expect(getMutationTraceId('trace-1')).toBeNull();
	});

	it('returns null with agent-create-anywhere-instrumentation off', () => {
		failGate('agent-create-anywhere-instrumentation');

		expect(getMutationTraceId('trace-1')).toBeNull();
	});
});
