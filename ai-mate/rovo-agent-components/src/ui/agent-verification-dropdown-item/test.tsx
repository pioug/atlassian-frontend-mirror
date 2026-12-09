import React from 'react';

import { IntlProvider } from 'react-intl';
import { graphql, RelayEnvironmentProvider, useLazyLoadQuery } from 'react-relay';
import { MockPayloadGenerator } from 'relay-test-utils';

import { FlagsProvider } from '@atlaskit/flag/flags-provider';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { createAtlassianMockRelayEnvironment } from '@atlassian/relay-test-utils/mock-environment';
import { addTraceId } from '@atlassian/relay-traceid';
import { screen } from '@atlassian/testing-library/screen';
import { act, render } from '@atlassian/testing-library/testing-library/react';
import { userEvent } from '@atlassian/testing-library/user-event';

import type { testAgentVerificationDropdownItemQuery } from './__generated__/testAgentVerificationDropdownItemQuery.graphql';
import { AgentVerificationDropdownItem } from './index';

const mockTrackAgentEvent = jest.fn();

jest.mock('@atlaskit/rovo-agent-analytics/actions', () => ({
	useRovoAgentActionAnalytics: () => ({ trackAgentEvent: mockTrackAgentEvent }),
}));

const OPERATION_NAME =
	'agentVerificationDropdownItem_AtlaskitRovoAgentComponents_updateAgentVerificationMutation';

type RenderProps = {
	isAbleToGovernAgents?: boolean;
	isVerified?: boolean;
	onClick?: () => void;
	testId?: string;
};

const TestWrapper = (props: RenderProps) => {
	const data = useLazyLoadQuery<testAgentVerificationDropdownItemQuery>(
		graphql`
			query testAgentVerificationDropdownItemQuery @relay_test_operation {
				agentStudio_agentById(id: "test-agent-id") @required(action: THROW) {
					... on AgentStudioAssistant {
						...agentVerificationDropdownItem_AtlaskitRovoAgentComponents_agentRef
							@dangerously_unaliased_fixme
					}
				}
				atlassianStudio_userSiteContext(cloudId: "test-cloud-id") {
					... on AtlassianStudioUserSiteContextOutput {
						userPermissions {
							...agentVerificationDropdownItem_AtlaskitRovoAgentComponents_userPermissionsRef
						}
					}
				}
			}
		`,
		{},
	);

	return (
		<div role="menu">
			<AgentVerificationDropdownItem
				agentRef={data.agentStudio_agentById}
				userPermissionsRef={data.atlassianStudio_userSiteContext?.userPermissions ?? null}
				onClick={props.onClick}
				testId={props.testId}
			/>
		</div>
	);
};

const renderComponent = (props: RenderProps = {}) => {
	const environment = createAtlassianMockRelayEnvironment();

	environment.mock.queueOperationResolver((operation) =>
		MockPayloadGenerator.generate(operation, {
			AgentStudioAssistant: () => ({
				id: 'test-agent-id',
				isVerified: props.isVerified ?? false,
			}),
			AtlassianStudioUserSiteContextOutput: () => ({
				userPermissions: {
					isAbleToGovernAgents: props.isAbleToGovernAgents ?? false,
				},
			}),
		}),
	);

	const result = render(
		<RelayEnvironmentProvider environment={environment}>
			<IntlProvider locale="en">
				<FlagsProvider>
					<TestWrapper {...props} />
				</FlagsProvider>
			</IntlProvider>
		</RelayEnvironmentProvider>,
	);

	return { ...result, environment };
};

