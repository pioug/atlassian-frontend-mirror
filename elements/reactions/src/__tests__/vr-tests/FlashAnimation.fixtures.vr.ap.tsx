import React, { useLayoutEffect, useRef } from 'react';

import { Inline } from '@atlaskit/primitives/compiled/inline';

import { Counter } from '../../components/Counter';
import { FlashAnimation } from '../../components/FlashAnimation';
import { freezeAnimations } from './freeze-animations';

export const ReactionFlashFrame = (): React.JSX.Element => {
	const highlighted = useRef<HTMLDivElement>(null);

	useLayoutEffect(() => {
		if (highlighted.current) {
			freezeAnimations(highlighted.current, 350);
		}
	}, []);

	return (
		<Inline space="space.100">
			<div>
				<FlashAnimation>
					<Counter value={5} />
				</FlashAnimation>
			</div>
			<div ref={highlighted}>
				<FlashAnimation flash>
					<Counter value={5} />
				</FlashAnimation>
			</div>
		</Inline>
	);
};
