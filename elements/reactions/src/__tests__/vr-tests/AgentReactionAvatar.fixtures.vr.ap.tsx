import React from 'react';

import { Box } from '@atlaskit/primitives/compiled/box';
import { Inline } from '@atlaskit/primitives/compiled/inline';

import { AgentReactionAvatar } from '../../components/AgentReactionAvatar';

const agent = { name: 'Design reviewer' };
const avatarUrl =
	'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAIAAAAmkwkpAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAAEElEQVR4nGMQS98NRwzEcQDw8xOBWoN/SAAAAABJRU5ErkJggg==';
const personAvatarUrl =
	'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAIAAAAmkwkpAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAAEElEQVR4nGPYHiwMRwzEcQDZoxHRroeipAAAAABJRU5ErkJggg==';
const user = { id: 'reviewer', displayName: 'Avery Chen' };
const userWithPicture = { ...user, profilePicture: { path: personAvatarUrl } };

export const AgentReactionAvatarStates = (): React.JSX.Element => (
	<Box padding="space.050">
		<Inline space="space.150">
			<AgentReactionAvatar agent={agent} user={user} />
			<AgentReactionAvatar agent={{ ...agent, avatarUrl }} user={userWithPicture} />
		</Inline>
	</Box>
);
