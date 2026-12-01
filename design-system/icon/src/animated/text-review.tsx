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

// Motion: each element has its own track; all start together from a single ref, and all span 1400ms.
// A phase is named after the schema keyframe (`at`, in ms) it starts at, and lasts until that part's next keyframe.
// Only phases that look different from the resting (base) styles have a style below. The others, like
// ring '700' (redraw), are the base styles' transitions running, and keep the motion "playing".
// The schema's 501/701 stroke-dashoffset snaps are done in CSS: the base styles don't transition
// stroke-dashoffset, so it jumps to 0 as the undraw ends. A timed phase shorter than a frame may never render.
//
// Exit: none defined. Interrupted during an undraw (ring or check phase '0'), that snap would make the stroke redraw forwards from its
// start. Instead the offset transitions back too, so it retracts the way it was erased: `lastMotionPhases` tells us the
// motion stopped in '0', and the browser shortens the transition to how far the undraw had got. Once the check
// is in '500' the offset has already snapped, so an interrupt there redraws forwards, as the motion would.
//
// Interruption: from 700ms the motion is only redrawing back to rest, so it is not interruptible after that
// (`interruptible: { untilMs: 700 }`) and plays out. If it
// were cancelled there, hovering again would undraw from a half-drawn ring: the browser shortens the dash's
// transition but not the offset's, so the ring would vanish early and stay blank before it redrew.
//
//   ring    '0' undraw 0-700      '700' redraw 700-1400
//   check   '0' undraw 0-500      '500' hold empty 500-700     '700' redraw 700-1000     '1000' hold 1000-1400
//   sparkle '0' shrink 0-700      '700' grow 700-1400
const MOTION = {
	ring: [
		{ phase: '0', durationMs: 700 },
		{ phase: '700', durationMs: 700 },
	],
	check: [
		{ phase: '0', durationMs: 500 },
		{ phase: '500', durationMs: 200 },
		{ phase: '700', durationMs: 300 },
		{ phase: '1000', durationMs: 400 },
	],
	sparkle: [
		{ phase: '0', durationMs: 700 },
		{ phase: '700', durationMs: 700 },
	],
} as const;

