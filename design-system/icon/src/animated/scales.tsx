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

// Motion: each part has its own track, named after the parts of the motion schema (`pan-left` is `panLeft` in
// code). All start together from a single ref, share one clock and span 1900ms. A phase is named after the schema
// keyframe (`at`, in ms) at which the part starts a swing, and lasts until the next one. Its style (in the part's
// map below) is where the part is at the end of the swing, reached by a transition with the schema's duration and
// ease; the 92ms hold that follows each swing needs no phase of its own, the swing's style stays applied. The beam
// rotates and the pans translate, each a single property, so they use `rotate` and `translate` directly.
//
// Exit: none. The motion is never interrupted, so there is nothing to return from.
//
// Interruption: not interruptible (`interruptible: false`). Once started the whole motion plays, even if the pointer
// leaves.
//
//   beam       '0' rotate to 24deg  0-380    '380' to -22deg  380-760    '760' to 18deg  760-1140
//              '1140' to -12deg  1140-1520    '1520' back to 0deg  1520-1900
//   pan-left   '0' hold  0-32    '32' to (-0.04, -1.81)  32-412    '412' to (0.68, 1.52)  412-792
//              '792' to (-0.1, -1.36)  792-1172    '1172' to (0.3, 0.86)  1172-1552    '1552' back to rest  1552-1900
//   pan-right  the same, mirrored: '32' to (0.04, 1.82), '412' to (-0.68, -1.52), '792' to (0.1, 1.36),
//              '1172' to (-0.3, -0.86), '1552' back to rest
const MOTION = {
	beam: [
		{ phase: '0', durationMs: 380 },
		{ phase: '380', durationMs: 380 },
		{ phase: '760', durationMs: 380 },
		{ phase: '1140', durationMs: 380 },
		{ phase: '1520', durationMs: 380 },
	],
	panLeft: [
		{ phase: '0', durationMs: 32 },
		{ phase: '32', durationMs: 380 },
		{ phase: '412', durationMs: 380 },
		{ phase: '792', durationMs: 380 },
		{ phase: '1172', durationMs: 380 },
		{ phase: '1552', durationMs: 348 },
	],
	panRight: [
		{ phase: '0', durationMs: 32 },
		{ phase: '32', durationMs: 380 },
		{ phase: '412', durationMs: 380 },
		{ phase: '792', durationMs: 380 },
		{ phase: '1172', durationMs: 380 },
		{ phase: '1552', durationMs: 348 },
	],
} as const;

const baseStyles = cssMap({
	base: {
		'& [data-anim="beam"]': {
			rotate: '0deg',
			transitionProperty: 'none',
		},
		'& [data-anim="pan-left"]': {
			translate: '0px 0px',
			transitionProperty: 'none',
		},
		'& [data-anim="pan-right"]': {
			translate: '0px 0px',
			transitionProperty: 'none',
		},
	},
});

