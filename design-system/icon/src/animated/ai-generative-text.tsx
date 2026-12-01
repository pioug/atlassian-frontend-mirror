/**
 * @jsxRuntime classic
 * @jsx jsx
 */
/* eslint-disable @atlaskit/ui-styling-standard/no-nested-selectors -- Animated glyphs are injected HTML strings, so inner elements can only be styled via nested selectors on the wrapper. */
import { type ForwardRefExoticComponent, forwardRef, type RefAttributes } from 'react';

import { cssMap, jsx } from '@compiled/react';

import Icon from '../components/icon-new';
import { useAnimatedIconPlayback } from '../components/use-animated-icon-playback';
import type { AnimatedIconProps, AnimatedIconRef } from '../types';

// Motion: two tracks that follow the schema's timing and span 1200ms: the star, and the writing (pencil and line).
// A phase is named after the schema keyframe (`at`, in ms) at which something starts to move, and lasts until the
// next such moment. A hold has no phase of its own: the style of the phase before it stays applied.
//
// The schema samples the pencil's `translate` and the line's `strokeDasharray` every 40ms (about 20 keyframes each),
// because one `translate` has one easing and the pencil's x and y ease differently. They are smooth curves, so they
// are fitted instead of played as 20 phases each:
// - The line's dash is the pencil's x path (the dash is 12.5 times x, to within 0.06 of 100), and both are one
//   curve: `cubic-bezier(0.535, -0.108, 0.537, 1.019)` over 720ms, at most 0.06 of the 16 units off the samples.
//   Standard easings are 0.7 to 1.0 units off, so the curve stays custom.
// - The pencil's y rise (1.25 up) is the standard ease-in-out over 400ms, at most 0.036 off, and its tilt (-12deg)
//   is the schema's own ease-in-out over 400ms.
// The x move needs its own easing, so the pencil sits in a group (`pencil-x`) that carries x, and the pencil carries
// y and the tilt; the schema also moves it by x and y first and then tilts it about its own origin.
//
// The line ends the schema at `100 100` with an offset of -100 and starts at `0 100`: both are invisible (the dash
// has been moved off the path), so going idle snaps between them. The base styles do not transition the line, or
// the snap would draw it again and un-draw it over 250ms.
//
//   star    '0' scale and opacity to 0 in 560ms, hold  0-880    '880' back to 1 in 320ms  880-1200
//   write   '0' pencil right 8 and up 1.25, tilted -12deg; line drawn to 100  0-800
//           '800' pencil back to rest, line erased from its start (offset to -100)  800-1200
//
// Interruption: interruptible until 800ms (`interruptible: { untilMs: 800 }`). From 800ms the pencil is on its way
// back and the line is being erased, which plays out, even if the pointer leaves.
//
// Exit: none defined by the schema. When the motion is interrupted before 800ms the base styles' transitions glide
// the pencil, its tilt and the star back to rest over 250ms with the schema's ease, and the line is drawn back to
// nothing over 250ms (`lastMotionPhases` says the motion was in '0'; after a normal finish it is in '800' and the
// line just snaps).
const MOTION = {
	star: [
		{ phase: '0', durationMs: 880 },
		{ phase: '880', durationMs: 320 },
	],
	write: [
		{ phase: '0', durationMs: 800 },
		{ phase: '800', durationMs: 400 },
	],
} as const;

