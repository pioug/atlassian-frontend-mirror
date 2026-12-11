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

// Motion: each part has its own track, named after the parts of the motion schema (version 5), and all span 3350ms:
// the lens (which wanders), the handle (which turns out and back), the sparkle (which swells and shrinks) and the
// clearance box (the mask that cuts the sparkle out of the lens, swelling with it). A phase is named after the schema
// keyframe (`at`, in ms) at which a segment of the part's motion starts; it lasts until the next one. Its style is
// where each property is at the end of that segment, reached by a transition with the schema's duration and ease.
// - lens: the schema moves x and y on separate keyframes, so x is the `translate` property and y is
//   `transform: translateY()`: they transition separately. The phases are the union of both keyframe lists. A phase
//   states both targets; the one that does not start a segment is unchanged, so its running transition carries on.
// - handle: out to 69.96 degrees by 1700, then back.
// - sparkle and clearance box: the schema's hold at 1.2 (900-1100) has no phase of its own; the style of '400' stays
//   applied.
//
//   lens          '0' '450' '850' '950' '1100' '1200' '1250' '1300' '1650' '2100' '2350' '2500' '2950'
//                 x starts a segment at 0, 450, 950, 1250, 2100, 2500; y at 0, 850, 1100, 1200, 1300, 1650, 2350, 2950
//   handle        '0' turn out to 69.96deg (0-1700)    '1700' turn back (1700-3350)
//   sparkle       '0' '400' '1100' '1200' '1600' '1700' '1900' '2200' '2600' '2900' '3000'
//   clearanceBox  '0' '400' '1100' '1200' '2000' '2200' '2500' '2900'
//
// Every property starts and ends at its rest value, so after the motion the base styles hold the same values.
//
// Exit: none defined by the schema. When the motion is interrupted the base styles' transitions return the lens, the
// handle, the sparkle and the clearance box to rest over 500ms, with ease-in-out. The design's recording of an
// interruption shows the return taking about 0.5s (pointer leaves at 1.69s, at rest at 2.19s).
//
// Interruption: interruptible until 1700ms (`interruptible: { untilMs: 1700 }`), where the handle has turned out as
// far as it goes and starts to come back. After that the motion plays out.

const MOTION = {
	lens: [
		{ phase: '0', durationMs: 450 },
		{ phase: '450', durationMs: 400 },
		{ phase: '850', durationMs: 100 },
		{ phase: '950', durationMs: 150 },
		{ phase: '1100', durationMs: 100 },
		{ phase: '1200', durationMs: 50 },
		{ phase: '1250', durationMs: 50 },
		{ phase: '1300', durationMs: 350 },
		{ phase: '1650', durationMs: 450 },
		{ phase: '2100', durationMs: 250 },
		{ phase: '2350', durationMs: 150 },
		{ phase: '2500', durationMs: 450 },
		{ phase: '2950', durationMs: 400 },
	],
	handle: [
		{ phase: '0', durationMs: 1700 },
		{ phase: '1700', durationMs: 1650 },
	],
	sparkle: [
		{ phase: '0', durationMs: 400 },
		{ phase: '400', durationMs: 700 },
		{ phase: '1100', durationMs: 100 },
		{ phase: '1200', durationMs: 400 },
		{ phase: '1600', durationMs: 100 },
		{ phase: '1700', durationMs: 200 },
		{ phase: '1900', durationMs: 300 },
		{ phase: '2200', durationMs: 400 },
		{ phase: '2600', durationMs: 300 },
		{ phase: '2900', durationMs: 100 },
		{ phase: '3000', durationMs: 350 },
	],
	clearanceBox: [
		{ phase: '0', durationMs: 400 },
		{ phase: '400', durationMs: 700 },
		{ phase: '1100', durationMs: 100 },
		{ phase: '1200', durationMs: 800 },
		{ phase: '2000', durationMs: 200 },
		{ phase: '2200', durationMs: 300 },
		{ phase: '2500', durationMs: 400 },
		{ phase: '2900', durationMs: 450 },
	],
} as const;

