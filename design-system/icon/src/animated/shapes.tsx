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

// Motion: each shape has its own track; all start together from a single ref, share one clock and span 2300ms.
// A phase is named after the schema keyframe (`at`, in ms) at which one of the shape's properties starts to move,
// or a value arrives at once, and lasts until the next such moment. Its style (in the shape's map below) is where
// each property is at the end of the phase, reached by that property's own transition: the schema's duration and
// ease when it moves, 0ms when it holds. A hold has no phase of its own: the style of the phase before it stays
// applied. `translate`, `scale` and `opacity` are separate properties, not one `transform`, because they ease
// independently. The last phase of every shape is a step at rest, which is what lets the exit skip a shape that
// has already arrived.
//
// Step-end keyframes (a shape jumping to its next corner while it is scaled to 0 or faded out) are 0ms
// transitions, applied at the start of the phase that follows the hold, together with that phase's other changes.
//
// Every shape ends where it began, so the base styles are the resting state and the icon returns to them when
// the motion ends.
//
// Exit: if the motion is interrupted (the pointer leaves, for example) every shape that is part way through
// scales out where it is (125ms), then jumps home while it is at scale 0 and scales back in there (125ms). The
// schema doesn't define an exit, so it is made of the same scale and ease the shapes already use. While the
// shape scales out, the style of the phase it was interrupted in stays applied (`lastMotionPhases`), so a shape that is
// on its way somewhere keeps going instead of jumping. A shape that has reached its last step is already home
// and just goes quiet.
//
// Interruption: interruptible at any point (the default), by playing the exit above.
//
//   triangle  translate (4, 4.5)  moves right, down, hides, reappears on the left, moves up   fades out 1120-1310, in 1530-1710
//   square    translate (12, 4)   moves down, shrinks away, reappears on the left, moves up and back
//   circle    translate (4, 12)   moves up, right, down, shrinks away, reappears at its start
//   arrow     translate (12, 12)  shrinks away, reappears on the left, moves up, right and back
const MOTION = {
	triangle: [
		{ phase: '0', durationMs: 170 },
		{ phase: '170', durationMs: 460 },
		{ phase: '630', durationMs: 490 },
		{ phase: '1120', durationMs: 410 },
		{ phase: '1530', durationMs: 420 },
		{ phase: '1950', durationMs: 280 },
		{ phase: '2230', durationMs: 70 },
	],
	square: [
		{ phase: '0', durationMs: 70 },
		{ phase: '70', durationMs: 490 },
		{ phase: '560', durationMs: 410 },
		{ phase: '970', durationMs: 420 },
		{ phase: '1390', durationMs: 460 },
		{ phase: '1850', durationMs: 280 },
		{ phase: '2130', durationMs: 170 },
	],
	circle: [
		{ phase: '0', durationMs: 270 },
		{ phase: '270', durationMs: 460 },
		{ phase: '730', durationMs: 460 },
		{ phase: '1190', durationMs: 490 },
		{ phase: '1680', durationMs: 410 },
		{ phase: '2090', durationMs: 180 },
		{ phase: '2270', durationMs: 30 },
	],
	arrow: [
		{ phase: '0', durationMs: 410 },
		{ phase: '410', durationMs: 420 },
		{ phase: '830', durationMs: 460 },
		{ phase: '1290', durationMs: 460 },
		{ phase: '1750', durationMs: 280 },
		{ phase: '2030', durationMs: 270 },
	],
} as const;

const EXIT = {
	triangle: [
		{ phase: 'exit-0', durationMs: 125 },
		{ phase: 'exit-125', durationMs: 125 },
	],
	square: [
		{ phase: 'exit-0', durationMs: 125 },
		{ phase: 'exit-125', durationMs: 125 },
	],
	circle: [
		{ phase: 'exit-0', durationMs: 125 },
		{ phase: 'exit-125', durationMs: 125 },
	],
	arrow: [
		{ phase: 'exit-0', durationMs: 125 },
		{ phase: 'exit-125', durationMs: 125 },
	],
} as const;

const baseStyles = cssMap({
	base: {
		'& [data-anim="triangle"]': {
			translate: '0px 0px',
			opacity: '1',
			transitionProperty: 'none',
		},
		'& [data-anim="square"]': {
			translate: '0px 0px',
			scale: '1',
			transitionProperty: 'none',
		},
		'& [data-anim="circle"]': {
			translate: '0px 0px',
			scale: '1',
			transitionProperty: 'none',
		},
		'& [data-anim="arrow"]': {
			translate: '0px 0px',
			scale: '1',
			transitionProperty: 'none',
		},
	},
});

