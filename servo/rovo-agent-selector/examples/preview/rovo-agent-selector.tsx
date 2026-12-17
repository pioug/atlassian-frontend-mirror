import React, { useState } from 'react';

import { IntlProvider } from 'react-intl';
import { graphql, RelayEnvironmentProvider, useLazyLoadQuery } from 'react-relay';
import { Network, Observable } from 'relay-runtime';

import { cssMap } from '@atlaskit/css';
import { Box } from '@atlaskit/primitives/compiled/box';
import { RovoAgentSelector } from '@atlaskit/rovo-agent-selector/rovo-agent-selector';
import { token } from '@atlaskit/tokens';
import { createAtlassianMockRelayEnvironment } from '@atlassian/relay-test-utils/mock-environment';

import type { rovoAgentSelectorPreviewQuery } from './__generated__/rovoAgentSelectorPreviewQuery.graphql';

function SelectedAgent() {
	const data = useLazyLoadQuery<rovoAgentSelectorPreviewQuery>(
		graphql`
			query rovoAgentSelectorPreviewQuery($cloudIdString: String!) {
				...rovoAgentSelector_AtlaskitRovoAgentSelector @arguments(cloudIdString: $cloudIdString)
			}
		`,
		{ cloudIdString: 'mock-cloud-id' },
	);

	return (
		<RovoAgentSelector
			testId="rovo-agent-selector"
			fragmentReference={data}
			cloudId="mock-cloud-id"
			selectedAgent={{
				label: 'Agent 0',
				value: 'agent-0',
				externalConfigReference: 'ref-0',
				identityAccountId: 'account-0',
				isForgeAgent: false,
			}}
			isFeatureEnabled
		/>
	);
}

const styles = cssMap({
	subject: {
		width: '300px',
		display: 'block',
		alignItems: 'center',
		justifyContent: 'center',
		gap: token('space.200'),
	},
});

const agents = Array.from({ length: 10 }, (_, index) => ({
	id: `agent-${index}`,
	name: `Agent ${index}`,
	externalConfigReference: `ref-${index}`,
	identityAccountId: `account-${index}`,
	creatorType: 'CUSTOMER',
	identityAccount: null,
}));

function createPreviewEnvironment(onFetch?: () => void) {
	return createAtlassianMockRelayEnvironment({
		network: Network.create((_request, variables) => {
			onFetch?.();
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
								cursor: `cursor-${agent.id}`,
								node: { __typename: 'AgentStudioAssistant', ...agent },
							})),
					},
				},
			});
		}),
	});
}

export default function Preview({ onFetch }: { onFetch?: () => void }): React.JSX.Element {
	const [environment] = useState(() => createPreviewEnvironment(onFetch));

	return (
		<IntlProvider locale="en">
			<RelayEnvironmentProvider environment={environment}>
				<Box testId="component-preview" xcss={styles.subject}>
					<SelectedAgent />
				</Box>
			</RelayEnvironmentProvider>
		</IntlProvider>
	);
}
