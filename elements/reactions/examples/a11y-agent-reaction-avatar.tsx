import React from 'react';

import Button from '@atlaskit/button/default/button';

import { AgentReactionAvatar } from '../src/components/AgentReactionAvatar';

const user = { id: 'avery', displayName: 'Avery Chen' };
const agent = { name: 'Design reviewer' };

export default function AccessibilityExample(): React.JSX.Element {
	return (
		<div>
			<AgentReactionAvatar agent={agent} user={user} />
			<Button>After the avatars</Button>
		</div>
	);
}