const triangleStyles = cssMap({
	'0': {
		'& [data-anim="triangle"]': {
			translate: '0px 0px',
			opacity: '1',
			transitionProperty: 'translate, opacity',
			transitionDuration: '0ms, 0ms',
			transitionTimingFunction: 'linear, linear',
		},
	},
	'170': {
		'& [data-anim="triangle"]': {
			translate: '8px 0px',
			opacity: '1',
			transitionProperty: 'translate, opacity',
			transitionDuration: '280ms, 0ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
	'630': {
		'& [data-anim="triangle"]': {
			translate: '8px 8px',
			opacity: '1',
			transitionProperty: 'translate, opacity',
			transitionDuration: '280ms, 0ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
	'1120': {
		'& [data-anim="triangle"]': {
			translate: '8px 8px',
			opacity: '0',
			transitionProperty: 'translate, opacity',
			transitionDuration: '0ms, 190ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'1530': {
		'& [data-anim="triangle"]': {
			translate: '0px 8px',
			opacity: '1',
			transitionProperty: 'translate, opacity',
			transitionDuration: '0ms, 180ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'1950': {
		'& [data-anim="triangle"]': {
			translate: '0px 0px',
			opacity: '1',
			transitionProperty: 'translate, opacity',
			transitionDuration: '280ms, 0ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
	'2230': {
		'& [data-anim="triangle"]': {
			translate: '0px 0px',
			opacity: '1',
			transitionProperty: 'translate, opacity',
			transitionDuration: '0ms, 0ms',
			transitionTimingFunction: 'linear, linear',
		},
	},
	'exit-0': {
		'& [data-anim="triangle"]': {
			scale: '0',
			transitionProperty: 'translate, scale, opacity',
			transitionDuration: '0ms, 125ms, 0ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
	'exit-125': {
		'& [data-anim="triangle"]': {
			scale: '1',
			transitionProperty: 'translate, scale, opacity',
			transitionDuration: '0ms, 125ms, 0ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
});

const squareStyles = cssMap({
	'0': {
		'& [data-anim="square"]': {
			translate: '0px 0px',
			scale: '1',
			transitionProperty: 'translate, scale',
			transitionDuration: '0ms, 0ms',
			transitionTimingFunction: 'linear, linear',
		},
	},
	'70': {
		'& [data-anim="square"]': {
			translate: '0px 8px',
			scale: '1',
			transitionProperty: 'translate, scale',
			transitionDuration: '280ms, 0ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
	'560': {
		'& [data-anim="square"]': {
			translate: '0px 8px',
			scale: '0',
			transitionProperty: 'translate, scale',
			transitionDuration: '0ms, 190ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'970': {
		'& [data-anim="square"]': {
			translate: '-8px 8px',
			scale: '1',
			transitionProperty: 'translate, scale',
			transitionDuration: '0ms, 180ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'1390': {
		'& [data-anim="square"]': {
			translate: '-8px 0px',
			scale: '1',
			transitionProperty: 'translate, scale',
			transitionDuration: '280ms, 0ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
	'1850': {
		'& [data-anim="square"]': {
			translate: '0px 0px',
			scale: '1',
			transitionProperty: 'translate, scale',
			transitionDuration: '280ms, 0ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
	'2130': {
		'& [data-anim="square"]': {
			translate: '0px 0px',
			scale: '1',
			transitionProperty: 'translate, scale',
			transitionDuration: '0ms, 0ms',
			transitionTimingFunction: 'linear, linear',
		},
	},
	'exit-0': {
		'& [data-anim="square"]': {
			scale: '0',
			transitionProperty: 'translate, scale, opacity',
			transitionDuration: '0ms, 125ms, 0ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
	'exit-125': {
		'& [data-anim="square"]': {
			scale: '1',
			transitionProperty: 'translate, scale, opacity',
			transitionDuration: '0ms, 125ms, 0ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
});

const circleStyles = cssMap({
	'0': {
		'& [data-anim="circle"]': {
			translate: '0px 0px',
			scale: '1',
			transitionProperty: 'translate, scale',
			transitionDuration: '0ms, 0ms',
			transitionTimingFunction: 'linear, linear',
		},
	},
	'270': {
		'& [data-anim="circle"]': {
			translate: '0px -8px',
			scale: '1',
			transitionProperty: 'translate, scale',
			transitionDuration: '280ms, 0ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
	'730': {
		'& [data-anim="circle"]': {
			translate: '8px -8px',
			scale: '1',
			transitionProperty: 'translate, scale',
			transitionDuration: '280ms, 0ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
	'1190': {
		'& [data-anim="circle"]': {
			translate: '8px 0px',
			scale: '1',
			transitionProperty: 'translate, scale',
			transitionDuration: '280ms, 0ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
	'1680': {
		'& [data-anim="circle"]': {
			translate: '8px 0px',
			scale: '0',
			transitionProperty: 'translate, scale',
			transitionDuration: '0ms, 190ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'2090': {
		'& [data-anim="circle"]': {
			translate: '0px 0px',
			scale: '1',
			transitionProperty: 'translate, scale',
			transitionDuration: '0ms, 180ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'2270': {
		'& [data-anim="circle"]': {
			translate: '0px 0px',
			scale: '1',
			transitionProperty: 'translate, scale',
			transitionDuration: '0ms, 0ms',
			transitionTimingFunction: 'linear, linear',
		},
	},
	'exit-0': {
		'& [data-anim="circle"]': {
			scale: '0',
			transitionProperty: 'translate, scale, opacity',
			transitionDuration: '0ms, 125ms, 0ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
	'exit-125': {
		'& [data-anim="circle"]': {
			scale: '1',
			transitionProperty: 'translate, scale, opacity',
			transitionDuration: '0ms, 125ms, 0ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
});

const arrowStyles = cssMap({
	'0': {
		'& [data-anim="arrow"]': {
			translate: '0px 0px',
			scale: '0',
			transitionProperty: 'translate, scale',
			transitionDuration: '0ms, 190ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'410': {
		'& [data-anim="arrow"]': {
			translate: '-8px 0px',
			scale: '1',
			transitionProperty: 'translate, scale',
			transitionDuration: '0ms, 180ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'830': {
		'& [data-anim="arrow"]': {
			translate: '-8px -8px',
			scale: '1',
			transitionProperty: 'translate, scale',
			transitionDuration: '280ms, 0ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
	'1290': {
		'& [data-anim="arrow"]': {
			translate: '0px -8px',
			scale: '1',
			transitionProperty: 'translate, scale',
			transitionDuration: '280ms, 0ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
	'1750': {
		'& [data-anim="arrow"]': {
			translate: '0px 0px',
			scale: '1',
			transitionProperty: 'translate, scale',
			transitionDuration: '280ms, 0ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
	'2030': {
		'& [data-anim="arrow"]': {
			translate: '0px 0px',
			scale: '1',
			transitionProperty: 'translate, scale',
			transitionDuration: '0ms, 0ms',
			transitionTimingFunction: 'linear, linear',
		},
	},
	'exit-0': {
		'& [data-anim="arrow"]': {
			scale: '0',
			transitionProperty: 'translate, scale, opacity',
			transitionDuration: '0ms, 125ms, 0ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
	'exit-125': {
		'& [data-anim="arrow"]': {
			scale: '1',
			transitionProperty: 'translate, scale, opacity',
			transitionDuration: '0ms, 125ms, 0ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
});

const glyph = `
<path data-anim="triangle" d="M3.13 1.26a1 1 0 0 1 1.74 0l2.57 4.5a1 1 0 0 1-.87 1.5H1.43a1 1 0 0 1-.87-1.5zM4 2.76 2.29 5.75h3.42z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd" style="transform-origin: 4px 4.5px;"/>
<path data-anim="square" d="M15 2.38C15 1.62 14.38 1 13.63 1h-3.25C9.62 1 9 1.62 9 2.38v3.25C9 6.39 9.62 7 10.38 7h3.25C14.39 7 15 6.38 15 5.63zM13.5 2.51v3h-3v-3z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd" style="transform-origin: 12px 4px;"/>
<path data-anim="circle" d="M.75 12a3.25 3.25 0 1 1 6.5 0 3.25 3.25 0 0 1-6.5 0M4 10.25a1.75 1.75 0 1 0 0 3.5 1.75 1.75 0 0 0 0-3.5" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd" style="transform-origin: 4px 12px;"/>
<path data-anim="arrow" d="M10 9h4.25a.75.75 0 0 1 .75.75V14h-1.5v-2.44l-3.72 3.72-1.06-1.06 3.72-3.72H10z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd" style="transform-origin: 12px 12px;"/>
`;

/**
 * Animated shapes icon: the triangle, square, circle and arrow each travel round the four corners.
 */
const ShapesAnimatedIcon: ForwardRefExoticComponent<
	AnimatedIconProps & RefAttributes<AnimatedIconRef>
> = forwardRef<AnimatedIconRef, AnimatedIconProps>(function ShapesAnimatedIcon(props, ref) {
	const [phases, lastMotionPhases] = useAnimatedIconPlayback(ref, MOTION, { exit: EXIT });

	return (
		<span
			css={[
				baseStyles.base,
				phases.triangle === 'exit-0' &&
					lastMotionPhases.triangle !== undefined &&
					triangleStyles[lastMotionPhases.triangle],
				phases.triangle !== undefined && triangleStyles[phases.triangle],
				phases.square === 'exit-0' &&
					lastMotionPhases.square !== undefined &&
					squareStyles[lastMotionPhases.square],
				phases.square !== undefined && squareStyles[phases.square],
				phases.circle === 'exit-0' &&
					lastMotionPhases.circle !== undefined &&
					circleStyles[lastMotionPhases.circle],
				phases.circle !== undefined && circleStyles[phases.circle],
				phases.arrow === 'exit-0' &&
					lastMotionPhases.arrow !== undefined &&
					arrowStyles[lastMotionPhases.arrow],
				phases.arrow !== undefined && arrowStyles[phases.arrow],
			]}
		>
			<Icon
				name="ShapesIcon"
				dangerouslySetGlyph={glyph}
				isAnimatedIcon
				// eslint-disable-next-line @repo/internal/react/no-unsafe-spread-props
				{...props}
				size="medium"
			/>
		</span>
	);
});

ShapesAnimatedIcon.displayName = 'ShapesIcon';

export default ShapesAnimatedIcon;
