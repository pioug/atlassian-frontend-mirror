import React, { useLayoutEffect, useRef } from 'react';

import Button from '@atlaskit/button/default/button';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Stack } from '@atlaskit/primitives/compiled/stack';

import { ReactionParticleEffect } from '../../components/ReactionParticleEffect';
import { freezeAnimations } from './freeze-animations';
import { emojiProvider, grinningFace } from './reaction-fixture-data';

export const ReactionParticleFrame = (): React.JSX.Element => {
	const viewport = useRef<HTMLDivElement>(null);

	useLayoutEffect(() => {
		const effect = viewport.current?.firstElementChild;
		if (effect instanceof HTMLElement) {
			// Gemini defaults to reduced motion. Reveal this frame to check the animated layout.
			effect.style.opacity = '1';
			freezeAnimations(effect, 590);
		}
	}, []);

	return (
		<Stack alignInline="start">
			<Box paddingBlockStart="space.800">
				<Box paddingBlockStart="space.800" paddingInlineEnd="space.500">
					<div ref={viewport}>
						<ReactionParticleEffect emojiProvider={emojiProvider} emojiId={grinningFace} />
					</div>
					<Button>Reacted</Button>
				</Box>
			</Box>
		</Stack>
	);
};
