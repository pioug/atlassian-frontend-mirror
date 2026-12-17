import React, { Suspense, useState } from 'react';

import { IntlProvider } from 'react-intl';
import { graphql, RelayEnvironmentProvider, useLazyLoadQuery } from 'react-relay';
import { Network, Observable } from 'relay-runtime';

import { Box } from '@atlaskit/primitives/compiled/box';
import { Stack } from '@atlaskit/primitives/compiled/stack';
import { RovoAgentSelector } from '@atlaskit/rovo-agent-selector/rovo-agent-selector';
import type { AgentOption } from '@atlaskit/rovo-agent-selector/types';
import { createAtlassianMockRelayEnvironment } from '@atlassian/relay-test-utils/mock-environment';

import type { rovoAgentSelectorInteractiveQuery } from './__generated__/rovoAgentSelectorInteractiveQuery.graphql';

const agents = [
	{ id: 'support-helper', name: 'Support helper' },
	{ id: 'knowledge-guide', name: 'Knowledge guide' },
];

function createExampleEnvironment() {
	return createAtlassianMockRelayEnvironment({
		network: Network.create((request, variables) => {
			if (
				request.name !== 'rovoAgentSelectorInteractiveQuery' &&
				request.name !== 'rovoAgentSelectorInternal_AtlaskitRovoAgentSelectorPaginationQuery'
			) {
				return Observable.create((sink) =>
					sink.error(new Error(`Unexpected operation: ${request.name}`)),
				);
			}

			const input: unknown = variables.input;
			const search =
				typeof input === 'object' &&
				input !== null &&
				'name' in input &&
				typeof input.name === 'string'
					? input.name.toLowerCase()
					: '';

			return Observable.from({
				data: {
					agentStudio_getAgents: {
						pageInfo: { hasNextPage: false, endCursor: null },
						edges: agents
							.filter((agent) => agent.name.toLowerCase().includes(search))
							.map((agent) => ({
								cursor: agent.id,
								node: {
									__typename: 'AgentStudioAssistant',
									...agent,
									externalConfigReference: null,
									identityAccountId: null,
									creatorType: 'CUSTOMER',
									identityAccount: null,
								},
							})),
					},
				},
			});
		}),
	});
}

function AgentSelection({
	selectedAgent,
	onChange,
}: {
	selectedAgent: AgentOption | null;
	onChange: (agent: AgentOption | null) => void;
}) {
	const data = useLazyLoadQuery<rovoAgentSelectorInteractiveQuery>(
		graphql`
			query rovoAgentSelectorInteractiveQuery($cloudIdString: String!) {
				...rovoAgentSelector_AtlaskitRovoAgentSelector @arguments(cloudIdString: $cloudIdString)
			}
		`,
		{ cloudIdString: 'example-cloud-id' },
	);

	return (
		<RovoAgentSelector
			fragmentReference={data}
			cloudId="example-cloud-id"
			selectedAgent={selectedAgent}
			onChange={onChange}
			isFeatureEnabled
		/>
	);
}

export default function RovoAgentSelectorInteractive(): React.JSX.Element {
	const [environment] = useState(createExampleEnvironment);
	const [selectedAgent, setSelectedAgent] = useState<AgentOption | null>(null);
	const [statusMessage, setStatusMessage] = useState('');

	const handleChange = (agent: AgentOption | null) => {
		setSelectedAgent(agent);
		setStatusMessage(agent ? `Selected ${agent.label}.` : 'Agent selection cleared.');
	};

	return (
		<IntlProvider locale="en">
			<RelayEnvironmentProvider environment={environment}>
				<Stack space="space.100">
					<Suspense fallback={<Box>Loading agents...</Box>}>
						<AgentSelection selectedAgent={selectedAgent} onChange={handleChange} />
					</Suspense>
					<Box role="status" aria-label="Agent selection">
						{statusMessage}
					</Box>
				</Stack>
			</RelayEnvironmentProvider>
		</IntlProvider>
	);
}
