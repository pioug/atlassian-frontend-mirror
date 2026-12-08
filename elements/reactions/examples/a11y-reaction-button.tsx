import React, { useState } from 'react';

import { Counter } from '../src/components/Counter';
import { ReactionButton } from '../src/components/ReactionButton';

export default function AccessibilityExample(): React.JSX.Element {
	const [pressed, setPressed] = useState(false);

	return (
		<ReactionButton
			ariaLabel="Thumbs up"
			ariaPressed={pressed}
			reacted={pressed}
			onClick={() => setPressed(!pressed)}
		>
			<Counter value={pressed ? 2 : 1} />
		</ReactionButton>
	);
}
