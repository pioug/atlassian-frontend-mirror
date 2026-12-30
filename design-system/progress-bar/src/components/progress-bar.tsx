/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import React from 'react';

import { css, cssMap, jsx, keyframes } from '@compiled/react';

import { fg } from '@atlaskit/platform-feature-flags/fg';
import { token } from '@atlaskit/tokens';

import type { DefaultProgressBarProps } from '../types';

const MIN_VALUE = 0;
const MAX_VALUE = 1;

const increasingBarAnimation = keyframes({
	from: { left: '-5%', width: '5%' },
	to: { left: '130%', width: ' 100%' },
});

const decreasingBarAnimation = keyframes({
	from: { left: '-80%', width: '80%' },
	to: { left: '110%', width: '10%' },
});

const containerStyles = css({
	width: '100%',
	height: 6,
	position: 'relative',
	backgroundColor: token('color.background.neutral'),
	borderRadius: token('radius.full'),
	overflow: 'hidden',
});

const containerAppearance = cssMap({
	default: { backgroundColor: token('color.background.neutral') },
	success: { backgroundColor: token('color.background.neutral') },
	inverse: {
		backgroundColor: token('color.background.inverse.subtle'),
	},
});

const barAppearance = cssMap({
	default: { backgroundColor: token('color.background.neutral.bold') },
	success: { backgroundColor: token('color.background.success.bold') },
	inverse: { backgroundColor: token('elevation.surface') },
});

const barStyles = css({
	display: 'block',
	height: 6,
	position: 'absolute',
	borderRadius: token('radius.full'),
});

const determinateBarStyles = css({
	transition: 'width 0.2s',
});

/**
 * Stop dot styles (gated by `platform-dst-progress-bar-stop-dot`).
 *
 * The determinate bar is a row: the filled bar, a 1px gap, then the remaining track. A 4px dot sits
 * 1px in from the end of the track. The bar stops before the dot until the value reaches 1. The
 * container's rounded clip gives the outer ends their shape, so the inner ends stay square.
 */
const DOT_SIZE = 4;
const DOT_INSET = 1;
const GAP = 1;

const stopDotContainerStyles = css({
	display: 'flex',
	backgroundColor: 'transparent',
});

// The bar scales linearly with `--ds-progress-bar-value`, but stops before the end dot. The 6px it
// leaves free is the dot (4px), its inset (1px) and the gap before it (1px).
const stopDotBarStyles = css({
	display: 'block',
	width: 'clamp(0px, var(--ds-progress-bar-value, 0%), calc(100% - 6px))',
	height: 6,
	flexShrink: 0,
	transition: 'width 0.2s',
});

const stopDotBarCompleteStyles = css({
	width: '100%',
});

const stopDotTrackStyles = css({
	display: 'block',
	height: 6,
	flexGrow: 1,
});

const stopDotTrackAfterBarStyles = css({
	marginInlineStart: GAP,
});

const stopDotTrackAppearance = cssMap({
	default: { backgroundColor: token('color.background.neutral') },
	success: { backgroundColor: token('color.background.neutral') },
	inverse: { backgroundColor: token('color.background.inverse.subtle') },
});

const dotStyles = css({
	display: 'block',
	width: DOT_SIZE,
	height: DOT_SIZE,
	position: 'absolute',
	borderRadius: token('radius.full'),
	// Centre the 4px dot in the 6px track.
	insetBlockStart: 1,
});

const startDotStyles = css({
	insetInlineStart: DOT_INSET,
});

const endDotStyles = css({
	insetInlineEnd: DOT_INSET,
});

const increasingBarStyles = css({
	animationDuration: '2s',
	animationIterationCount: 'infinite',
	animationName: increasingBarAnimation,
});

const decreasingBarStyles = css({
	animationDelay: '0.5s',
	animationDuration: '2s',
	animationIterationCount: 'infinite',
	animationName: decreasingBarAnimation,
});

/**
 * __Progress bar__
 *
 * A progress bar displays the status of a given process.
 *
 * - [Examples](https://atlassian.design/components/progress-bar/examples)
 * - [Code](https://atlassian.design/components/progress-bar/code)
 * - [Usage](https://atlassian.design/components/progress-bar/usage)
 */
const ProgressBar: ({
	appearance,
	ariaLabel,
	isIndeterminate,
	testId,
	value,
}: DefaultProgressBarProps) => JSX.Element = ({
	appearance = 'default',
	ariaLabel,
	isIndeterminate = false,
	testId = 'progress-bar',
	value = 0,
}: DefaultProgressBarProps) => {
	const valueParsed = isIndeterminate ? MIN_VALUE : Math.max(MIN_VALUE, Math.min(value, MAX_VALUE));

	// eslint-disable-next-line @atlaskit/platform/no-preconditioning -- Existing violation exposed by feature-gate subpath linting.
	if (fg('platform-dst-progress-bar-stop-dot') && !isIndeterminate) {
		// Use the clamped value for the geometry too, and treat NaN as empty.
		const progress = Number.isNaN(valueParsed) ? MIN_VALUE : valueParsed;
		const isComplete = progress >= MAX_VALUE;
		const hasBar = progress > MIN_VALUE;

		return (
			<div
				css={[containerStyles, stopDotContainerStyles]}
				role="progressbar"
				aria-label={ariaLabel}
				aria-valuemin={MIN_VALUE}
				aria-valuenow={valueParsed}
				aria-valuemax={MAX_VALUE}
				data-testid={testId}
			>
				{hasBar && (
					<span
						style={{ '--ds-progress-bar-value': `${progress * 100}%` } as React.CSSProperties}
						css={[
							stopDotBarStyles,
							isComplete && stopDotBarCompleteStyles,
							barAppearance[appearance],
						]}
						data-testid={`${testId}--bar`}
					/>
				)}
				{!isComplete && (
					<span
						css={[
							stopDotTrackStyles,
							stopDotTrackAppearance[appearance],
							hasBar && stopDotTrackAfterBarStyles,
						]}
						data-testid={`${testId}--track`}
					/>
				)}
				{!hasBar && (
					<span
						aria-hidden
						css={[dotStyles, startDotStyles, barAppearance[appearance]]}
						data-testid={`${testId}--start-dot`}
					/>
				)}
				{!isComplete && (
					<span
						aria-hidden
						css={[dotStyles, endDotStyles, barAppearance[appearance]]}
						data-testid={`${testId}--end-dot`}
					/>
				)}
			</div>
		);
	}

	return (
		<div
			css={[containerStyles, containerAppearance[appearance]]}
			role="progressbar"
			aria-label={ariaLabel}
			aria-valuemin={MIN_VALUE}
			aria-valuenow={valueParsed}
			aria-valuemax={MAX_VALUE}
			data-testid={testId}
		>
			{isIndeterminate ? (
				<React.Fragment>
					<span css={[barStyles, barAppearance[appearance], increasingBarStyles]} />
					<span css={[barStyles, barAppearance[appearance], decreasingBarStyles]} />
				</React.Fragment>
			) : (
				<span
					style={{ width: `${Number(value) * 100}%` }}
					css={[barStyles, barAppearance[appearance], determinateBarStyles]}
				/>
			)}
		</div>
	);
};

export default ProgressBar;
