import React from 'react';

import { Inline } from '@atlaskit/primitives/compiled/inline';

import { Counter } from '../../components/Counter';
import { ReactionButton } from '../../components/ReactionButton';

const onClick = () => {};

export const ReactionButtonStates = (): React.JSX.Element => (
	<Inline space="space.100">
		<ReactionButton ariaLabel="Default reaction" onClick={onClick}>
			<Counter value={2} />
		</ReactionButton>
		<ReactionButton ariaLabel="Selected reaction" onClick={onClick} reacted ariaPressed>
			<Counter value={2} />
		</ReactionButton>
		<ReactionButton ariaLabel="Subtle reaction" onClick={onClick} showSubtleStyle>
			<Counter value={2} />
		</ReactionButton>
		<ReactionButton
			ariaLabel="Compact opaque reaction"
			onClick={onClick}
			showOpaqueBackground
			useCompactStyles
		>
			<Counter value={2} />
		</ReactionButton>
	</Inline>
);