const animatedStyles = cssMap({
	base: {
		'& [data-anim]': {
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
		'& [data-anim="ring"]': {
			strokeDasharray: '100 200',
			strokeDashoffset: '0',
			transitionProperty: 'stroke-dasharray',
			transitionDuration: '700ms',
		},
		'& [data-anim="check"]': {
			strokeDasharray: '100 200',
			strokeDashoffset: '0',
			transitionProperty: 'stroke-dasharray',
			transitionDuration: '300ms',
		},
		'& [data-anim="sparkle"]': {
			transform: 'scale(1)',
			transitionProperty: 'transform',
			transitionDuration: '700ms',
		},
	},
	ring0: {
		'& [data-anim="ring"]': {
			strokeDasharray: '0 300',
			strokeDashoffset: '-100',
			transitionProperty: 'stroke-dasharray, stroke-dashoffset',
			transitionDuration: '700ms',
		},
	},
	check0: {
		'& [data-anim="check"]': {
			strokeDasharray: '0 300',
			strokeDashoffset: '-100',
			transitionProperty: 'stroke-dasharray, stroke-dashoffset',
			transitionDuration: '500ms',
		},
	},
	check500: {
		'& [data-anim="check"]': {
			strokeDasharray: '0 300',
			strokeDashoffset: '0',
			transitionDuration: '0ms',
		},
	},
	sparkle0: {
		'& [data-anim="sparkle"]': {
			transform: 'scale(0.5)',
		},
	},
	ringInterrupted: {
		'& [data-anim="ring"]': {
			transitionProperty: 'stroke-dasharray, stroke-dashoffset',
		},
	},
	checkInterrupted: {
		'& [data-anim="check"]': {
			transitionProperty: 'stroke-dasharray, stroke-dashoffset',
		},
	},
});

const getGlyph = (ringMaskId: string, checkMaskId: string) => `
<defs>
	<mask id="${ringMaskId}" maskUnits="userSpaceOnUse" x="-4" y="-4" width="24" height="24">
		<path data-anim="ring" d="M8 15.25A7.25 7.25 0 1 1 15.25 8" stroke="white" stroke-width="3" fill="none" stroke-linecap="butt" pathLength="100" />
	</mask>
	<mask id="${checkMaskId}" maskUnits="userSpaceOnUse" x="-4" y="-4" width="24" height="24">
		<path data-anim="check" d="M4.25 8L6.75 11L11.75 5" stroke="white" stroke-width="3" fill="none" stroke-linecap="butt" stroke-linejoin="miter" pathLength="100" />
	</mask>
</defs>
<path d="M0 8a8 8 0 1 1 16 0h-1.5A6.5 6.5 0 1 0 8 14.5V16a8 8 0 0 1-8-8z" fill="currentColor" mask="url(#${ringMaskId})"/>
<path d="M12.326 5.48l-5 6a.75.75 0 0 1-1.152 0l-2.5-3 1.152-.96L6.75 9.828l4.424-5.308z" fill="currentColor" fill-opacity="0.4"/>
<path d="M12.326 5.48l-5 6a.75.75 0 0 1-1.152 0l-2.5-3 1.152-.96L6.75 9.828l4.424-5.308z" fill="currentColor" mask="url(#${checkMaskId})"/>
<path data-anim="sparkle" d="M13.115 10.009a.75.75 0 0 1 .541.378l.05.106.4 1.102c.051.138.16.248.3.299l1.1.4a.75.75 0 0 1 0 1.411l-1.1.401a.5.5 0 0 0-.3.3l-.4 1.1a.75.75 0 0 1-1.411 0l-.401-1.1a.5.5 0 0 0-.3-.3l-1.1-.4a.75.75 0 0 1-.485-.59L10 13l.009-.116a.75.75 0 0 1 .484-.59l1.102-.4a.5.5 0 0 0 .299-.3l.4-1.1.05-.107a.75.75 0 0 1 .655-.387z" fill="currentColor" style="transform-origin: 13px 13px;"/>
`;

/**
 * Animated text review icon: the ring and check redraw while the sparkle shrinks and returns.
 */
const TextReviewAnimatedIcon: ForwardRefExoticComponent<
	AnimatedIconProps & RefAttributes<AnimatedIconRef>
> = forwardRef<AnimatedIconRef, AnimatedIconProps>(function TextReviewAnimatedIcon(props, ref) {
	const [phases, lastMotionPhases] = useAnimatedIconPlayback(ref, MOTION, {
		interruptible: { untilMs: 700 },
	});
	const ringMaskId = useSvgMaskId('text-review-ring');
	const checkMaskId = useSvgMaskId('text-review-check');
	const glyph = useMemo(() => getGlyph(ringMaskId, checkMaskId), [ringMaskId, checkMaskId]);

	return (
		<span
			css={[
				animatedStyles.base,
				phases.ring === '0' && animatedStyles.ring0,
				phases.check === '0' && animatedStyles.check0,
				phases.sparkle === '0' && animatedStyles.sparkle0,
				phases.check === '500' && animatedStyles.check500,
				phases.ring === undefined &&
					lastMotionPhases.ring === '0' &&
					animatedStyles.ringInterrupted,
				phases.check === undefined &&
					lastMotionPhases.check === '0' &&
					animatedStyles.checkInterrupted,
			]}
		>
			<Icon
				name="TextReviewIcon"
				dangerouslySetGlyph={glyph}
				isAnimatedIcon
				// eslint-disable-next-line @repo/internal/react/no-unsafe-spread-props
				{...props}
				size="medium"
			/>
		</span>
	);
});

TextReviewAnimatedIcon.displayName = 'TextReviewIcon';

export default TextReviewAnimatedIcon;
