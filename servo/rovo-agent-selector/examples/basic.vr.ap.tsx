import React from 'react';

import { IntlProvider } from 'react-intl';
import { graphql, RelayEnvironmentProvider, useLazyLoadQuery } from 'react-relay';
import { MockPayloadGenerator } from 'relay-test-utils';

import { createAtlassianMockRelayEnvironment } from '@atlassian/relay-test-utils/mock-environment';

import { RovoAgentSelector } from '../src';
import { generateMockAgentEdges } from '../src/common/utils/generate-mock-agent-edges';
import type { basicRovoAgentSelectorQuery } from './__generated__/basicRovoAgentSelectorQuery.graphql';

const TestRenderer = () => {
	const data = useLazyLoadQuery<basicRovoAgentSelectorQuery>(
		graphql`
			query basicRovoAgentSelectorQuery($cloudIdString: String!) {
				# eslint-disable-next-line @atlassian/relay/must-colocate-fragment-spreads
				...rovoAgentSelector_AtlaskitRovoAgentSelector @arguments(cloudIdString: $cloudIdString)
			}
		`,
		{
			cloudIdString: 'mock-cloud-id',
		},
	);

	return (
		<RovoAgentSelector
			testId="rovo-agent-selector"
			fragmentReference={data}
			cloudId="mock-cloud-id"
			isFeatureEnabled
		/>
	);
};

export default function Basic(): React.JSX.Element {
	const environment = createAtlassianMockRelayEnvironment();

	environment.mock.queueOperationResolver((operation) =>
		MockPayloadGenerator.generate(operation, {
			AgentStudioAgentsConnection: () => ({
				pageInfo: {
					hasNextPage: false,
					endCursor: null,
				},
				edges: generateMockAgentEdges(10).map((edge) => ({
					...edge,
					node: { ...edge.node, identityAccount: null },
				})),
			}),
		}),
	);

	return (
		<IntlProvider locale="en">
			<RelayEnvironmentProvider environment={environment}>
				<TestRenderer />
			</RelayEnvironmentProvider>
		</IntlProvider>
	);
}