const baseStyles = cssMap({
	base: {
		'& [data-anim="pencil-x"]': {
			translate: '0px 0px',
			transitionProperty: 'translate',
			transitionDuration: '250ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
		'& [data-anim="pencil"]': {
			translate: '0px 0px',
			rotate: '0deg',
			transitionProperty: 'translate, rotate',
			transitionDuration: '250ms, 250ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1), cubic-bezier(0.42, 0, 0.58, 1)',
		},
		'& [data-anim="line"]': {
			strokeDasharray: '0 100',
			strokeDashoffset: '0',
			transitionProperty: 'none',
		},
		'& [data-anim="star"]': {
			scale: '1',
			opacity: '1',
			transitionProperty: 'scale, opacity',
			transitionDuration: '250ms, 250ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1), cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	lineInterrupted: {
		'& [data-anim="line"]': {
			transitionProperty: 'stroke-dasharray',
			transitionDuration: '250ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
});

const starStyles = cssMap({
	'0': {
		'& [data-anim="star"]': {
			scale: '0',
			opacity: '0',
			transitionProperty: 'scale, opacity',
			transitionDuration: '560ms, 560ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1), cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'880': {
		'& [data-anim="star"]': {
			scale: '1',
			opacity: '1',
			transitionProperty: 'scale, opacity',
			transitionDuration: '320ms, 320ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1), cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
});

const writeStyles = cssMap({
	'0': {
		'& [data-anim="pencil-x"]': {
			translate: '8px 0px',
			transitionProperty: 'translate',
			transitionDuration: '720ms',
			transitionTimingFunction: 'cubic-bezier(0.535, -0.108, 0.537, 1.019)',
		},
		'& [data-anim="pencil"]': {
			translate: '0px -1.25px',
			rotate: '-12deg',
			transitionProperty: 'translate, rotate',
			transitionDuration: '400ms, 400ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1), cubic-bezier(0.42, 0, 0.58, 1)',
		},
		'& [data-anim="line"]': {
			strokeDasharray: '100 100',
			strokeDashoffset: '0',
			transitionProperty: 'stroke-dasharray, stroke-dashoffset',
			transitionDuration: '720ms, 0ms',
			transitionTimingFunction: 'cubic-bezier(0.535, -0.108, 0.537, 1.019), linear',
		},
	},
	'800': {
		'& [data-anim="pencil-x"]': {
			translate: '0px 0px',
			transitionProperty: 'translate',
			transitionDuration: '400ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
		'& [data-anim="pencil"]': {
			translate: '0px 0px',
			rotate: '0deg',
			transitionProperty: 'translate, rotate',
			transitionDuration: '400ms, 400ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1), cubic-bezier(0.42, 0, 0.58, 1)',
		},
		'& [data-anim="line"]': {
			strokeDasharray: '100 100',
			strokeDashoffset: '-100',
			transitionProperty: 'stroke-dasharray, stroke-dashoffset',
			transitionDuration: '0ms, 400ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
});

const glyph = `
<path d="M1 14.5h8" stroke="currentColor" stroke-width="1.5" stroke-linecap="butt" pathLength="100" data-anim="line"/>
<path d="M12.617 9.011a.75.75 0 0 1 .588.483l.615 1.687 1.687.615a.75.75 0 0 1 0 1.41l-1.687.615-.615 1.686a.75.75 0 0 1-1.409 0l-.616-1.686-1.686-.616a.75.75 0 0 1 0-1.409l1.686-.615.616-1.687.048-.106A.75.75 0 0 1 12.5 9z" fill="currentColor" data-anim="star" style="transform-origin: 12.5px 12.5px;"/>
<g data-anim="pencil-x">
<path d="M9.337.604a2 2 0 0 1 2.828 0l1.233 1.232a2 2 0 0 1 0 2.828l-8.1 8.099a2 2 0 0 1-1.022.547l-3.378.676a.75.75 0 0 1-.883-.883l.676-3.38a2 2 0 0 1 .546-1.02zm-7.04 9.159a.5.5 0 0 0-.136.256l-.456 2.275 2.278-.455a.5.5 0 0 0 .254-.137l6.078-6.078-1.94-1.94zm8.808-8.099a.5.5 0 0 0-.707 0l-.961.961 1.94 1.94.96-.961a.5.5 0 0 0 0-.707z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd" data-anim="pencil" style="transform-origin: 0.5px 13.75px;"/>
</g>
`;

/**
 * Animated AI write icon: the pencil writes a line, which it then rubs out, while the star fades away and back.
 */
const AiGenerativeTextAnimatedIcon: ForwardRefExoticComponent<
	AnimatedIconProps & RefAttributes<AnimatedIconRef>
> = forwardRef<AnimatedIconRef, AnimatedIconProps>(
	function AiGenerativeTextAnimatedIcon(props, ref) {
		const [phases, lastMotionPhases] = useAnimatedIconPlayback(ref, MOTION, {
			interruptible: { untilMs: 800 },
		});

		return (
			<span
				css={[
					baseStyles.base,
					phases.star !== undefined && starStyles[phases.star],
					phases.write !== undefined && writeStyles[phases.write],
					phases.write === undefined &&
						lastMotionPhases.write === '0' &&
						baseStyles.lineInterrupted,
				]}
			>
				<Icon
					name="AiGenerativeTextIcon"
					dangerouslySetGlyph={glyph}
					isAnimatedIcon
					// eslint-disable-next-line @repo/internal/react/no-unsafe-spread-props
					{...props}
					size="medium"
				/>
			</span>
		);
	},
);

AiGenerativeTextAnimatedIcon.displayName = 'AiGenerativeTextIcon';

export default AiGenerativeTextAnimatedIcon;
