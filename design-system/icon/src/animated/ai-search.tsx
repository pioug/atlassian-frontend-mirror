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

// Motion: three tracks that follow the schema's timing and span 3350ms: the lens (which wanders), the handle (which
// turns out and back) and the sparkle (which swells and shrinks, with the clearance box that cuts it out of the lens).
// A phase is named after the moment (in ms) at which a segment of the motion starts; it lasts until the next one.
//
// The schema samples every property (68 keyframes for the lens, 34 for each of the others) because the paths are
// waves, which one linear keyframe or one cubic-bezier cannot carry. A wave is smooth between its peaks, so each
// stretch from peak to peak is fitted with one cubic-bezier that starts and ends at rest, `cubic-bezier(a, 0, b, 1)`,
// and the peaks are the only phases. That is 17 style entries instead of 170. Measured against the samples, the
// largest differences are 0.045 of the 16 viewBox units for the lens, 0.05 degrees for the handle and 0.019 of the
// scale for the sparkle and the box (about 0.1 of a unit), and each peak's value is within 0.02 of the schema's.
// - lens x and y have different peaks (5 each), so x is the `translate` property and y is `transform: translateY()`:
//   they transition separately. A phase states both targets; the one that does not start a stretch is unchanged, so
//   its running transition carries on. The lens has 9 phases for 10 stretches.
// - handle: two stretches, out to 70 degrees and back, with the same curve (0.365, 0, 0.635, 1).
// - sparkle and clearance box swell and shrink together (6 stretches), so one track styles both.
//
//   lens      '0' '445' '830' '1275' '1580' '1965' '2340' '2485' '2945'
//   handle    '0' turn out to 70deg (0-1675)    '1675' turn back (1675-3350)
//   sparkle   '0' '435' '1005' '1700' '2205' '2880'
//
// Every property starts and ends at its rest value, so after the motion the base styles hold the same values.
//
// Interruption: interruptible until 1675ms (`interruptible: { untilMs: 1675 }`), where the handle has turned out as
// far as it goes and starts to come back. After that the motion plays out.
//
// Exit: none defined by the schema. When the motion is interrupted the base styles' transitions return the lens, the
// handle, the sparkle and the clearance box to rest over 500ms, with the schema's ease-in-out. The design's recording
// of an interruption shows the return taking about 0.5s (pointer leaves at 1.69s, at rest at 2.19s).

const MOTION = {
	lens: [
		{ phase: '0', durationMs: 445 },
		{ phase: '445', durationMs: 385 },
		{ phase: '830', durationMs: 445 },
		{ phase: '1275', durationMs: 305 },
		{ phase: '1580', durationMs: 385 },
		{ phase: '1965', durationMs: 375 },
		{ phase: '2340', durationMs: 145 },
		{ phase: '2485', durationMs: 460 },
		{ phase: '2945', durationMs: 405 },
	],
	handle: [
		{ phase: '0', durationMs: 1675 },
		{ phase: '1675', durationMs: 1675 },
	],
	sparkle: [
		{ phase: '0', durationMs: 435 },
		{ phase: '435', durationMs: 570 },
		{ phase: '1005', durationMs: 695 },
		{ phase: '1700', durationMs: 505 },
		{ phase: '2205', durationMs: 675 },
		{ phase: '2880', durationMs: 470 },
	],
} as const;