const beamStyles = cssMap({
	'0': {
		'& [data-anim="beam"]': {
			rotate: '24deg',
			transitionProperty: 'rotate',
			transitionDuration: '288ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'380': {
		'& [data-anim="beam"]': {
			rotate: '-22deg',
			transitionProperty: 'rotate',
			transitionDuration: '288ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'760': {
		'& [data-anim="beam"]': {
			rotate: '18deg',
			transitionProperty: 'rotate',
			transitionDuration: '288ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'1140': {
		'& [data-anim="beam"]': {
			rotate: '-12deg',
			transitionProperty: 'rotate',
			transitionDuration: '288ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'1520': {
		'& [data-anim="beam"]': {
			rotate: '0deg',
			transitionProperty: 'rotate',
			transitionDuration: '288ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
});

const panLeftStyles = cssMap({
	'0': {
		'& [data-anim="pan-left"]': {
			translate: '0px 0px',
			transitionProperty: 'translate',
			transitionDuration: '0ms',
			transitionTimingFunction: 'linear',
		},
	},
	'32': {
		'& [data-anim="pan-left"]': {
			translate: '-0.04px -1.81px',
			transitionProperty: 'translate',
			transitionDuration: '288ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'412': {
		'& [data-anim="pan-left"]': {
			translate: '0.68px 1.52px',
			transitionProperty: 'translate',
			transitionDuration: '288ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'792': {
		'& [data-anim="pan-left"]': {
			translate: '-0.1px -1.36px',
			transitionProperty: 'translate',
			transitionDuration: '288ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'1172': {
		'& [data-anim="pan-left"]': {
			translate: '0.3px 0.86px',
			transitionProperty: 'translate',
			transitionDuration: '288ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'1552': {
		'& [data-anim="pan-left"]': {
			translate: '0px 0px',
			transitionProperty: 'translate',
			transitionDuration: '288ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
});

const panRightStyles = cssMap({
	'0': {
		'& [data-anim="pan-right"]': {
			translate: '0px 0px',
			transitionProperty: 'translate',
			transitionDuration: '0ms',
			transitionTimingFunction: 'linear',
		},
	},
	'32': {
		'& [data-anim="pan-right"]': {
			translate: '0.04px 1.82px',
			transitionProperty: 'translate',
			transitionDuration: '288ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'412': {
		'& [data-anim="pan-right"]': {
			translate: '-0.68px -1.52px',
			transitionProperty: 'translate',
			transitionDuration: '288ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'792': {
		'& [data-anim="pan-right"]': {
			translate: '0.1px 1.36px',
			transitionProperty: 'translate',
			transitionDuration: '288ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'1172': {
		'& [data-anim="pan-right"]': {
			translate: '-0.3px -0.86px',
			transitionProperty: 'translate',
			transitionDuration: '288ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'1552': {
		'& [data-anim="pan-right"]': {
			translate: '0px 0px',
			transitionProperty: 'translate',
			transitionDuration: '288ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
});

const glyph = `
<path d="M7.25 1h1.5v3.2h-1.5z" fill="currentColor"/>
<path d="M3.579 4.27L12.079 2.27A.75.75 0 0 1 12.423 3.73L3.923 5.73A.75.75 0 0 1 3.579 4.27z" fill="currentColor" data-anim="beam" style="transform-origin: 8px 4px;"/>
<path d="M3.074 4.675l-3 6.25A.75.75 0 0 0 0 11.25a3.75 3.75 0 1 0 7.5 0 .75.75 0 0 0-.074-.324L4.427 4.674A.75.75 0 0 0 3.074 4.675zM3.751 6.732L1.94 10.5h3.617zM5.872 12H1.628a2.25 2.25 0 0 0 4.244 0" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd" data-anim="pan-left"/>
<path d="M11.575 2.676L8.574 8.925a.75.75 0 0 0-.074.325 3.75 3.75 0 1 0 7.5 0 .75.75 0 0 0-.074-.325l-3-6.25A.75.75 0 0 0 11.575 2.676zM12.251 4.736L10.443 8.5h3.615zM14.372 10h-4.244a2.251 2.251 0 0 0 4.244 0" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd" data-anim="pan-right"/>
`;

/**
 * Animated scales icon: the beam rocks while the two pans rise and fall in opposition.
 */
const ScalesAnimatedIcon: ForwardRefExoticComponent<
	AnimatedIconProps & RefAttributes<AnimatedIconRef>
> = forwardRef<AnimatedIconRef, AnimatedIconProps>(function ScalesAnimatedIcon(props, ref) {
	const [phases] = useAnimatedIconPlayback(ref, MOTION, { interruptible: false });

	return (
		<span
			css={[
				baseStyles.base,
				phases.beam !== undefined && beamStyles[phases.beam],
				phases.panLeft !== undefined && panLeftStyles[phases.panLeft],
				phases.panRight !== undefined && panRightStyles[phases.panRight],
			]}
		>
			<Icon
				name="ScalesIcon"
				dangerouslySetGlyph={glyph}
				isAnimatedIcon
				// eslint-disable-next-line @repo/internal/react/no-unsafe-spread-props
				{...props}
				size="medium"
			/>
		</span>
	);
});

ScalesAnimatedIcon.displayName = 'ScalesIcon';

export default ScalesAnimatedIcon;
