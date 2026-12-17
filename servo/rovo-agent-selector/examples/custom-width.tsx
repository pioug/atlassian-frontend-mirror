import React from 'react';

import { IntlProvider } from 'react-intl';
import { graphql, RelayEnvironmentProvider, useLazyLoadQuery } from 'react-relay';
import { MockPayloadGenerator } from 'relay-test-utils';

import { cssMap } from '@atlaskit/css';
import { Box } from '@atlaskit/primitives/compiled/box';
import { createAtlassianMockRelayEnvironment } from '@atlassian/relay-test-utils/mock-environment';

import { RovoAgentSelector } from '../src';
import { generateMockAgentEdges } from '../src/common/utils/generate-mock-agent-edges';
import type { customWidthRovoAgentSelectorQuery } from './__generated__/customWidthRovoAgentSelectorQuery.graphql';

const containerStyles = cssMap({
	container: {
		width: '400px',
	},
});

const TestRenderer = () => {
	const data = useLazyLoadQuery<customWidthRovoAgentSelectorQuery>(
		graphql`
			query customWidthRovoAgentSelectorQuery($cloudIdString: String!) {
				# eslint-disable-next-line @atlassian/relay/must-colocate-fragment-spreads
				...rovoAgentSelector_AtlaskitRovoAgentSelector @arguments(cloudIdString: $cloudIdString)
			}
		`,
		{
			cloudIdString: 'mock-cloud-id',
		},
	);

	return (
		<Box xcss={containerStyles.container}>
			<RovoAgentSelector
				testId="rovo-agent-selector"
				fragmentReference={data}
				cloudId="mock-cloud-id"
				isFeatureEnabled
			/>
		</Box>
	);
};

export default function CustomWidth(): React.JSX.Element {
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
