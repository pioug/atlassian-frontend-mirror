import React from 'react';

import { IntlProvider } from 'react-intl';

import { Stack } from '@atlaskit/primitives/compiled/stack';

import { AgentReactionName } from '../../components/AgentReactionName';

const agent = { name: 'Design reviewer' };

export const AgentReactionNameStates = (): React.JSX.Element => (
	<IntlProvider locale="en">
		<Stack space="space.100" alignInline="start">
			<AgentReactionName agent={agent} personName="Avery Chen" />
			<AgentReactionName agent={{ ...agent, isLoading: true }} personName="Avery Chen" />
		</Stack>
	</IntlProvider>
);
