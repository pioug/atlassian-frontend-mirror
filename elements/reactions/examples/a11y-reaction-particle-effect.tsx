import React from 'react';

import Button from '@atlaskit/button/default/button';

import { ReactionParticleEffect } from '../src/components/ReactionParticleEffect';
import { emojiProvider, thumbsUp } from './utils/accessibility-reactions';

export default function AccessibilityExample(): React.JSX.Element {
	return (
		<div>
			<ReactionParticleEffect emojiProvider={emojiProvider} emojiId={thumbsUp} />
			<Button>React to comment</Button>
		</div>
	);
}
