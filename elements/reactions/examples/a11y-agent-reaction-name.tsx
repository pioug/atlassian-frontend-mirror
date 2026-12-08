import React from 'react';

import { IntlProvider } from 'react-intl';

import { AgentReactionName } from '../src/components/AgentReactionName';

const agent = { name: 'Design reviewer' };

export default function AccessibilityExample(): React.JSX.Element {
	return (
		<IntlProvider locale="en">
			<AgentReactionName agent={agent} personName="Avery Chen" />
			<AgentReactionName agent={{ ...agent, isLoading: true }} personName="Morgan Lee" />
		</IntlProvider>
	);
}