const baseStyles = cssMap({
	base: {
		'& [data-anim="lens"]': {
			translate: '0px 0px',
			transform: 'translateY(0px)',
			transitionProperty: 'translate, transform',
			transitionDuration: '500ms, 500ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1), cubic-bezier(0.42, 0, 0.58, 1)',
		},
		'& [data-anim="handle"]': {
			rotate: '0deg',
			transitionProperty: 'rotate',
			transitionDuration: '500ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
		'& [data-anim="sparkle"]': {
			scale: '1',
			transitionProperty: 'scale',
			transitionDuration: '500ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
		'& [data-anim="clearance-box"]': {
			scale: '1',
			transitionProperty: 'scale',
			transitionDuration: '500ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
});

const lensStyles = cssMap({
	'0': {
		'& [data-anim="lens"]': {
			translate: '-1.14px 0px',
			transform: 'translateY(-0.71px)',
			transitionProperty: 'translate, transform',
			transitionDuration: '445ms, 830ms',
			transitionTimingFunction:
				'cubic-bezier(0.613, 0, 0.576, 1), cubic-bezier(0.247, 0, 0.994, 1)',
		},
	},
	'445': {
		'& [data-anim="lens"]': {
			translate: '0.99px 0px',
			transform: 'translateY(-0.71px)',
			transitionProperty: 'translate, transform',
			transitionDuration: '830ms, 830ms',
			transitionTimingFunction:
				'cubic-bezier(0.556, 0, 0.221, 1), cubic-bezier(0.247, 0, 0.994, 1)',
		},
	},
	'830': {
		'& [data-anim="lens"]': {
			translate: '0.99px 0px',
			transform: 'translateY(1.04px)',
			transitionProperty: 'translate, transform',
			transitionDuration: '830ms, 750ms',
			transitionTimingFunction:
				'cubic-bezier(0.556, 0, 0.221, 1), cubic-bezier(0.594, 0, 0.634, 1)',
		},
	},
	'1275': {
		'& [data-anim="lens"]': {
			translate: '0.11px 0px',
			transform: 'translateY(1.04px)',
			transitionProperty: 'translate, transform',
			transitionDuration: '690ms, 750ms',
			transitionTimingFunction: 'cubic-bezier(0, 0, 0.801, 1), cubic-bezier(0.594, 0, 0.634, 1)',
		},
	},
	'1580': {
		'& [data-anim="lens"]': {
			translate: '0.11px 0px',
			transform: 'translateY(-1.22px)',
			transitionProperty: 'translate, transform',
			transitionDuration: '690ms, 760ms',
			transitionTimingFunction: 'cubic-bezier(0, 0, 0.801, 1), cubic-bezier(0.472, 0, 0.571, 1)',
		},
	},
	'1965': {
		'& [data-anim="lens"]': {
			translate: '-0.41px 0px',
			transform: 'translateY(-1.22px)',
			transitionProperty: 'translate, transform',
			transitionDuration: '520ms, 760ms',
			transitionTimingFunction:
				'cubic-bezier(0.647, 0, 0.614, 1), cubic-bezier(0.472, 0, 0.571, 1)',
		},
	},
	'2340': {
		'& [data-anim="lens"]': {
			translate: '-0.41px 0px',
			transform: 'translateY(0.77px)',
			transitionProperty: 'translate, transform',
			transitionDuration: '520ms, 605ms',
			transitionTimingFunction:
				'cubic-bezier(0.647, 0, 0.614, 1), cubic-bezier(0.391, 0, 0.449, 1)',
		},
	},
	'2485': {
		'& [data-anim="lens"]': {
			translate: '0px 0px',
			transform: 'translateY(0.77px)',
			transitionProperty: 'translate, transform',
			transitionDuration: '865ms, 605ms',
			transitionTimingFunction:
				'cubic-bezier(0.739, 0, 0.388, 1), cubic-bezier(0.391, 0, 0.449, 1)',
		},
	},
	'2945': {
		'& [data-anim="lens"]': {
			translate: '0px 0px',
			transform: 'translateY(0px)',
			transitionProperty: 'translate, transform',
			transitionDuration: '865ms, 405ms',
			transitionTimingFunction: 'cubic-bezier(0.739, 0, 0.388, 1), cubic-bezier(0.41, 0, 0.436, 1)',
		},
	},
});

const handleStyles = cssMap({
	'0': {
		'& [data-anim="handle"]': {
			rotate: '69.97deg',
			transitionProperty: 'rotate',
			transitionDuration: '1675ms',
			transitionTimingFunction: 'cubic-bezier(0.365, 0, 0.635, 1)',
		},
	},
	'1675': {
		'& [data-anim="handle"]': {
			rotate: '0deg',
			transitionProperty: 'rotate',
			transitionDuration: '1675ms',
			transitionTimingFunction: 'cubic-bezier(0.365, 0, 0.636, 1)',
		},
	},
});

const sparkleStyles = cssMap({
	'0': {
		'& [data-anim="sparkle"]': {
			scale: '0.73',
			transitionProperty: 'scale',
			transitionDuration: '435ms',
			transitionTimingFunction: 'cubic-bezier(1, 0, 0.464, 1)',
		},
		'& [data-anim="clearance-box"]': {
			scale: '0.88',
			transitionProperty: 'scale',
			transitionDuration: '435ms',
			transitionTimingFunction: 'cubic-bezier(1, 0, 0.477, 1)',
		},
	},
	'435': {
		'& [data-anim="sparkle"]': {
			scale: '1.21',
			transitionProperty: 'scale',
			transitionDuration: '570ms',
			transitionTimingFunction: 'cubic-bezier(0.444, 0, 0.464, 1)',
		},
		'& [data-anim="clearance-box"]': {
			scale: '1.21',
			transitionProperty: 'scale',
			transitionDuration: '570ms',
			transitionTimingFunction: 'cubic-bezier(0.638, 0, 0.506, 1)',
		},
	},
	'1005': {
		'& [data-anim="sparkle"]': {
			scale: '0.84',
			transitionProperty: 'scale',
			transitionDuration: '695ms',
			transitionTimingFunction: 'cubic-bezier(0.547, 0, 0.501, 1)',
		},
		'& [data-anim="clearance-box"]': {
			scale: '0.93',
			transitionProperty: 'scale',
			transitionDuration: '695ms',
			transitionTimingFunction: 'cubic-bezier(0.567, 0, 0.291, 1)',
		},
	},
	'1700': {
		'& [data-anim="sparkle"]': {
			scale: '1.15',
			transitionProperty: 'scale',
			transitionDuration: '505ms',
			transitionTimingFunction: 'cubic-bezier(0.138, 0, 0.705, 1)',
		},
		'& [data-anim="clearance-box"]': {
			scale: '1.17',
			transitionProperty: 'scale',
			transitionDuration: '505ms',
			transitionTimingFunction: 'cubic-bezier(0.415, 0, 0.832, 1)',
		},
	},
	'2205': {
		'& [data-anim="sparkle"]': {
			scale: '0.68',
			transitionProperty: 'scale',
			transitionDuration: '675ms',
			transitionTimingFunction: 'cubic-bezier(0.479, 0, 0.946, 1)',
		},
		'& [data-anim="clearance-box"]': {
			scale: '0.88',
			transitionProperty: 'scale',
			transitionDuration: '675ms',
			transitionTimingFunction: 'cubic-bezier(0.166, 0, 0.716, 1)',
		},
	},
	'2880': {
		'& [data-anim="sparkle"]': {
			scale: '1',
			transitionProperty: 'scale',
			transitionDuration: '470ms',
			transitionTimingFunction: 'cubic-bezier(0.362, 0, 0.291, 1)',
		},
		'& [data-anim="clearance-box"]': {
			scale: '1',
			transitionProperty: 'scale',
			transitionDuration: '470ms',
			transitionTimingFunction: 'cubic-bezier(0.901, 0, 0, 1)',
		},
	},
});

const getGlyph = (maskId: string) => `
<defs>
	<mask id="${maskId}" maskUnits="userSpaceOnUse" x="-8" y="-8" width="32" height="32">
		<rect x="-8" y="-8" width="32" height="32" fill="white"/>
		<rect x="6" y="-1.5" width="9.5" height="9.5" fill="black" data-anim="clearance-box" style="transform-origin: 10.75px 3.25px;"/>
	</mask>
</defs>
<g mask="url(#${maskId})">
	<g data-anim="lens">
		<path d="M7 1a6 6 0 1 0 0 12A6 6 0 0 0 7 1m0 1.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"/>
		<path d="M11.738 10.678l3.292 3.292-1.06 1.06-3.292-3.292z" fill="currentColor" data-anim="handle" style="transform-origin: 7px 7px;"/>
	</g>
</g>
<path d="M14 3.25a.75.75 0 0 1-.493.705l-1.285.469a.5.5 0 0 0-.298.298l-.469 1.285a.75.75 0 0 1-1.41 0l-.469-1.285a.5.5 0 0 0-.298-.298l-1.285-.469a.75.75 0 0 1-.484-.589L7.5 3.25l.009-.116a.75.75 0 0 1 .484-.59l1.285-.468a.5.5 0 0 0 .298-.298l.469-1.285.049-.106A.75.75 0 0 1 10.749 0l.116.009a.75.75 0 0 1 .541.378l.05.106.468 1.285a.5.5 0 0 0 .298.298l1.285.469A.75.75 0 0 1 14 3.25" fill="currentColor" data-anim="sparkle" style="transform-origin: 10.75px 3.25px;"/>
`;

/**
 * Animated AI search icon: the lens wanders while the handle turns out and back, and the sparkle swells and shrinks.
 */
const AiSearchAnimatedIcon: ForwardRefExoticComponent<
	AnimatedIconProps & RefAttributes<AnimatedIconRef>
> = forwardRef<AnimatedIconRef, AnimatedIconProps>(function AiSearchAnimatedIcon(props, ref) {
	const [phases] = useAnimatedIconPlayback(ref, MOTION, { interruptible: { untilMs: 1675 } });
	const maskId = useSvgMaskId('ai-search-clearance-mask');
	const glyph = useMemo(() => getGlyph(maskId), [maskId]);

	return (
		<span
			css={[
				baseStyles.base,
				phases.lens !== undefined && lensStyles[phases.lens],
				phases.handle !== undefined && handleStyles[phases.handle],
				phases.sparkle !== undefined && sparkleStyles[phases.sparkle],
			]}
		>
			<Icon
				name="AiSearchIcon"
				dangerouslySetGlyph={glyph}
				isAnimatedIcon
				// eslint-disable-next-line @repo/internal/react/no-unsafe-spread-props
				{...props}
				size="medium"
			/>
		</span>
	);
});

AiSearchAnimatedIcon.displayName = 'AiSearchIcon';

export default AiSearchAnimatedIcon;