const baseStyles = cssMap({
	base: {
		'& [data-anim="lens"]': {
			translate: '0px 0px',
			transform: 'translateY(0px)',
			transitionProperty: 'translate, transform',
			transitionDuration: '500ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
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
			translate: '-1.17px 0px',
			transform: 'translateY(-0.72px)',
			transitionProperty: 'translate, transform',
			transitionDuration: '450ms, 850ms',
			transitionTimingFunction:
				'cubic-bezier(0.534, -0.029, 0.601, 0.942), cubic-bezier(0.781, 0.478, 0.894, 1.039)',
		},
	},
	'450': {
		'& [data-anim="lens"]': {
			translate: '0.72px 0px',
			transform: 'translateY(-0.72px)',
			transitionProperty: 'translate, transform',
			transitionDuration: '500ms, 850ms',
			transitionTimingFunction:
				'cubic-bezier(0.627, 0.026, 0.564, 0.624), cubic-bezier(0.781, 0.478, 0.894, 1.039)',
		},
	},
	'850': {
		'& [data-anim="lens"]': {
			translate: '0.72px 0px',
			transform: 'translateY(-0.44px)',
			transitionProperty: 'translate, transform',
			transitionDuration: '500ms, 250ms',
			transitionTimingFunction:
				'cubic-bezier(0.627, 0.026, 0.564, 0.624), cubic-bezier(0.132, -0.011, 0.769, 0.469)',
		},
	},
	'950': {
		'& [data-anim="lens"]': {
			translate: '0.99px 0px',
			transform: 'translateY(-0.44px)',
			transitionProperty: 'translate, transform',
			transitionDuration: '300ms, 250ms',
			transitionTimingFunction:
				'cubic-bezier(0.129, 0.244, 0.66, 1.055), cubic-bezier(0.132, -0.011, 0.769, 0.469)',
		},
	},
	'1100': {
		'& [data-anim="lens"]': {
			translate: '0.99px 0px',
			transform: 'translateY(-0.12px)',
			transitionProperty: 'translate, transform',
			transitionDuration: '300ms, 100ms',
			transitionTimingFunction:
				'cubic-bezier(0.129, 0.244, 0.66, 1.055), cubic-bezier(0.729, 0.639, 0.374, 0.308)',
		},
	},
	'1200': {
		'& [data-anim="lens"]': {
			translate: '0.99px 0px',
			transform: 'translateY(0.31px)',
			transitionProperty: 'translate, transform',
			transitionDuration: '300ms, 100ms',
			transitionTimingFunction:
				'cubic-bezier(0.129, 0.244, 0.66, 1.055), cubic-bezier(0.249, 0.235, 0.841, 0.832)',
		},
	},
	'1250': {
		'& [data-anim="lens"]': {
			translate: '0.08px 0px',
			transform: 'translateY(0.31px)',
			transitionProperty: 'translate, transform',
			transitionDuration: '850ms, 100ms',
			transitionTimingFunction:
				'cubic-bezier(0.352, 0.211, 0.308, 0.809), cubic-bezier(0.249, 0.235, 0.841, 0.832)',
		},
	},
	'1300': {
		'& [data-anim="lens"]': {
			translate: '0.08px 0px',
			transform: 'translateY(1px)',
			transitionProperty: 'translate, transform',
			transitionDuration: '850ms, 350ms',
			transitionTimingFunction:
				'cubic-bezier(0.352, 0.211, 0.308, 0.809), cubic-bezier(0.388, 0.876, 0.586, 1.168)',
		},
	},
	'1650': {
		'& [data-anim="lens"]': {
			translate: '0.08px 0px',
			transform: 'translateY(-1.22px)',
			transitionProperty: 'translate, transform',
			transitionDuration: '850ms, 700ms',
			transitionTimingFunction:
				'cubic-bezier(0.352, 0.211, 0.308, 0.809), cubic-bezier(0.405, 0.083, 0.547, 1.002)',
		},
	},
	'2100': {
		'& [data-anim="lens"]': {
			translate: '-0.45px 0px',
			transform: 'translateY(-1.22px)',
			transitionProperty: 'translate, transform',
			transitionDuration: '400ms, 700ms',
			transitionTimingFunction:
				'cubic-bezier(0.372, 0.254, 0.717, 0.934), cubic-bezier(0.405, 0.083, 0.547, 1.002)',
		},
	},
	'2350': {
		'& [data-anim="lens"]': {
			translate: '-0.45px 0px',
			transform: 'translateY(0.78px)',
			transitionProperty: 'translate, transform',
			transitionDuration: '400ms, 600ms',
			transitionTimingFunction:
				'cubic-bezier(0.372, 0.254, 0.717, 0.934), cubic-bezier(0.408, 0.076, 0.432, 0.975)',
		},
	},
	'2500': {
		'& [data-anim="lens"]': {
			translate: '0px 0px',
			transform: 'translateY(0.78px)',
			transitionProperty: 'translate, transform',
			transitionDuration: '850ms, 600ms',
			transitionTimingFunction:
				'cubic-bezier(0.986, 0.602, 0.499, 1.254), cubic-bezier(0.408, 0.076, 0.432, 0.975)',
		},
	},
	'2950': {
		'& [data-anim="lens"]': {
			translate: '0px 0px',
			transform: 'translateY(0px)',
			transitionProperty: 'translate, transform',
			transitionDuration: '850ms, 400ms',
			transitionTimingFunction:
				'cubic-bezier(0.986, 0.602, 0.499, 1.254), cubic-bezier(0.365, 0.064, 0.49, 0.992)',
		},
	},
});

