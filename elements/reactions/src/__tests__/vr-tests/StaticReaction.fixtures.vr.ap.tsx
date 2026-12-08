import React from 'react';

import { Inline } from '@atlaskit/primitives/compiled/inline';

import { Counter } from '../../components/Counter';
import { StaticReaction } from '../../components/StaticReaction';

export const StaticReactionStates = (): React.JSX.Element => (
	<Inline space="space.100">
		<StaticReaction testId="static-reaction-default">
			<Counter value={2} />
		</StaticReaction>
		<StaticReaction testId="static-reaction-hover">
			<Counter value={125} />
		</StaticReaction>
	</Inline>
);
