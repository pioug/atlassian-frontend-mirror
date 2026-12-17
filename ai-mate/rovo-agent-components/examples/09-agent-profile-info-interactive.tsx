import React, { useState } from 'react';

import { IntlProvider } from 'react-intl';

import { AgentStarCount } from '@atlaskit/rovo-agent-components/ui/agent-profile-info/AgentStarCount';
import {
	AgentProfileCreator,
	AgentProfileInfo,
} from '@atlaskit/rovo-agent-components/ui/AgentProfileInfo';

export default function AgentProfileInfoExample(): React.JSX.Element {
	const [isStarred, setIsStarred] = useState(false);

	return (
		<IntlProvider locale="en">
			<AgentProfileInfo
				agentName="Release planner"
				agentDescription="Helps teams prepare concise release updates."
				creatorRender={
					<AgentProfileCreator
						creator={{
							type: 'CUSTOMER',
							name: 'Product Operations',
							profileLink: 'https://example.com/teams/product-operations',
						}}
						isLoading={false}
						onCreatorLinkClick={() => {}}
					/>
				}
				starCountRender={<AgentStarCount starCount={24 + (isStarred ? 1 : 0)} isLoading={false} />}
				isStarred={isStarred}
				isHidden={false}
				onStarToggle={() => setIsStarred((value) => !value)}
			/>
		</IntlProvider>
	);
}
