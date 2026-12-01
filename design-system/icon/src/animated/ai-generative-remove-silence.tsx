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

// Motion: one track that follows the schema's timing and spans 1560ms. A phase starts where the set of styles that
// apply changes, which is at 0, 825, 870 and 1220 (a phase is named after the schema keyframe, in ms, it starts at).
//
// The schema starts most parts only after a hold (the fill draws from 130ms, the sparkle shrinks from 365ms, the
// second ring comes in from 785ms) and staggers the dots. These are `transitionDelay`s inside the first phase, not
// phases of their own, so 11 tracks and 25 phases became 1 track and 4 phases. A property that rests somewhere other
// than where a delayed transition starts is given the start value as its rest value (the second ring is hidden at
// rest, so its rest rotation and dash are where it starts).
//
// Dots: each fade is five linear keyframes in the schema (1, .75, .45, .25, 0 and back), 10 per dot. They are within
// 0.05 of a straight line, so each fade is a 130ms `linear` transition. The four dots start 70ms apart (a delay), fade
// out in the first phase and, at 1220, are released back to the base styles, which fade them in with the same delays.
//
// Snapping: the schema's step-end keyframes (870/871, 1559/1560) are done in CSS. The base styles don't
// transition the property, so it jumps the moment the phase changes. A timed phase shorter than a frame may
// never render, so none is used for this.
//
// Two layers draw the ring. The first (ring, long-line, fill, masked by window) turns for 0-870ms. The second
// (ring-in, masked by window-in) takes over from 785ms, and is hidden at rest with `visibility`, which flips at 785ms
// through a delayed transition.
//
// Exit: none defined.
//
// Interruption: not interruptible (`interruptible: false`), so the motion always plays through once started.
//
//   '0'    dots fade out (130ms, 70ms apart), long-line tilts 0-365, fill draws 130-365, ring and window turn 0-870,
//          star shrinks 365-825, ring-in and window-in come in 785-1220
//   '825'  star grows 825-1220
//   '870'  long-line, fill and ring snap back, window snaps to hidden
//   '1220' dots fade in (130ms, 70ms apart)
const MOTION = [
	{ phase: '0', durationMs: 825 },
	{ phase: '825', durationMs: 45 },
	{ phase: '870', durationMs: 350 },
	{ phase: '1220', durationMs: 340 },
] as const;

