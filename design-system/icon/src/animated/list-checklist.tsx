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

// Motion: each part has its own track, named after the parts of the motion schema (`row-0` is `row0` in code). All
// start together from a single ref, share one clock and span 1050ms. A phase is named after the schema keyframe
// (`at`, in ms) at which one of the part's properties starts to move, or a value arrives at once, and lasts until
// the next such moment. Its style (in the part's map below) is where each property is at the end of the phase,
// reached by that property's own transition: the schema's duration and ease when it moves, 0ms when it holds. A
// hold has no phase of its own: the style of the phase before it stays applied. `translate` and `scale` are
// separate properties because they ease independently, and a property that is already moving when another starts
// (the `row-1` translate, running when its scale starts at 190) keeps its target in the later phase, which leaves
// the running transition alone.
//
// The ticks are erased and drawn again with the dash. The schema snaps each tick's dash offset back a millisecond
// after it is erased (175/176, 440/441) and redraws it 15ms after that, which is shorter than a frame. So the snap
// is applied with the redraw (190 and 455): the tick has no visible dash in between. The base styles don't
// transition the offset, so the snap is instant.
//
// Exit: none defined by the schema. When the motion is interrupted every part transitions back to rest over 250ms
// with the schema's ease (the base styles' transitions). The first tick retracts the way it was erased: if it was
// interrupted in '0', `lastMotionPhases` says so and its dash offset transitions back too.
//
// Interruption: interruptible until 190ms (`interruptible: { untilMs: 190 }`). From then both ticks are redrawing or
// about to be, and cancelling there would leave a half-drawn tick that vanishes early if you hover again.
//
//   row-0    '0' up 1px in 200ms, scale to 1.15 in 150ms, holds  0-540    '540' scale back to 1 in 150ms  540-820
//            '820' back to rest in 200ms  820-1050
//   row-1    '0' hold  0-100    '100' down 1px in 200ms  100-190    '190' scale to 1.15 in 150ms  190-820
//            '820' back to rest in 200ms  820-1050
//   check-0  '0' erase in 175ms, hidden  0-190    '190' redraw in 250ms (the offset snaps)  190-1050
//   line-0   '0' hold  0-50    '50' fade out in 175ms, hidden  50-290    '290' fade in in 250ms  290-1050
//   check-1  '0' hold  0-265    '265' erase in 175ms, hidden  265-455    '455' redraw in 250ms  455-1050
//   line-1   '0' hold  0-315    '315' fade out in 175ms, hidden  315-555    '555' fade in in 250ms  555-1050
const MOTION = {
	row0: [
		{ phase: '0', durationMs: 540 },
		{ phase: '540', durationMs: 280 },
		{ phase: '820', durationMs: 230 },
	],
	row1: [
		{ phase: '0', durationMs: 100 },
		{ phase: '100', durationMs: 90 },
		{ phase: '190', durationMs: 630 },
		{ phase: '820', durationMs: 230 },
	],
	check0: [
		{ phase: '0', durationMs: 190 },
		{ phase: '190', durationMs: 860 },
	],
	line0: [
		{ phase: '0', durationMs: 50 },
		{ phase: '50', durationMs: 240 },
		{ phase: '290', durationMs: 760 },
	],
	check1: [
		{ phase: '0', durationMs: 265 },
		{ phase: '265', durationMs: 190 },
		{ phase: '455', durationMs: 595 },
	],
	line1: [
		{ phase: '0', durationMs: 315 },
		{ phase: '315', durationMs: 240 },
		{ phase: '555', durationMs: 495 },
	],
} as const;