const handleStyles = cssMap({
	'0': {
		'& [data-anim="handle"]': {
			rotate: '69.96deg',
			transitionProperty: 'rotate',
			transitionDuration: '1700ms',
			transitionTimingFunction: 'cubic-bezier(0.366, 0.007, 0.632, 1.021)',
		},
	},
	'1700': {
		'& [data-anim="handle"]': {
			rotate: '0deg',
			transitionProperty: 'rotate',
			transitionDuration: '1650ms',
			transitionTimingFunction: 'cubic-bezier(0.365, 0.033, 0.632, 0.993)',
		},
	},
});

const sparkleStyles = cssMap({
	'0': {
		'& [data-anim="sparkle"]': {
			scale: '0.72',
			transitionProperty: 'scale',
			transitionDuration: '400ms',
			transitionTimingFunction: 'cubic-bezier(0.701, 0.026, 0.356, -0.033)',
		},
	},
	'400': {
		'& [data-anim="sparkle"]': {
			scale: '1.2',
			transitionProperty: 'scale',
			transitionDuration: '500ms',
			transitionTimingFunction: 'cubic-bezier(0.603, 0.183, 0.282, 0.292)',
		},
	},
	'1100': {
		'& [data-anim="sparkle"]': {
			scale: '1.18',
			transitionProperty: 'scale',
			transitionDuration: '100ms',
			transitionTimingFunction: 'linear',
		},
	},
	'1200': {
		'& [data-anim="sparkle"]': {
			scale: '0.84',
			transitionProperty: 'scale',
			transitionDuration: '400ms',
			transitionTimingFunction: 'cubic-bezier(0.123, 0.176, 0.859, 0.912)',
		},
	},
	'1600': {
		'& [data-anim="sparkle"]': {
			scale: '0.83',
			transitionProperty: 'scale',
			transitionDuration: '100ms',
			transitionTimingFunction: 'linear',
		},
	},
	'1700': {
		'& [data-anim="sparkle"]': {
			scale: '0.99',
			transitionProperty: 'scale',
			transitionDuration: '200ms',
			transitionTimingFunction: 'cubic-bezier(0.692, 0.535, 0.302, 0.142)',
		},
	},
	'1900': {
		'& [data-anim="sparkle"]': {
			scale: '1.16',
			transitionProperty: 'scale',
			transitionDuration: '300ms',
			transitionTimingFunction: 'cubic-bezier(0.736, 0.585, 0.351, 0.721)',
		},
	},
	'2200': {
		'& [data-anim="sparkle"]': {
			scale: '0.98',
			transitionProperty: 'scale',
			transitionDuration: '400ms',
			transitionTimingFunction: 'cubic-bezier(0.56, 0.05, 0.535, 0.696)',
		},
	},
	'2600': {
		'& [data-anim="sparkle"]': {
			scale: '0.7',
			transitionProperty: 'scale',
			transitionDuration: '300ms',
			transitionTimingFunction: 'cubic-bezier(0.774, 1.086, 0.672, 0.827)',
		},
	},
	'2900': {
		'& [data-anim="sparkle"]': {
			scale: '0.74',
			transitionProperty: 'scale',
			transitionDuration: '100ms',
			transitionTimingFunction: 'linear',
		},
	},
	'3000': {
		'& [data-anim="sparkle"]': {
			scale: '1',
			transitionProperty: 'scale',
			transitionDuration: '350ms',
			transitionTimingFunction: 'cubic-bezier(0.492, 1.136, 0.62, 0.974)',
		},
	},
});