// Selectors are written out in full, and identically in the base and the phase styles, so a phase style
// replaces the base declaration for the same property instead of depending on stylesheet order.
const animatedStyles = cssMap({
	base: {
		'& [data-anim="dot-1"]': {
			opacity: 1,
			transitionProperty: 'opacity',
			transitionDuration: '130ms',
			transitionTimingFunction: 'linear',
			transitionDelay: '0ms',
		},
		'& [data-anim="dot-2"]': {
			opacity: 1,
			transitionProperty: 'opacity',
			transitionDuration: '130ms',
			transitionTimingFunction: 'linear',
			transitionDelay: '70ms',
		},
		'& [data-anim="dot-3"]': {
			opacity: 1,
			transitionProperty: 'opacity',
			transitionDuration: '130ms',
			transitionTimingFunction: 'linear',
			transitionDelay: '140ms',
		},
		'& [data-anim="dot-4"]': {
			opacity: 1,
			transitionProperty: 'opacity',
			transitionDuration: '130ms',
			transitionTimingFunction: 'linear',
			transitionDelay: '210ms',
		},
		'& [data-anim="long-line"]': {
			transform: 'rotate(0deg)',
			transitionProperty: 'none',
		},
		'& [data-anim="fill"]': {
			strokeDasharray: '0 360',
			transitionProperty: 'none',
		},
		'& [data-anim="ring"]': {
			transform: 'rotate(0deg)',
			transitionProperty: 'none',
		},
		'& [data-anim="window"]': {
			strokeDasharray: '360 0',
			strokeDashoffset: '-104',
			transitionProperty: 'none',
		},
		'& [data-anim="ring-in"]': {
			visibility: 'hidden',
			transform: 'rotate(166deg)',
			transitionProperty: 'none',
		},
		'& [data-anim="window-in"]': {
			strokeDasharray: '97 263',
			transitionProperty: 'none',
		},
		'& [data-anim="star"]': {
			transform: 'scale(1)',
			transitionProperty: 'transform',
			transitionDuration: '395ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	// The dots fade out from the first phase and stay hidden until the base styles fade them back in at 1220.
	dotsOut: {
		'& [data-anim="dot-1"]': { opacity: 0 },
		'& [data-anim="dot-2"]': { opacity: 0 },
		'& [data-anim="dot-3"]': { opacity: 0 },
		'& [data-anim="dot-4"]': { opacity: 0 },
	},
	longLine: {
		'& [data-anim="long-line"]': {
			transform: 'rotate(14deg)',
			transitionProperty: 'transform',
			transitionDuration: '365ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	fill: {
		'& [data-anim="fill"]': {
			strokeDasharray: '65 295',
			transitionProperty: 'stroke-dasharray',
			transitionDuration: '235ms',
			transitionTimingFunction: 'linear',
			transitionDelay: '130ms',
		},
	},
	ring: {
		'& [data-anim="ring"]': {
			transform: 'rotate(270deg)',
			transitionProperty: 'transform',
			transitionDuration: '870ms',
			transitionTimingFunction: 'cubic-bezier(0.75, 0, 1, 1)',
		},
	},
	window: {
		'& [data-anim="window"]': {
			strokeDasharray: '83 277',
			strokeDashoffset: '-381',
			transitionProperty: 'stroke-dasharray, stroke-dashoffset',
			transitionDuration: '870ms, 870ms',
			transitionTimingFunction: 'cubic-bezier(0.75, 0, 1, 1), cubic-bezier(0.75, 0, 1, 1)',
		},
	},
	windowHidden: {
		'& [data-anim="window"]': {
			strokeDasharray: '0 360',
			strokeDashoffset: '-104',
		},
	},
	// Second ring: visible and turning in from 785ms (the delay), held until the idle snap.
	ringIn: {
		'& [data-anim="ring-in"]': {
			visibility: 'visible',
			transform: 'rotate(360deg)',
			transitionProperty: 'transform, visibility',
			transitionDuration: '435ms, 435ms',
			transitionTimingFunction: 'cubic-bezier(0, 0, 0.58, 1), linear',
			transitionDelay: '785ms, 785ms',
		},
	},
	windowIn: {
		'& [data-anim="window-in"]': {
			strokeDasharray: '291 69',
			transitionProperty: 'stroke-dasharray',
			transitionDuration: '435ms',
			transitionTimingFunction: 'cubic-bezier(0, 0, 0.58, 1)',
			transitionDelay: '785ms',
		},
	},
	// The sparkle shrinks from 365ms to 825ms; the base styles bring it back.
	starShrink: {
		'& [data-anim="star"]': {
			transform: 'scale(0.5)',
			transitionDuration: '460ms',
			transitionDelay: '365ms',
		},
	},
});

const getGlyph = (maskId: string, maskInId: string) => `
<defs>
	<mask id="${maskId}" maskUnits="userSpaceOnUse" x="-4" y="-4" width="24" height="24">
		<circle data-anim="window" cx="8" cy="8" r="7.25" pathLength="360" fill="none" stroke="white" stroke-width="4" transform="rotate(-90 8 8)"/>
		<path d="M11.795 9.494a.75.75 0 0 1 1.41 0l.615 1.687 1.686.615a.75.75 0 0 1 0 1.41l-1.686.615-.615 1.686a.75.75 0 0 1-1.41 0l-.615-1.686-1.686-.615a.75.75 0 0 1 0-1.41l1.686-.615z" fill="black" stroke="black" stroke-width="2" stroke-linejoin="round"/>
	</mask>
	<mask id="${maskInId}" maskUnits="userSpaceOnUse" x="-4" y="-4" width="24" height="24">
		<circle data-anim="window-in" cx="8" cy="8" r="7.25" pathLength="360" fill="none" stroke="white" stroke-width="4" stroke-dashoffset="-166" transform="rotate(-90 8 8)"/>
		<path d="M11.795 9.494a.75.75 0 0 1 1.41 0l.615 1.687 1.686.615a.75.75 0 0 1 0 1.41l-1.686.615-.615 1.686a.75.75 0 0 1-1.41 0l-.615-1.686-1.686-.615a.75.75 0 0 1 0-1.41l1.686-.615z" fill="black" stroke="black" stroke-width="2" stroke-linejoin="round"/>
	</mask>
</defs>
<g mask="url(#${maskId})">
	<g data-anim="ring" style="transform-origin: 8px 8px;">
		<path d="M3.115 1.664A7.98 7.98 0 0 1 8 0v1.5a6.48 6.48 0 0 0-3.968 1.35z" fill="currentColor"/>
		<g data-anim="long-line" style="transform-origin: 8px 8px;">
			<path d="M1.5 8c0 1.664.635 3.326 1.904 4.595A6.48 6.48 0 0 0 8 14.5V16a7.98 7.98 0 0 1-5.657-2.343A7.97 7.97 0 0 1 0 8z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"/>
			<path d="m2.92 3.95-1.17-.94A7.98 7.98 0 0 0 0 8a7.97 7.97 0 0 0 2.34 5.66A7.98 7.98 0 0 0 8 16v-1.5a6.48 6.48 0 0 1-4.6-1.9A6.48 6.48 0 0 1 1.5 8c0-1.44.47-2.87 1.42-4.05" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"/>
		</g>
		<circle data-anim="fill" cx="8" cy="8" r="7.25" pathLength="360" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="butt" transform="rotate(-92 8 8)"/>
	</g>
</g>
<g mask="url(#${maskInId})">
	<g data-anim="ring-in" style="transform-origin: 8px 8px;">
		<path d="M3.115 1.664A7.98 7.98 0 0 1 8 0v1.5a6.48 6.48 0 0 0-3.968 1.35z" fill="currentColor"/>
		<path d="M1.5 8c0 1.664.635 3.326 1.904 4.595A6.48 6.48 0 0 0 8 14.5V16a7.98 7.98 0 0 1-5.657-2.343A7.97 7.97 0 0 1 0 8z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"/>
		<path d="m2.92 3.95-1.17-.94A7.98 7.98 0 0 0 0 8a7.97 7.97 0 0 0 2.34 5.66A7.98 7.98 0 0 0 8 16v-1.5a6.48 6.48 0 0 1-4.6-1.9A6.48 6.48 0 0 1 1.5 8c0-1.44.47-2.87 1.42-4.05" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"/>
	</g>
</g>
<path data-anim="dot-1" d="M10.69.55a.75.75 0 1 1-.5 1.41l-.02-.01a.75.75 0 1 1 .5-1.41z" fill="currentColor"/>
<path data-anim="dot-2" d="M13.37 2.15a.75.75 0 0 1-1 1.11l-.02-.01a.75.75 0 1 1 1-1.12z" fill="currentColor"/>
<path data-anim="dot-3" d="M15.28 4.82a.75.75 0 0 0-1.41.5l.01.02a.75.75 0 1 0 1.41-.5z" fill="currentColor"/>
<path data-anim="dot-4" d="M16 8.06a.75.75 0 0 0-1.5-.08V8a.75.75 0 0 0 1.5.08v-.01z" fill="currentColor"/>
<path data-anim="star" d="M11.795 9.494a.75.75 0 0 1 1.41 0l.615 1.687 1.686.615a.75.75 0 0 1 0 1.41l-1.686.615-.615 1.686a.75.75 0 0 1-1.41 0l-.615-1.686-1.686-.615a.75.75 0 0 1 0-1.41l1.686-.615z" fill="currentColor" style="transform-origin: 12.5px 12.5px;"/>
`;

/**
 * Animated AI remove silence icon: the ring turns and hands over to a second ring, the dots fade out and back
 * in one after another, and the sparkle shrinks and returns.
 */
const AiGenerativeRemoveSilenceAnimatedIcon: ForwardRefExoticComponent<
	AnimatedIconProps & RefAttributes<AnimatedIconRef>
> = forwardRef<AnimatedIconRef, AnimatedIconProps>(
	function AiGenerativeRemoveSilenceAnimatedIcon(props, ref) {
		const [phase] = useAnimatedIconPlayback(ref, MOTION, { interruptible: false });
		const maskId = useSvgMaskId('remove-silence-mask');
		const maskInId = useSvgMaskId('remove-silence-mask-in');
		const glyph = useMemo(() => getGlyph(maskId, maskInId), [maskId, maskInId]);

		return (
			<span
				css={[
					animatedStyles.base,
					phase !== undefined && phase !== '1220' && animatedStyles.dotsOut,
					(phase === '0' || phase === '825') && animatedStyles.longLine,
					(phase === '0' || phase === '825') && animatedStyles.fill,
					(phase === '0' || phase === '825') && animatedStyles.ring,
					(phase === '0' || phase === '825') && animatedStyles.window,
					(phase === '870' || phase === '1220') && animatedStyles.windowHidden,
					phase !== undefined && animatedStyles.ringIn,
					phase !== undefined && animatedStyles.windowIn,
					phase === '0' && animatedStyles.starShrink,
				]}
			>
				<Icon
					name="AiGenerativeRemoveSilenceIcon"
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

AiGenerativeRemoveSilenceAnimatedIcon.displayName = 'AiGenerativeRemoveSilenceIcon';

export default AiGenerativeRemoveSilenceAnimatedIcon;
