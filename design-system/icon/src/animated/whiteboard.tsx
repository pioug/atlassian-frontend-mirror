/**
 * @jsxRuntime classic
 * @jsx jsx
 */
/* eslint-disable @atlaskit/ui-styling-standard/no-nested-selectors -- Animated glyphs are injected HTML strings, so inner elements can only be styled via nested selectors on the wrapper. */
import { type ForwardRefExoticComponent, forwardRef, type RefAttributes, useMemo } from 'react';

import { cssMap, jsx } from '@compiled/react';

import Icon from '../components/icon-new';
import { useAnimatedIconPlayback } from '../components/use-animated-icon-playback';
import { useSvgMaskId } from '../components/use-svg-mask-id';
import type { AnimatedIconProps, AnimatedIconRef } from '../types';

// Motion: each part has its own track, named after the parts of the motion schema (version 2). All start together
// from a single ref, share one clock and span 1920ms. A phase is named after the schema keyframe (`at`, in ms) at
// which any of the part's properties starts a new segment, and lasts until the next one. Its style (in the part's map
// below) is where each property is at the end of the phase, reached by that property's own transition: the
// schema's duration and ease when it moves, 0ms when it holds.
//
// The circle and the triangle are stroked outlines. As they scale, their `stroke-width` changes the other way
// (1.5 / scale: 1.111 at 1.35, 2 at 0.75) with its own ease from the schema, so the line keeps its weight on screen.
// The squiggle only moves; it is not scaled.
//
// The schema's step-end on the written line's dash offset (880/881) is a 0ms change at 880, in the same phase as
// the line's other changes. A timed phase shorter than a frame may never render, so there is none.
//
// Exit: none defined by the schema. When the motion is interrupted every part transitions back to rest over 250ms
// with the schema's ease (the base styles' transitions). The written line retracts the way it was erased: if it was
// interrupted in '500', `lastMotionPhases` says so and the dash offset transitions back too. It is otherwise left
// out of the base transition so that its snap is instant.
//
// Interruption: interruptible until 1000ms (`interruptible: { untilMs: 1000 }`). From then the parts are only
// settling back to rest, and cancelling there would leave the line half drawn for the next hover to start from.
//
//   circle    '0' to (1, 0.2) at 1.35, stroke 1.111, in 380ms, then holds  0-500
//             '500' to (-0.6, 0) at 0.75, stroke 2, in 380ms, holds  500-1000
//             '1000' back to rest in 380ms, holds  1000-1920
//   triangle  '0' to (1.5, 1.2) at 0.75, stroke 2  0-500    '500' to (-1.2, -1.2) at 1.35, stroke 1.111  500-1000
//             '1000' back to rest  1000-1920
//   squiggle  '0' to (1.2, -0.8) in 380ms, holds  0-1000    '1000' back to rest in 380ms, holds  1000-1920
//   write     '0' hold 0-500    '500' undraw 500-880    '880' hidden, offset snaps  880-1000
//             '1000' redraw in 494ms, holds  1000-1920
// A hold has no phase of its own: the style of the phase before it stays applied.
const MOTION = {
	circle: [
		{ phase: '0', durationMs: 500 },
		{ phase: '500', durationMs: 500 },
		{ phase: '1000', durationMs: 920 },
	],
	triangle: [
		{ phase: '0', durationMs: 500 },
		{ phase: '500', durationMs: 500 },
		{ phase: '1000', durationMs: 920 },
	],
	squiggle: [
		{ phase: '0', durationMs: 1000 },
		{ phase: '1000', durationMs: 920 },
	],
	write: [
		{ phase: '0', durationMs: 500 },
		{ phase: '500', durationMs: 380 },
		{ phase: '880', durationMs: 120 },
		{ phase: '1000', durationMs: 920 },
	],
} as const;