const clearanceBoxStyles = cssMap({
	'0': {
		'& [data-anim="clearance-box"]': {
			scale: '0.88',
			transitionProperty: 'scale',
			transitionDuration: '400ms',
			transitionTimingFunction: 'cubic-bezier(0.698, 0.019, 0.37, 0.024)',
		},
	},
	'400': {
		'& [data-anim="clearance-box"]': {
			scale: '1.2',
			transitionProperty: 'scale',
			transitionDuration: '500ms',
			transitionTimingFunction: 'cubic-bezier(0.559, 0.051, 0.589, 0.398)',
		},
	},
	'1100': {
		'& [data-anim="clearance-box"]': {
			scale: '1.18',
			transitionProperty: 'scale',
			transitionDuration: '100ms',
			transitionTimingFunction: 'linear',
		},
	},
	'1200': {
		'& [data-anim="clearance-box"]': {
			scale: '1.04',
			transitionProperty: 'scale',
			transitionDuration: '800ms',
			transitionTimingFunction: 'cubic-bezier(0.507, 3.227, 0.866, 1.136)',
		},
	},
	'2000': {
		'& [data-anim="clearance-box"]': {
			scale: '1.16',
			transitionProperty: 'scale',
			transitionDuration: '200ms',
			transitionTimingFunction: 'cubic-bezier(0.679, 0.975, 0.275, 0.62)',
		},
	},
	'2200': {
		'& [data-anim="clearance-box"]': {
			scale: '1.02',
			transitionProperty: 'scale',
			transitionDuration: '300ms',
			transitionTimingFunction: 'cubic-bezier(0.383, 0.042, 0.535, 0.168)',
		},
	},
	'2500': {
		'& [data-anim="clearance-box"]': {
			scale: '0.87',
			transitionProperty: 'scale',
			transitionDuration: '400ms',
			transitionTimingFunction: 'cubic-bezier(0.527, 0.364, 0.556, 0.843)',
		},
	},
	'2900': {
		'& [data-anim="clearance-box"]': {
			scale: '1',
			transitionProperty: 'scale',
			transitionDuration: '300ms',
			transitionTimingFunction: 'cubic-bezier(0.642, 0.232, 0.248, 0.371)',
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
	const [phases] = useAnimatedIconPlayback(ref, MOTION, { interruptible: { untilMs: 1700 } });
	const maskId = useSvgMaskId('ai-search-clearance-mask');
	const glyph = useMemo(() => getGlyph(maskId), [maskId]);

	return (
		<span
			css={[
				baseStyles.base,
				phases.lens !== undefined && lensStyles[phases.lens],
				phases.handle !== undefined && handleStyles[phases.handle],
				phases.sparkle !== undefined && sparkleStyles[phases.sparkle],
				phases.clearanceBox !== undefined && clearanceBoxStyles[phases.clearanceBox],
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