describe('AgentVerificationDropdownItem', () => {
	beforeEach(() => {
		jest.clearAllMocks();
	});

	it('should not render when isAbleToGovernAgents is false', () => {
		renderComponent({ isAbleToGovernAgents: false, isVerified: false });

		expect(screen.queryByRole('menuitem', { name: 'Verify agent' })).toBeNull();
		expect(screen.queryByRole('menuitem', { name: 'Remove verification' })).toBeNull();
	});

	it('should show "Verify agent" when agent is not verified', () => {
		renderComponent({ isAbleToGovernAgents: true, isVerified: false });

		expect(screen.getByRole('menuitem', { name: 'Verify agent' })).toBeVisible();
		expect(screen.queryByRole('menuitem', { name: 'Remove verification' })).toBeNull();
	});

	it('should show "Remove verification" when agent is verified', () => {
		renderComponent({ isAbleToGovernAgents: true, isVerified: true });

		expect(screen.getByRole('menuitem', { name: 'Remove verification' })).toBeVisible();
		expect(screen.queryByRole('menuitem', { name: 'Verify agent' })).toBeNull();
	});

	it('should call mutation with verified=true when clicking verify agent', async () => {
		const user = userEvent.setup();
		const { environment } = renderComponent({
			isAbleToGovernAgents: true,
			isVerified: false,
		});

		await user.click(screen.getByRole('menuitem', { name: 'Verify agent' }));

		const mutation = environment.mock.getMostRecentOperation();
		expect(mutation.request.node.operation.name).toBe(
			'agentVerificationDropdownItem_AtlaskitRovoAgentComponents_updateAgentVerificationMutation',
		);
		expect(mutation.request.variables).toEqual({
			id: 'test-agent-id',
			verified: true,
		});
	});

	it('should call mutation with verified=false when clicking remove verification', async () => {
		const user = userEvent.setup();
		const { environment } = renderComponent({
			isAbleToGovernAgents: true,
			isVerified: true,
		});

		await user.click(screen.getByRole('menuitem', { name: 'Remove verification' }));

		const mutation = environment.mock.getMostRecentOperation();
		expect(mutation.request.node.operation.name).toBe(
			'agentVerificationDropdownItem_AtlaskitRovoAgentComponents_updateAgentVerificationMutation',
		);
		expect(mutation.request.variables).toEqual({
			id: 'test-agent-id',
			verified: false,
		});
	});

	it('should show success flag when mutation succeeds', async () => {
		const user = userEvent.setup();
		const { environment } = renderComponent({
			isAbleToGovernAgents: true,
			isVerified: false,
		});

		await user.click(screen.getByRole('menuitem', { name: 'Verify agent' }));

		act(() => {
			environment.mock.resolveMostRecentOperation((operation) =>
				MockPayloadGenerator.generate(operation, {
					AgentStudioUpdateAgentVerificationPayload: () => ({
						success: true,
						errors: null,
						agent: {
							id: 'test-agent-id',
							isVerified: true,
						},
					}),
				}),
			);
		});

		expect(await screen.findByRole('alert')).toHaveTextContent(/Agent verified/);
	});

	it('should show error flag when mutation fails with errors', async () => {
		const user = userEvent.setup();
		const { environment } = renderComponent({
			isAbleToGovernAgents: true,
			isVerified: false,
		});

		await user.click(screen.getByRole('menuitem', { name: 'Verify agent' }));

		act(() => {
			environment.mock.rejectMostRecentOperation(new Error('Test error message'));
		});

		expect(await screen.findByRole('alert')).toHaveTextContent(/Failed to verify agent/);
	});

	describe('mutation trace ID analytics', () => {
		const clickAndRecordTraces = async (label: string, verified: boolean) => {
			const user = userEvent.setup();
			const rendered = renderComponent({ isAbleToGovernAgents: true, isVerified: !verified });
			await user.click(screen.getByRole('menuitem', { name: label }));
			addTraceId(OPERATION_NAME, 'other-request-trace', { id: 'other-agent-id', verified });
			addTraceId(OPERATION_NAME, 'verification-trace', { id: 'test-agent-id', verified });
			return rendered;
		};

		const resolveVerification = (
			environment: ReturnType<typeof renderComponent>['environment'],
			payload: { success: boolean; errors: Array<{ message: string }> | null },
		) => {
			act(() => {
				environment.mock.resolveMostRecentOperation((operation) =>
					MockPayloadGenerator.generate(operation, {
						AgentStudioUpdateAgentVerificationPayload: () => ({
							...payload,
							agent: { id: 'test-agent-id', isVerified: payload.success },
						}),
					}),
				);
			});
		};

		it.each([
			{ label: 'Verify agent', verified: true, action: 'verify' },
			{ label: 'Remove verification', verified: false, action: 'unverify' },
		])('tracks $action with the trace of its own request', async ({ label, verified, action }) => {
			passGate('agent-create-anywhere-instrumentation');
			passGate('rovo_agent_analytics_trace_id');
			const { environment } = await clickAndRecordTraces(label, verified);

			resolveVerification(environment, { success: true, errors: null });

			expect(mockTrackAgentEvent).toHaveBeenCalledWith({
				action,
				actionSubject: 'rovoAgent',
				attributes: { traceId: 'verification-trace' },
			});
		});

		it('tracks a payload error with the trace', async () => {
			passGate('agent-create-anywhere-instrumentation');
			passGate('rovo_agent_analytics_trace_id');
			const { environment } = await clickAndRecordTraces('Verify agent', true);

			resolveVerification(environment, { success: false, errors: [{ message: 'Not allowed' }] });

			expect(mockTrackAgentEvent).toHaveBeenCalledWith({
				action: 'verify',
				actionSubject: 'rovoAgentError',
				attributes: {
					agentId: 'test-agent-id',
					error: { message: 'Not allowed' },
					traceId: 'verification-trace',
				},
			});
		});

		it('tracks a request error with the trace', async () => {
			passGate('agent-create-anywhere-instrumentation');
			passGate('rovo_agent_analytics_trace_id');
			const { environment } = await clickAndRecordTraces('Verify agent', true);

			act(() => {
				environment.mock.rejectMostRecentOperation(new Error('Network down'));
			});

			expect(mockTrackAgentEvent).toHaveBeenCalledWith({
				action: 'verify',
				actionSubject: 'rovoAgentError',
				attributes: {
					agentId: 'test-agent-id',
					error: { message: 'Network down' },
					traceId: 'verification-trace',
				},
			});
		});

		it('tracks a null trace with rovo_agent_analytics_trace_id off', async () => {
			passGate('agent-create-anywhere-instrumentation');
			failGate('rovo_agent_analytics_trace_id');
			const { environment } = await clickAndRecordTraces('Verify agent', true);

			resolveVerification(environment, { success: true, errors: null });

			expect(mockTrackAgentEvent).toHaveBeenCalledWith({
				action: 'verify',
				actionSubject: 'rovoAgent',
				attributes: { traceId: null },
			});
		});

		it('tracks a null trace with agent-create-anywhere-instrumentation off', async () => {
			failGate('agent-create-anywhere-instrumentation');
			const { environment } = await clickAndRecordTraces('Verify agent', true);

			resolveVerification(environment, { success: true, errors: null });

			expect(mockTrackAgentEvent).toHaveBeenCalledWith({
				action: 'verify',
				actionSubject: 'rovoAgent',
				attributes: { traceId: null },
			});
		});
	});

	it('should be accessible', async () => {
		const { container } = renderComponent({
			isAbleToGovernAgents: true,
			isVerified: false,
		});

		await expect(container).toBeAccessible();
	});
});
