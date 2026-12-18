import React from 'react';

import { IntlProvider } from 'react-intl';

import { Box } from '@atlaskit/primitives/compiled/box';
import { Inline } from '@atlaskit/primitives/compiled/inline';

import { AgentDropdownMenu } from '../src/ui/agent-dropdown-menu';

export default function (): React.JSX.Element {
	return (
		<IntlProvider locale="en">
			<Box padding="space.400">
				<Inline alignBlock="center" alignInline="center">
					<AgentDropdownMenu
						agentId="1"
						isForgeAgent={false}
						loadAgentPermissions={() =>
							Promise.resolve({ isEditEnabled: true, isDeleteEnabled: true })
						}
					/>
				</Inline>
			</Box>
		</IntlProvider>
	);
}