const baseStyles = cssMap({
	base: {
		'& [data-anim="circle"]': {
			translate: '0px 0px',
			scale: '1',
			strokeWidth: '1.5',
			transitionProperty: 'translate, scale, stroke-width',
			transitionDuration: '250ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
		'& [data-anim="triangle"]': {
			translate: '0px 0px',
			scale: '1',
			strokeWidth: '1.5',
			transitionProperty: 'translate, scale, stroke-width',
			transitionDuration: '250ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
		'& [data-anim="squiggle"]': {
			translate: '0px 0px',
			transitionProperty: 'translate',
			transitionDuration: '250ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
		'& [data-anim="write"]': {
			strokeDasharray: '100 200',
			strokeDashoffset: '0',
			transitionProperty: 'stroke-dasharray',
			transitionDuration: '250ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	writeInterrupted: {
		'& [data-anim="write"]': {
			transitionProperty: 'stroke-dasharray, stroke-dashoffset',
			transitionDuration: '380ms',
		},
	},
});

const circleStyles = cssMap({
	'0': {
		'& [data-anim="circle"]': {
			translate: '1px 0.2px',
			scale: '1.35',
			strokeWidth: '1.111',
			transitionProperty: 'translate, scale, stroke-width',
			transitionDuration: '380ms, 380ms, 380ms',
			transitionTimingFunction:
				'cubic-bezier(0.42, 0, 0.58, 1), cubic-bezier(0.42, 0, 0.58, 1), cubic-bezier(0.37, 0.011, 0.522, 1.002)',
		},
	},
	'500': {
		'& [data-anim="circle"]': {
			translate: '-0.6px 0px',
			scale: '0.75',
			strokeWidth: '2',
			transitionProperty: 'translate, scale, stroke-width',
			transitionDuration: '380ms, 380ms, 380ms',
			transitionTimingFunction:
				'cubic-bezier(0.42, 0, 0.58, 1), cubic-bezier(0.42, 0, 0.58, 1), cubic-bezier(0.536, -0.014, 0.678, 0.993)',
		},
	},
	'1000': {
		'& [data-anim="circle"]': {
			translate: '0px 0px',
			scale: '1',
			strokeWidth: '1.5',
			transitionProperty: 'translate, scale, stroke-width',
			transitionDuration: '380ms, 380ms, 380ms',
			transitionTimingFunction:
				'cubic-bezier(0.42, 0, 0.58, 1), cubic-bezier(0.42, 0, 0.58, 1), cubic-bezier(0.376, 0.014, 0.521, 1)',
		},
	},
});

const triangleStyles = cssMap({
	'0': {
		'& [data-anim="triangle"]': {
			translate: '1.5px 1.2px',
			scale: '0.75',
			strokeWidth: '2',
			transitionProperty: 'translate, scale, stroke-width',
			transitionDuration: '380ms, 380ms, 380ms',
			transitionTimingFunction:
				'cubic-bezier(0.42, 0, 0.58, 1), cubic-bezier(0.42, 0, 0.58, 1), cubic-bezier(0.479, 0.002, 0.637, 1.003)',
		},
	},
	'500': {
		'& [data-anim="triangle"]': {
			translate: '-1.2px -1.2px',
			scale: '1.35',
			strokeWidth: '1.111',
			transitionProperty: 'translate, scale, stroke-width',
			transitionDuration: '380ms, 380ms, 380ms',
			transitionTimingFunction:
				'cubic-bezier(0.42, 0, 0.58, 1), cubic-bezier(0.42, 0, 0.58, 1), cubic-bezier(0.332, 0.02, 0.457, 1.006)',
		},
	},
	'1000': {
		'& [data-anim="triangle"]': {
			translate: '0px 0px',
			scale: '1',
			strokeWidth: '1.5',
			transitionProperty: 'translate, scale, stroke-width',
			transitionDuration: '380ms, 380ms, 380ms',
			transitionTimingFunction:
				'cubic-bezier(0.42, 0, 0.58, 1), cubic-bezier(0.42, 0, 0.58, 1), cubic-bezier(0.479, -0.001, 0.629, 0.988)',
		},
	},
});

const squiggleStyles = cssMap({
	'0': {
		'& [data-anim="squiggle"]': {
			translate: '1.2px -0.8px',
			transitionProperty: 'translate',
			transitionDuration: '380ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'1000': {
		'& [data-anim="squiggle"]': {
			translate: '0px 0px',
			transitionProperty: 'translate',
			transitionDuration: '380ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
});

const writeStyles = cssMap({
	'0': {
		'& [data-anim="write"]': {
			strokeDasharray: '100 200',
			strokeDashoffset: '0',
			transitionProperty: 'stroke-dasharray, stroke-dashoffset',
			transitionDuration: '0ms, 0ms',
			transitionTimingFunction: 'linear, linear',
		},
	},
	'500': {
		'& [data-anim="write"]': {
			strokeDasharray: '0 300',
			strokeDashoffset: '-100',
			transitionProperty: 'stroke-dasharray, stroke-dashoffset',
			transitionDuration: '380ms, 380ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1), cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'880': {
		'& [data-anim="write"]': {
			strokeDasharray: '0 300',
			strokeDashoffset: '0',
			transitionProperty: 'stroke-dasharray, stroke-dashoffset',
			transitionDuration: '0ms, 0ms',
			transitionTimingFunction: 'linear, linear',
		},
	},
	'1000': {
		'& [data-anim="write"]': {
			strokeDasharray: '100 200',
			strokeDashoffset: '0',
			transitionProperty: 'stroke-dasharray, stroke-dashoffset',
			transitionDuration: '494ms, 0ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
});

const getGlyph = (maskId: string) => `
<defs>
<mask id="${maskId}" maskUnits="userSpaceOnUse" x="-4" y="-4" width="24" height="24">
<path d="M6.88 3.54L7 3.28L7.22 2.8L7.56 2.37L8 1.98L8.49 1.66L9.03 1.43L9.58 1.28L10.13 1.25L10.62 1.34L11.03 1.56L11.33 1.89L11.48 2.26L11.47 2.67L11.29 3.13L10.97 3.59L10.54 4.06L9.9 4.62L9.4 5.05L9.25 5.4L9.6 5.55L10.2 5.5L10.85 5.42L11.75 5.4L12.6 5.55L13.3 5.85L13.88 6.21L14.2 6.8L14.22 7.35L14.15 7.94L13.93 8.49L13.61 9L13.45 9.26" fill="none" stroke="white" stroke-width="2.6" stroke-linecap="butt" stroke-linejoin="round" pathLength="100" data-anim="write"/>
</mask>
</defs>
<path d="M.75 7.75a3 3 0 1 0 6 0 3 3 0 0 0-6 0Z" fill="none" stroke="currentColor" stroke-linejoin="round" data-anim="circle" style="transform-origin: 3.75px 7.75px;"/>
<g data-anim="squiggle" style="transform-origin: 10.4px 5px;">
<g mask="url(#${maskId})">
<path d="M9.162 2.177c-.714.282-1.28.817-1.449 1.338l-1.426-.463C6.637 1.97 7.633 1.168 8.61.782c.943-.372 2.248-.49 3.09.375.346.356.536.777.548 1.236.011.437-.14.827-.323 1.144-.228.394-.557.761-.876 1.074 1.466-.136 2.717.239 3.421 1.134.827 1.05.644 2.464-.256 3.697l-1.212-.884c.66-.905.556-1.547.29-1.885-.305-.387-1.095-.757-2.524-.512-.521.09-.935.138-1.236.13a1.4 1.4 0 0 1-.537-.11.9.9 0 0 1-.345-.278.85.85 0 0 1-.164-.495 1.02 1.02 0 0 1 .197-.586c.077-.112.171-.215.256-.3.14-.143.323-.306.499-.464l.101-.09c.453-.407.87-.806 1.087-1.181.102-.178.124-.292.123-.354-.002-.04-.01-.113-.124-.23-.2-.204-.716-.321-1.464-.026z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"/>
</g>
</g>
<path d="M10.25 9.25l3 5h-6z" fill="none" stroke="currentColor" stroke-linejoin="round" data-anim="triangle" style="transform-origin: 10.25px 11.75px;"/>
`;

/**
 * Animated whiteboard icon: the circle, triangle and squiggle drift apart and back while the squiggle is rewritten.
 */
const WhiteboardAnimatedIcon: ForwardRefExoticComponent<
	AnimatedIconProps & RefAttributes<AnimatedIconRef>
> = forwardRef<AnimatedIconRef, AnimatedIconProps>(function WhiteboardAnimatedIcon(props, ref) {
	const [phases, lastMotionPhases] = useAnimatedIconPlayback(ref, MOTION, {
		interruptible: { untilMs: 1000 },
	});
	const maskId = useSvgMaskId('whiteboard-write');
	const glyph = useMemo(() => getGlyph(maskId), [maskId]);

	return (
		<span
			css={[
				baseStyles.base,
				phases.circle !== undefined && circleStyles[phases.circle],
				phases.triangle !== undefined && triangleStyles[phases.triangle],
				phases.squiggle !== undefined && squiggleStyles[phases.squiggle],
				phases.write !== undefined && writeStyles[phases.write],
				phases.write === undefined &&
					lastMotionPhases.write === '500' &&
					baseStyles.writeInterrupted,
			]}
		>
			<Icon
				name="WhiteboardIcon"
				dangerouslySetGlyph={glyph}
				isAnimatedIcon
				// eslint-disable-next-line @repo/internal/react/no-unsafe-spread-props
				{...props}
				size="medium"
			/>
		</span>
	);
});

WhiteboardAnimatedIcon.displayName = 'WhiteboardIcon';

export default WhiteboardAnimatedIcon;
