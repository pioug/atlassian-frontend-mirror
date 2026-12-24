/**
 * @jsxRuntime classic
 * @jsx jsx
 */
// eslint-disable-next-line @typescript-eslint/consistent-type-imports -- jsx required at runtime for @jsxRuntime classic
import { css, jsx, keyframes } from '@compiled/react';

import { token } from '@atlaskit/tokens';

const appear = keyframes({
	from: { opacity: 0 },
	to: { opacity: 1 },
});

const sweep = keyframes({
	from: { transform: 'translateX(-100%)' },
	to: { transform: 'translateX(250%)' },
});

// The anchor has no height, so the indicator does not change the size of the popup. It sits above
// the list, which is positioned and comes later, so the bar stays visible.
const anchorStyles = css({
	position: 'relative',
	zIndex: 1,
	height: 0,
	pointerEvents: 'none',
});

// The indicator appears after a delay, so results that arrive quickly do not make it flash.
const delayedStyles = css({
	opacity: 0,
	animationName: appear,
	animationDuration: token('motion.duration.medium'),
	animationDelay: '200ms',
	animationFillMode: 'forwards',
});

// The bar fills the popup's top padding (`space.050`), so it does not cover a row.
const trackStyles = css({
	position: 'absolute',
	insetBlockStart: token('space.negative.050'),
	insetInline: 0,
	height: token('space.050'),
	overflow: 'hidden',
	backgroundColor: token('color.background.neutral'),
});

const barStyles = css({
	width: '40%',
	height: '100%',
	backgroundColor: token('color.background.brand.bold'),
	animationName: sweep,
	animationDuration: '1.2s',
	animationTimingFunction: 'ease-in-out',
	animationIterationCount: 'infinite',
	'@media (prefers-reduced-motion: reduce)': {
		width: '100%',
		animationName: 'none',
	},
});

export const TypeAheadLoadingIndicator = (): jsx.JSX.Element => (
	<div css={anchorStyles} aria-hidden="true" data-testid="typeahead-loading-indicator">
		<div css={delayedStyles}>
			<div css={trackStyles}>
				<div css={barStyles} />
			</div>
		</div>
	</div>
);
