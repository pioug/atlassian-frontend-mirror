/**
 * @jsxRuntime classic
 * @jsx jsx
 * @jsxFrag React.Fragment
 */
import React, { useState } from 'react';

import { css, jsx, keyframes } from '@compiled/react';

import { useIsReducedMotion } from '@atlaskit/motion/use-is-reduced-motion';
import { token } from '@atlaskit/tokens';

// Compiled keyframes preserve the perspective and depth of the digit roll.
const enterFromBelow = keyframes({
	from: {
		opacity: 0,
		transform: 'perspective(160px) translate3d(0, 12px, -24px) scale(0.92)',
	},
	to: { opacity: 1, transform: 'perspective(160px) translateZ(0) scale(1)' },
});

const exitToAbove = keyframes({
	from: { opacity: 1, transform: 'perspective(160px) translateZ(0) scale(1)' },
	to: {
		opacity: 0,
		transform: 'perspective(160px) translate3d(0, -12px, -24px) scale(0.92)',
	},
});

const enterFromAbove = keyframes({
	from: {
		opacity: 0,
		transform: 'perspective(160px) translate3d(0, -12px, -24px) scale(0.92)',
	},
	to: { opacity: 1, transform: 'perspective(160px) translateZ(0) scale(1)' },
});

const exitToBelow = keyframes({
	from: { opacity: 1, transform: 'perspective(160px) translateZ(0) scale(1)' },
	to: {
		opacity: 0,
		transform: 'perspective(160px) translate3d(0, 12px, -24px) scale(0.92)',
	},
});

const viewport = css({
	display: 'grid',
	overflow: 'hidden',
});

// Stacking the counts in one grid cell holds room for both digit widths during the roll.
const cell = css({ gridArea: '1 / 1' });

const layer = css({
	pointerEvents: 'none',
	animationDuration: token('motion.duration.medium'),
	animationTimingFunction: token('motion.easing.inout.bold'),
	animationFillMode: 'both',
	'@media (prefers-reduced-motion: reduce)': {
		display: 'none',
		animationName: 'none',
	},
});

const increasingEntry = css({ animationName: enterFromBelow });
const increasingExit = css({ animationName: exitToAbove });
const decreasingEntry = css({ animationName: enterFromAbove });
const decreasingExit = css({ animationName: exitToBelow });

const hiddenDuringRoll = css({
	opacity: 0,
	'@media (prefers-reduced-motion: reduce)': { opacity: 1 },
});

type Count = { value: number; label: string };
type CountDisplay = Count & { previous: Count | null };

export const ReactionCountRoll = ({
	value,
	label,
	testId,
}: Count & { testId: string }): JSX.Element => {
	const reducedMotion = useIsReducedMotion();
	const [count, setCount] = useState<CountDisplay>({ value, label, previous: null });

	const labelChanged = count.label !== label;
	if (count.value !== value || labelChanged || (reducedMotion && count.previous)) {
		let previous = reducedMotion ? null : count.previous;
		if (labelChanged) {
			previous =
				!reducedMotion && count.value !== value && count.label && label
					? { value: count.value, label: count.label }
					: null;
		}
		setCount({ value, label, previous });
	}

	const previous = reducedMotion ? null : count.previous;
	const increasing = previous !== null && count.value > previous.value;

	return (
		<span css={viewport}>
			<span data-testid={testId} css={[cell, previous !== null && hiddenDuringRoll]}>
				{label}
			</span>
			{previous && (
				<>
					<span
						key={`out-${label}`}
						aria-hidden="true"
						css={[cell, layer, increasing && increasingExit, !increasing && decreasingExit]}
					>
						{previous.label}
					</span>
					<span
						key={`in-${label}`}
						aria-hidden="true"
						css={[cell, layer, increasing && increasingEntry, !increasing && decreasingEntry]}
						onAnimationEnd={() => {
							setCount((current) => (current === count ? { ...current, previous: null } : current));
						}}
					>
						{label}
					</span>
				</>
			)}
		</span>
	);
};