const baseStyles = cssMap({
	base: {
		'& [data-anim="row-0"]': {
			translate: '0px 0px',
			scale: '1',
			transitionProperty: 'translate, scale',
			transitionDuration: '250ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
		'& [data-anim="row-1"]': {
			translate: '0px 0px',
			scale: '1',
			transitionProperty: 'translate, scale',
			transitionDuration: '250ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
		'& [data-anim="check-0"]': {
			strokeDasharray: '100 200',
			strokeDashoffset: '0',
			transitionProperty: 'stroke-dasharray',
			transitionDuration: '250ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
		'& [data-anim="line-0"]': {
			opacity: '1',
			transitionProperty: 'opacity',
			transitionDuration: '250ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
		'& [data-anim="check-1"]': {
			strokeDasharray: '100 200',
			strokeDashoffset: '0',
			transitionProperty: 'stroke-dasharray',
			transitionDuration: '250ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
		'& [data-anim="line-1"]': {
			opacity: '1',
			transitionProperty: 'opacity',
			transitionDuration: '250ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	check0Interrupted: {
		'& [data-anim="check-0"]': {
			transitionProperty: 'stroke-dasharray, stroke-dashoffset',
			transitionDuration: '175ms',
		},
	},
});

const row0Styles = cssMap({
	'0': {
		'& [data-anim="row-0"]': {
			translate: '0px -1px',
			scale: '1.15',
			transitionProperty: 'translate, scale',
			transitionDuration: '200ms, 150ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1), cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'540': {
		'& [data-anim="row-0"]': {
			translate: '0px -1px',
			scale: '1',
			transitionProperty: 'translate, scale',
			transitionDuration: '0ms, 150ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'820': {
		'& [data-anim="row-0"]': {
			translate: '0px 0px',
			scale: '1',
			transitionProperty: 'translate, scale',
			transitionDuration: '200ms, 0ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
});

const row1Styles = cssMap({
	'0': {
		'& [data-anim="row-1"]': {
			translate: '0px 0px',
			scale: '1',
			transitionProperty: 'translate, scale',
			transitionDuration: '0ms, 0ms',
			transitionTimingFunction: 'linear, linear',
		},
	},
	'100': {
		'& [data-anim="row-1"]': {
			translate: '0px 1px',
			scale: '1',
			transitionProperty: 'translate, scale',
			transitionDuration: '200ms, 0ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
	'190': {
		'& [data-anim="row-1"]': {
			translate: '0px 1px',
			scale: '1.15',
			transitionProperty: 'translate, scale',
			transitionDuration: '200ms, 150ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1), cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'820': {
		'& [data-anim="row-1"]': {
			translate: '0px 0px',
			scale: '1',
			transitionProperty: 'translate, scale',
			transitionDuration: '200ms, 200ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1), cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
});

const check0Styles = cssMap({
	'0': {
		'& [data-anim="check-0"]': {
			strokeDasharray: '0 300',
			strokeDashoffset: '-100',
			transitionProperty: 'stroke-dasharray, stroke-dashoffset',
			transitionDuration: '175ms, 175ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1), cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'190': {
		'& [data-anim="check-0"]': {
			strokeDasharray: '100 200',
			strokeDashoffset: '0',
			transitionProperty: 'stroke-dasharray, stroke-dashoffset',
			transitionDuration: '250ms, 0ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
});

const line0Styles = cssMap({
	'0': {
		'& [data-anim="line-0"]': {
			opacity: '1',
			transitionProperty: 'opacity',
			transitionDuration: '0ms',
			transitionTimingFunction: 'linear',
		},
	},
	'50': {
		'& [data-anim="line-0"]': {
			opacity: '0',
			transitionProperty: 'opacity',
			transitionDuration: '175ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'290': {
		'& [data-anim="line-0"]': {
			opacity: '1',
			transitionProperty: 'opacity',
			transitionDuration: '250ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
});

const check1Styles = cssMap({
	'0': {
		'& [data-anim="check-1"]': {
			strokeDasharray: '100 200',
			strokeDashoffset: '0',
			transitionProperty: 'stroke-dasharray, stroke-dashoffset',
			transitionDuration: '0ms, 0ms',
			transitionTimingFunction: 'linear, linear',
		},
	},
	'265': {
		'& [data-anim="check-1"]': {
			strokeDasharray: '0 300',
			strokeDashoffset: '-100',
			transitionProperty: 'stroke-dasharray, stroke-dashoffset',
			transitionDuration: '175ms, 175ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1), cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'455': {
		'& [data-anim="check-1"]': {
			strokeDasharray: '100 200',
			strokeDashoffset: '0',
			transitionProperty: 'stroke-dasharray, stroke-dashoffset',
			transitionDuration: '250ms, 0ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
});

const line1Styles = cssMap({
	'0': {
		'& [data-anim="line-1"]': {
			opacity: '1',
			transitionProperty: 'opacity',
			transitionDuration: '0ms',
			transitionTimingFunction: 'linear',
		},
	},
	'315': {
		'& [data-anim="line-1"]': {
			opacity: '0',
			transitionProperty: 'opacity',
			transitionDuration: '175ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'555': {
		'& [data-anim="line-1"]': {
			opacity: '1',
			transitionProperty: 'opacity',
			transitionDuration: '250ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
});

const getGlyph = (maskId0: string, maskId1: string) => `
<defs>
<mask id="${maskId0}" maskUnits="userSpaceOnUse" x="-4" y="-4" width="24" height="24">
<path d="M0.44 3.4L2.03 5.3L5.2 1.78" fill="none" stroke="white" stroke-width="2.6" stroke-linecap="butt" stroke-linejoin="round" pathLength="100" data-anim="check-0"/>
</mask>
<mask id="${maskId1}" maskUnits="userSpaceOnUse" x="-4" y="-4" width="24" height="24">
<path d="M0.44 10.9L2.03 12.8L5.2 9.28" fill="none" stroke="white" stroke-width="2.6" stroke-linecap="butt" stroke-linejoin="round" pathLength="100" data-anim="check-1"/>
</mask>
</defs>
<g data-anim="row-0" style="transform-origin: 4px 4.25px;">
<path d="M5.59 2.47l-3 3.75a.75.75 0 0 1-1.16.01l-.05-.07L0 4.03l1.26-.81.81 1.25 2.35-2.94z" fill="currentColor" fill-opacity="0.25"/>
<g mask="url(#${maskId0})">
<path d="M5.59 2.47l-3 3.75a.75.75 0 0 1-1.16.01l-.05-.07L0 4.03l1.26-.81.81 1.25 2.35-2.94z" fill="currentColor"/>
</g>
<path d="M16.01 3.5V5h-9V3.5z" fill="currentColor" data-anim="line-0"/>
</g>
<g data-anim="row-1" style="transform-origin: 4px 11.75px;">
<path d="M5.59 9.97l-3 3.75a.75.75 0 0 1-1.16.01l-.05-.07L0 11.53l1.26-.81.81 1.25 2.35-2.94z" fill="currentColor" fill-opacity="0.25"/>
<g mask="url(#${maskId1})">
<path d="M5.59 9.97l-3 3.75a.75.75 0 0 1-1.16.01l-.05-.07L0 11.53l1.26-.81.81 1.25 2.35-2.94z" fill="currentColor"/>
</g>
<path d="M16.01 11v1.5h-9V11z" fill="currentColor" data-anim="line-1"/>
</g>
`;

/**
 * Animated list checklist icon: the rows shift and scale while each tick is erased and drawn again.
 */
const ListChecklistAnimatedIcon: ForwardRefExoticComponent<
	AnimatedIconProps & RefAttributes<AnimatedIconRef>
> = forwardRef<AnimatedIconRef, AnimatedIconProps>(function ListChecklistAnimatedIcon(props, ref) {
	const [phases, lastMotionPhases] = useAnimatedIconPlayback(ref, MOTION, {
		interruptible: { untilMs: 190 },
	});
	const maskId0 = useSvgMaskId('list-checklist-tick-0');
	const maskId1 = useSvgMaskId('list-checklist-tick-1');
	const glyph = useMemo(() => getGlyph(maskId0, maskId1), [maskId0, maskId1]);

	return (
		<span
			css={[
				baseStyles.base,
				phases.row0 !== undefined && row0Styles[phases.row0],
				phases.row1 !== undefined && row1Styles[phases.row1],
				phases.check0 !== undefined && check0Styles[phases.check0],
				phases.line0 !== undefined && line0Styles[phases.line0],
				phases.check1 !== undefined && check1Styles[phases.check1],
				phases.line1 !== undefined && line1Styles[phases.line1],
				phases.check0 === undefined &&
					lastMotionPhases.check0 === '0' &&
					baseStyles.check0Interrupted,
			]}
		>
			<Icon
				name="ListChecklistIcon"
				dangerouslySetGlyph={glyph}
				isAnimatedIcon
				// eslint-disable-next-line @repo/internal/react/no-unsafe-spread-props
				{...props}
				size="medium"
			/>
		</span>
	);
});

ListChecklistAnimatedIcon.displayName = 'ListChecklistIcon';

export default ListChecklistAnimatedIcon;
