import React from 'react';

import Button from '@atlaskit/button/default/button';

import { Counter } from '../src/components/Counter';
import { StaticReaction } from '../src/components/StaticReaction';

export default function AccessibilityExample(): React.JSX.Element {
	return (
		<div>
			<Button>Previous control</Button>
			<StaticReaction>
				<span>Thumbs up reactions</span>
				<Counter value={2} />
			</StaticReaction>
			<Button>Next control</Button>
		</div>
	);
}
