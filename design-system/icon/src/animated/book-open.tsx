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

// Motion: each track follows the schema's timing and spans 2091ms. All start together from a single ref and share
// one clock. A phase is named after the schema keyframe (`at`, in ms) at which something starts to move, or a value
// arrives at once, and lasts until the next such moment. A hold has no phase of its own: the style of the phase
// before it stays applied.
//
// Parts that move alike share a track and are styled through one selector list: the shade and the leaf of a page.
// A page's skew and flip drive the same elements, and only one `transition-property` declaration can win on an
// element, so each page track carries both: its phases are the flip's (jump, first half, second half, snap) and the
// skew's (start and end), and every entry says where both are. The leaf lines add their opacity, and are a track of
// their own.
//
//   book    '0' squash to (1.05, 0.92)  0-112    '112' up 1px, stretch to (0.97, 1.06)  112-432
//           '432' settle to scale 1  432-1655    '1655' down 1px, squash to (1.05, 0.93)  1655-1911
//           '1911' settle to scale 1  1911-2091
//   halfLeft, halfRight
//           '0' hold  0-112    '112' skew -8 / +8deg in 320ms  112-1655    '1655' back to 0 in 256ms  1655-2091
//   page0..2, lines0..2
//           skew 8deg in 320ms from 112 and back to 0 in 256ms from 1655, and the flip: scale (0, 1) at rest, a
//           jump to (-1, 1) at 284 / 694 / 1103, a flip through (0, 1.14) to (1, 1) in two halves of 256ms
//           (304-560, 714-970, 1123-1379 and then to 816, 1226, 1635), a snap back to (0, 1) at 2050. The jump
//           comes 20ms before the flip, as the schema's leaves have it; the shades, which are mask shapes, jump at
//           the flip's own start in the schema, which one transition cannot do, so they follow their leaf. The
//           shades snap away at 2060 and the last page at 2085 in the schema; here all three pages snap at 2050,
//           up to 35ms earlier, when the pages look like the halves. The leaf lines switch their opacity on as
//           the flip reaches its middle and off at the snap.
//
// Interruption: interruptible until 970ms (`interruptible: { untilMs: 970 }`). From 970ms, when the second page has
// started to open, the rest of the motion plays out, even if the pointer leaves.
//
// Exit: none defined by the schema, so it follows the design's recording (measured frame by frame): the pointer
// leaving at 0.89s, the pages flip back in about 0.2s and then the book lands, about 0.2s more. The pages flip back
// the way they came: page 0, once it is opening or open, turns over again to (-1, 1), where it lands on the left
// page and disappears, in 200ms (its leaf lines turn edge-on and vanish in 100ms), and a page that was only in the
// first half of its flip (page 0 at 304-560, page 1 at 714-970) goes back to (-1, 1) from where it is, in at most
// 100ms. `lastMotionPhases` says which phase each page was interrupted in. A page that has not started flipping has
// nothing to reverse. Page 2 starts at 1103ms, after the limit, so it needs no reverse. A page disappears from
// (-1, 1) through `visibility`, delayed until the transition ends, instead of snapping. The book is an exit of its
// own (`EXIT`): it keeps what it was doing for 200ms, then does the schema's landing (down 1px with a squash, 140ms)
// and settle (50ms), about 2.5 times faster than in the motion. The halves and the skews glide back to rest over
// 250ms (the base styles' transitions).
const MOTION = {
	book: [
		{ phase: '0', durationMs: 112 },
		{ phase: '112', durationMs: 320 },
		{ phase: '432', durationMs: 1223 },
		{ phase: '1655', durationMs: 256 },
		{ phase: '1911', durationMs: 180 },
	],
	halfLeft: [
		{ phase: '0', durationMs: 112 },
		{ phase: '112', durationMs: 1543 },
		{ phase: '1655', durationMs: 436 },
	],
	halfRight: [
		{ phase: '0', durationMs: 112 },
		{ phase: '112', durationMs: 1543 },
		{ phase: '1655', durationMs: 436 },
	],
	page0: [
		{ phase: '0', durationMs: 112 },
		{ phase: '112', durationMs: 172 },
		{ phase: '284', durationMs: 20 },
		{ phase: '304', durationMs: 256 },
		{ phase: '560', durationMs: 1095 },
		{ phase: '1655', durationMs: 395 },
		{ phase: '2050', durationMs: 41 },
	],
	lines0: [
		{ phase: '0', durationMs: 112 },
		{ phase: '112', durationMs: 172 },
		{ phase: '284', durationMs: 20 },
		{ phase: '304', durationMs: 256 },
		{ phase: '560', durationMs: 1095 },
		{ phase: '1655', durationMs: 395 },
		{ phase: '2050', durationMs: 41 },
	],
	page1: [
		{ phase: '0', durationMs: 112 },
		{ phase: '112', durationMs: 582 },
		{ phase: '694', durationMs: 20 },
		{ phase: '714', durationMs: 256 },
		{ phase: '970', durationMs: 685 },
		{ phase: '1655', durationMs: 395 },
		{ phase: '2050', durationMs: 41 },
	],
	lines1: [
		{ phase: '0', durationMs: 112 },
		{ phase: '112', durationMs: 582 },
		{ phase: '694', durationMs: 20 },
		{ phase: '714', durationMs: 256 },
		{ phase: '970', durationMs: 685 },
		{ phase: '1655', durationMs: 395 },
		{ phase: '2050', durationMs: 41 },
	],
	page2: [
		{ phase: '0', durationMs: 112 },
		{ phase: '112', durationMs: 991 },
		{ phase: '1103', durationMs: 20 },
		{ phase: '1123', durationMs: 256 },
		{ phase: '1379', durationMs: 276 },
		{ phase: '1655', durationMs: 395 },
		{ phase: '2050', durationMs: 41 },
	],
	lines2: [
		{ phase: '0', durationMs: 112 },
		{ phase: '112', durationMs: 991 },
		{ phase: '1103', durationMs: 20 },
		{ phase: '1123', durationMs: 256 },
		{ phase: '1379', durationMs: 276 },
		{ phase: '1655', durationMs: 395 },
		{ phase: '2050', durationMs: 41 },
	],
} as const;

// The book lands after the pages have flipped back: 200ms of waiting, then the schema's landing (down 1px with a
// squash) and settle, at about 2.5 times the speed.
const EXIT = {
	book: [
		{ phase: 'exit-0', durationMs: 200 },
		{ phase: 'exit-200', durationMs: 140 },
		{ phase: 'exit-340', durationMs: 50 },
	],
} as const;

const baseStyles = cssMap({
	base: {
		'& [data-anim="book"]': {
			translate: '0px 0px',
			scale: '1 1',
			transitionProperty: 'translate, scale',
			transitionDuration: '250ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
		'& [data-anim="half-left"]': {
			transform: 'skewY(0deg)',
			transitionProperty: 'transform',
			transitionDuration: '250ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
		'& [data-anim="half-right"]': {
			transform: 'skewY(0deg)',
			transitionProperty: 'transform',
			transitionDuration: '250ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
		'& [data-anim="shade-0"], & [data-anim="leaf-0"]': {
			scale: '0 1',
			transform: 'skewY(0deg)',
			transitionProperty: 'transform',
			transitionDuration: '250ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
		'& [data-anim="leaf-lines-0"]': {
			scale: '0 1',
			transform: 'skewY(0deg)',
			opacity: '0',
			transitionProperty: 'transform',
			transitionDuration: '250ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
		'& [data-anim="shade-1"], & [data-anim="leaf-1"]': {
			scale: '0 1',
			transform: 'skewY(0deg)',
			transitionProperty: 'transform',
			transitionDuration: '250ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
		'& [data-anim="leaf-lines-1"]': {
			scale: '0 1',
			transform: 'skewY(0deg)',
			opacity: '0',
			transitionProperty: 'transform',
			transitionDuration: '250ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
		'& [data-anim="shade-2"], & [data-anim="leaf-2"]': {
			scale: '0 1',
			transform: 'skewY(0deg)',
			transitionProperty: 'transform',
			transitionDuration: '250ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
		'& [data-anim="leaf-lines-2"]': {
			scale: '0 1',
			transform: 'skewY(0deg)',
			opacity: '0',
			transitionProperty: 'transform',
			transitionDuration: '250ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	page0Open: {
		'& [data-anim="shade-0"], & [data-anim="leaf-0"]': {
			scale: '-1 1',
			visibility: 'hidden',
			transitionProperty: 'scale, visibility, transform',
			transitionDuration: '200ms, 0ms, 250ms',
			transitionDelay: '0ms, 200ms, 0ms',
			transitionTimingFunction:
				'cubic-bezier(0.42, 0, 0.58, 1), linear, cubic-bezier(0.42, 0, 0.58, 1)',
		},
		'& [data-anim="leaf-lines-0"]': {
			scale: '0 1',
			opacity: '1',
			transitionProperty: 'scale, transform, opacity',
			transitionDuration: '100ms, 250ms, 0ms',
			transitionTimingFunction:
				'cubic-bezier(0.42, 0, 0.58, 1), cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
	page0First: {
		'& [data-anim="shade-0"], & [data-anim="leaf-0"]': {
			scale: '-1 1',
			visibility: 'hidden',
			transitionProperty: 'scale, visibility, transform',
			transitionDuration: '100ms, 0ms, 250ms',
			transitionDelay: '0ms, 100ms, 0ms',
			transitionTimingFunction:
				'cubic-bezier(0.42, 0, 0.58, 1), linear, cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	page1First: {
		'& [data-anim="shade-1"], & [data-anim="leaf-1"]': {
			scale: '-1 1',
			visibility: 'hidden',
			transitionProperty: 'scale, visibility, transform',
			transitionDuration: '100ms, 0ms, 250ms',
			transitionDelay: '0ms, 100ms, 0ms',
			transitionTimingFunction:
				'cubic-bezier(0.42, 0, 0.58, 1), linear, cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
});

const bookStyles = cssMap({
	'0': {
		'& [data-anim="book"]': {
			translate: '0px 0px',
			scale: '1.05 0.92',
			transitionProperty: 'translate, scale',
			transitionDuration: '0ms, 112ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'112': {
		'& [data-anim="book"]': {
			translate: '0px -1px',
			scale: '0.97 1.06',
			transitionProperty: 'translate, scale',
			transitionDuration: '320ms, 320ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1), cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'432': {
		'& [data-anim="book"]': {
			translate: '0px -1px',
			scale: '1 1',
			transitionProperty: 'translate, scale',
			transitionDuration: '0ms, 160ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'1655': {
		'& [data-anim="book"]': {
			translate: '0px 0px',
			scale: '1.05 0.93',
			transitionProperty: 'translate, scale',
			transitionDuration: '256ms, 256ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 1, 1), cubic-bezier(0.42, 0, 1, 1)',
		},
	},
	'1911': {
		'& [data-anim="book"]': {
			translate: '0px 0px',
			scale: '1 1',
			transitionProperty: 'translate, scale',
			transitionDuration: '0ms, 160ms',
			transitionTimingFunction: 'linear, cubic-bezier(0, 0, 0.58, 1)',
		},
	},
	'exit-200': {
		'& [data-anim="book"]': {
			translate: '0px 0px',
			scale: '1.05 0.93',
			transitionProperty: 'translate, scale',
			transitionDuration: '140ms, 140ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 1, 1), cubic-bezier(0.42, 0, 1, 1)',
		},
	},
	'exit-340': {
		'& [data-anim="book"]': {
			translate: '0px 0px',
			scale: '1 1',
			transitionProperty: 'translate, scale',
			transitionDuration: '0ms, 50ms',
			transitionTimingFunction: 'linear, cubic-bezier(0, 0, 0.58, 1)',
		},
	},
});

const halfLeftStyles = cssMap({
	'0': {
		'& [data-anim="half-left"]': {
			transform: 'skewY(0deg)',
			transitionProperty: 'transform',
			transitionDuration: '0ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'112': {
		'& [data-anim="half-left"]': {
			transform: 'skewY(-8deg)',
			transitionProperty: 'transform',
			transitionDuration: '320ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'1655': {
		'& [data-anim="half-left"]': {
			transform: 'skewY(0deg)',
			transitionProperty: 'transform',
			transitionDuration: '256ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
});

const halfRightStyles = cssMap({
	'0': {
		'& [data-anim="half-right"]': {
			transform: 'skewY(0deg)',
			transitionProperty: 'transform',
			transitionDuration: '0ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'112': {
		'& [data-anim="half-right"]': {
			transform: 'skewY(8deg)',
			transitionProperty: 'transform',
			transitionDuration: '320ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'1655': {
		'& [data-anim="half-right"]': {
			transform: 'skewY(0deg)',
			transitionProperty: 'transform',
			transitionDuration: '256ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
});

const page0Styles = cssMap({
	'0': {
		'& [data-anim="shade-0"], & [data-anim="leaf-0"]': {
			scale: '0 1',
			transform: 'skewY(0deg)',
			transitionProperty: 'scale, transform',
			transitionDuration: '0ms, 0ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'112': {
		'& [data-anim="shade-0"], & [data-anim="leaf-0"]': {
			scale: '0 1',
			transform: 'skewY(8deg)',
			transitionProperty: 'scale, transform',
			transitionDuration: '0ms, 320ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'284': {
		'& [data-anim="shade-0"], & [data-anim="leaf-0"]': {
			scale: '-1 1',
			transform: 'skewY(8deg)',
			transitionProperty: 'scale, transform',
			transitionDuration: '0ms, 320ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'304': {
		'& [data-anim="shade-0"], & [data-anim="leaf-0"]': {
			scale: '0 1.14',
			transform: 'skewY(8deg)',
			transitionProperty: 'scale, transform',
			transitionDuration: '256ms, 320ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 1, 1), cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'560': {
		'& [data-anim="shade-0"], & [data-anim="leaf-0"]': {
			scale: '1 1',
			transform: 'skewY(8deg)',
			transitionProperty: 'scale, transform',
			transitionDuration: '256ms, 0ms',
			transitionTimingFunction: 'cubic-bezier(0, 0, 0.58, 1), cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'1655': {
		'& [data-anim="shade-0"], & [data-anim="leaf-0"]': {
			scale: '1 1',
			transform: 'skewY(0deg)',
			transitionProperty: 'scale, transform',
			transitionDuration: '0ms, 256ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'2050': {
		'& [data-anim="shade-0"], & [data-anim="leaf-0"]': {
			scale: '0 1',
			transform: 'skewY(0deg)',
			transitionProperty: 'scale, transform',
			transitionDuration: '0ms, 0ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
});

const lines0Styles = cssMap({
	'0': {
		'& [data-anim="leaf-lines-0"]': {
			scale: '0 1',
			transform: 'skewY(0deg)',
			opacity: '0',
			transitionProperty: 'scale, transform, opacity',
			transitionDuration: '0ms, 0ms, 0ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
	'112': {
		'& [data-anim="leaf-lines-0"]': {
			scale: '0 1',
			transform: 'skewY(8deg)',
			opacity: '0',
			transitionProperty: 'scale, transform, opacity',
			transitionDuration: '0ms, 320ms, 0ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
	'284': {
		'& [data-anim="leaf-lines-0"]': {
			scale: '-1 1',
			transform: 'skewY(8deg)',
			opacity: '0',
			transitionProperty: 'scale, transform, opacity',
			transitionDuration: '0ms, 320ms, 0ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
	'304': {
		'& [data-anim="leaf-lines-0"]': {
			scale: '0 1.14',
			transform: 'skewY(8deg)',
			opacity: '0',
			transitionProperty: 'scale, transform, opacity',
			transitionDuration: '256ms, 320ms, 0ms',
			transitionTimingFunction:
				'cubic-bezier(0.42, 0, 1, 1), cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
	'560': {
		'& [data-anim="leaf-lines-0"]': {
			scale: '1 1',
			transform: 'skewY(8deg)',
			opacity: '1',
			transitionProperty: 'scale, transform, opacity',
			transitionDuration: '256ms, 0ms, 0ms',
			transitionTimingFunction:
				'cubic-bezier(0, 0, 0.58, 1), cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
	'1655': {
		'& [data-anim="leaf-lines-0"]': {
			scale: '1 1',
			transform: 'skewY(0deg)',
			opacity: '1',
			transitionProperty: 'scale, transform, opacity',
			transitionDuration: '0ms, 256ms, 0ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
	'2050': {
		'& [data-anim="leaf-lines-0"]': {
			scale: '0 1',
			transform: 'skewY(0deg)',
			opacity: '0',
			transitionProperty: 'scale, transform, opacity',
			transitionDuration: '0ms, 0ms, 0ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
});

const page1Styles = cssMap({
	'0': {
		'& [data-anim="shade-1"], & [data-anim="leaf-1"]': {
			scale: '0 1',
			transform: 'skewY(0deg)',
			transitionProperty: 'scale, transform',
			transitionDuration: '0ms, 0ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'112': {
		'& [data-anim="shade-1"], & [data-anim="leaf-1"]': {
			scale: '0 1',
			transform: 'skewY(8deg)',
			transitionProperty: 'scale, transform',
			transitionDuration: '0ms, 320ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'694': {
		'& [data-anim="shade-1"], & [data-anim="leaf-1"]': {
			scale: '-1 1',
			transform: 'skewY(8deg)',
			transitionProperty: 'scale, transform',
			transitionDuration: '0ms, 0ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'714': {
		'& [data-anim="shade-1"], & [data-anim="leaf-1"]': {
			scale: '0 1.14',
			transform: 'skewY(8deg)',
			transitionProperty: 'scale, transform',
			transitionDuration: '256ms, 0ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 1, 1), cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'970': {
		'& [data-anim="shade-1"], & [data-anim="leaf-1"]': {
			scale: '1 1',
			transform: 'skewY(8deg)',
			transitionProperty: 'scale, transform',
			transitionDuration: '256ms, 0ms',
			transitionTimingFunction: 'cubic-bezier(0, 0, 0.58, 1), cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'1655': {
		'& [data-anim="shade-1"], & [data-anim="leaf-1"]': {
			scale: '1 1',
			transform: 'skewY(0deg)',
			transitionProperty: 'scale, transform',
			transitionDuration: '0ms, 256ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'2050': {
		'& [data-anim="shade-1"], & [data-anim="leaf-1"]': {
			scale: '0 1',
			transform: 'skewY(0deg)',
			transitionProperty: 'scale, transform',
			transitionDuration: '0ms, 0ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
});

const lines1Styles = cssMap({
	'0': {
		'& [data-anim="leaf-lines-1"]': {
			scale: '0 1',
			transform: 'skewY(0deg)',
			opacity: '0',
			transitionProperty: 'scale, transform, opacity',
			transitionDuration: '0ms, 0ms, 0ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
	'112': {
		'& [data-anim="leaf-lines-1"]': {
			scale: '0 1',
			transform: 'skewY(8deg)',
			opacity: '0',
			transitionProperty: 'scale, transform, opacity',
			transitionDuration: '0ms, 320ms, 0ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
	'694': {
		'& [data-anim="leaf-lines-1"]': {
			scale: '-1 1',
			transform: 'skewY(8deg)',
			opacity: '0',
			transitionProperty: 'scale, transform, opacity',
			transitionDuration: '0ms, 0ms, 0ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
	'714': {
		'& [data-anim="leaf-lines-1"]': {
			scale: '0 1.14',
			transform: 'skewY(8deg)',
			opacity: '0',
			transitionProperty: 'scale, transform, opacity',
			transitionDuration: '256ms, 0ms, 0ms',
			transitionTimingFunction:
				'cubic-bezier(0.42, 0, 1, 1), cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
	'970': {
		'& [data-anim="leaf-lines-1"]': {
			scale: '1 1',
			transform: 'skewY(8deg)',
			opacity: '1',
			transitionProperty: 'scale, transform, opacity',
			transitionDuration: '256ms, 0ms, 0ms',
			transitionTimingFunction:
				'cubic-bezier(0, 0, 0.58, 1), cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
	'1655': {
		'& [data-anim="leaf-lines-1"]': {
			scale: '1 1',
			transform: 'skewY(0deg)',
			opacity: '1',
			transitionProperty: 'scale, transform, opacity',
			transitionDuration: '0ms, 256ms, 0ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
	'2050': {
		'& [data-anim="leaf-lines-1"]': {
			scale: '0 1',
			transform: 'skewY(0deg)',
			opacity: '0',
			transitionProperty: 'scale, transform, opacity',
			transitionDuration: '0ms, 0ms, 0ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
});

const page2Styles = cssMap({
	'0': {
		'& [data-anim="shade-2"], & [data-anim="leaf-2"]': {
			scale: '0 1',
			transform: 'skewY(0deg)',
			transitionProperty: 'scale, transform',
			transitionDuration: '0ms, 0ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'112': {
		'& [data-anim="shade-2"], & [data-anim="leaf-2"]': {
			scale: '0 1',
			transform: 'skewY(8deg)',
			transitionProperty: 'scale, transform',
			transitionDuration: '0ms, 320ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'1103': {
		'& [data-anim="shade-2"], & [data-anim="leaf-2"]': {
			scale: '-1 1',
			transform: 'skewY(8deg)',
			transitionProperty: 'scale, transform',
			transitionDuration: '0ms, 0ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'1123': {
		'& [data-anim="shade-2"], & [data-anim="leaf-2"]': {
			scale: '0 1.14',
			transform: 'skewY(8deg)',
			transitionProperty: 'scale, transform',
			transitionDuration: '256ms, 0ms',
			transitionTimingFunction: 'cubic-bezier(0.42, 0, 1, 1), cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'1379': {
		'& [data-anim="shade-2"], & [data-anim="leaf-2"]': {
			scale: '1 1',
			transform: 'skewY(8deg)',
			transitionProperty: 'scale, transform',
			transitionDuration: '256ms, 0ms',
			transitionTimingFunction: 'cubic-bezier(0, 0, 0.58, 1), cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'1655': {
		'& [data-anim="shade-2"], & [data-anim="leaf-2"]': {
			scale: '1 1',
			transform: 'skewY(0deg)',
			transitionProperty: 'scale, transform',
			transitionDuration: '0ms, 256ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
	'2050': {
		'& [data-anim="shade-2"], & [data-anim="leaf-2"]': {
			scale: '0 1',
			transform: 'skewY(0deg)',
			transitionProperty: 'scale, transform',
			transitionDuration: '0ms, 0ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1)',
		},
	},
});

const lines2Styles = cssMap({
	'0': {
		'& [data-anim="leaf-lines-2"]': {
			scale: '0 1',
			transform: 'skewY(0deg)',
			opacity: '0',
			transitionProperty: 'scale, transform, opacity',
			transitionDuration: '0ms, 0ms, 0ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
	'112': {
		'& [data-anim="leaf-lines-2"]': {
			scale: '0 1',
			transform: 'skewY(8deg)',
			opacity: '0',
			transitionProperty: 'scale, transform, opacity',
			transitionDuration: '0ms, 320ms, 0ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
	'1103': {
		'& [data-anim="leaf-lines-2"]': {
			scale: '-1 1',
			transform: 'skewY(8deg)',
			opacity: '0',
			transitionProperty: 'scale, transform, opacity',
			transitionDuration: '0ms, 0ms, 0ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
	'1123': {
		'& [data-anim="leaf-lines-2"]': {
			scale: '0 1.14',
			transform: 'skewY(8deg)',
			opacity: '0',
			transitionProperty: 'scale, transform, opacity',
			transitionDuration: '256ms, 0ms, 0ms',
			transitionTimingFunction:
				'cubic-bezier(0.42, 0, 1, 1), cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
	'1379': {
		'& [data-anim="leaf-lines-2"]': {
			scale: '1 1',
			transform: 'skewY(8deg)',
			opacity: '1',
			transitionProperty: 'scale, transform, opacity',
			transitionDuration: '256ms, 0ms, 0ms',
			transitionTimingFunction:
				'cubic-bezier(0, 0, 0.58, 1), cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
	'1655': {
		'& [data-anim="leaf-lines-2"]': {
			scale: '1 1',
			transform: 'skewY(0deg)',
			opacity: '1',
			transitionProperty: 'scale, transform, opacity',
			transitionDuration: '0ms, 256ms, 0ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
	'2050': {
		'& [data-anim="leaf-lines-2"]': {
			scale: '0 1',
			transform: 'skewY(0deg)',
			opacity: '0',
			transitionProperty: 'scale, transform, opacity',
			transitionDuration: '0ms, 0ms, 0ms',
			transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1), linear',
		},
	},
});

const getGlyph = (maskId0: string, maskId1: string, maskId2: string) => `
<defs>
<mask id="${maskId0}" maskUnits="userSpaceOnUse" x="-4" y="-4" width="24" height="24">
<rect x="-4" y="-4" width="24" height="24" fill="white"/>
<path d="M8 2.333A3.87 3.87 0 0 1 11.125.75h3.501C15.387.75 16 1.367 16 2.125v10.25c0 .76-.616 1.375-1.375 1.375H8z" fill="black" stroke-linecap="butt" stroke-linejoin="round" data-anim="shade-0" style="transform-origin: 8px 13.75px;"/>
<path d="M8 2.333A3.87 3.87 0 0 1 11.125.75h3.501C15.387.75 16 1.367 16 2.125v10.25c0 .76-.616 1.375-1.375 1.375H8z" fill="black" stroke-linecap="butt" stroke-linejoin="round" data-anim="shade-1" style="transform-origin: 8px 13.75px;"/>
<path d="M8 2.333A3.87 3.87 0 0 1 11.125.75h3.501C15.387.75 16 1.367 16 2.125v10.25c0 .76-.616 1.375-1.375 1.375H8z" fill="black" stroke-linecap="butt" stroke-linejoin="round" data-anim="shade-2" style="transform-origin: 8px 13.75px;"/>
</mask>
<mask id="${maskId1}" maskUnits="userSpaceOnUse" x="-4" y="-4" width="24" height="24">
<rect x="-4" y="-4" width="24" height="24" fill="white"/>
<path d="M8 2.333A3.87 3.87 0 0 1 11.125.75h3.501C15.387.75 16 1.367 16 2.125v10.25c0 .76-.616 1.375-1.375 1.375H8z" fill="black" stroke-linecap="butt" stroke-linejoin="round" data-anim="shade-1" style="transform-origin: 8px 13.75px;"/>
<path d="M8 2.333A3.87 3.87 0 0 1 11.125.75h3.501C15.387.75 16 1.367 16 2.125v10.25c0 .76-.616 1.375-1.375 1.375H8z" fill="black" stroke-linecap="butt" stroke-linejoin="round" data-anim="shade-2" style="transform-origin: 8px 13.75px;"/>
</mask>
<mask id="${maskId2}" maskUnits="userSpaceOnUse" x="-4" y="-4" width="24" height="24">
<rect x="-4" y="-4" width="24" height="24" fill="white"/>
<path d="M8 2.333A3.87 3.87 0 0 1 11.125.75h3.501C15.387.75 16 1.367 16 2.125v10.25c0 .76-.616 1.375-1.375 1.375H8z" fill="black" stroke-linecap="butt" stroke-linejoin="round" data-anim="shade-2" style="transform-origin: 8px 13.75px;"/>
</mask>
</defs>
<g data-anim="book" style="transform-origin: 8px 15.25px;">
<path d="M7.25 13.5h1.5v1.75h-1.5z" fill="currentColor"/>
<g mask="url(#${maskId0})">
<g data-anim="half-left" style="transform-origin: 8px 13.75px;">
<path d="M8 2.333A3.87 3.87 0 0 0 4.875.75H1.375C.615.75 0 1.366 0 2.125v10.25c0 .759.615 1.375 1.375 1.375H8zM7.25 12.25V4.625A2.375 2.375 0 0 0 4.875 2.25H1.5v10z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"/>
<path d="M7.85 2.6h.3v11.15h-.3z" fill="currentColor"/>
</g>
</g>
<g mask="url(#${maskId0})">
<g data-anim="half-right" style="transform-origin: 8px 13.75px;">
<path d="M8 2.333A3.87 3.87 0 0 1 11.125.75h3.501C15.387.75 16 1.367 16 2.125v10.25c0 .76-.616 1.375-1.375 1.375H8zM14.5 2.25v10H8.75V4.625a2.375 2.375 0 0 1 2.375-2.375z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"/>
<path d="M7.85 2.6h.3v11.15h-.3z" fill="currentColor"/>
<path d="M13.25 4.25H10.5v1.5h2.75zM13.25 6.75H10.5v1.5h2.75z" fill="currentColor"/>
</g>
</g>
<g mask="url(#${maskId1})">
<g data-anim="leaf-0" style="transform-origin: 8px 13.75px;">
<path d="M8 2.333A3.87 3.87 0 0 1 11.125.75h3.501C15.387.75 16 1.367 16 2.125v10.25c0 .76-.616 1.375-1.375 1.375H8zM14.5 2.25v10H8.75V4.625a2.375 2.375 0 0 1 2.375-2.375z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"/>
<path d="M7.85 2.6h.3v11.15h-.3z" fill="currentColor"/>
</g>
</g>
<g mask="url(#${maskId1})">
<path d="M13.25 4.25H10.5v1.5h2.75zM13.25 6.75H10.5v1.5h2.75z" fill="currentColor" data-anim="leaf-lines-0" style="transform-origin: 8px 13.75px;"/>
</g>
<g mask="url(#${maskId2})">
<g data-anim="leaf-1" style="transform-origin: 8px 13.75px;">
<path d="M8 2.333A3.87 3.87 0 0 1 11.125.75h3.501C15.387.75 16 1.367 16 2.125v10.25c0 .76-.616 1.375-1.375 1.375H8zM14.5 2.25v10H8.75V4.625a2.375 2.375 0 0 1 2.375-2.375z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"/>
<path d="M7.85 2.6h.3v11.15h-.3z" fill="currentColor"/>
</g>
</g>
<g mask="url(#${maskId2})">
<path d="M13.25 4.25H10.5v1.5h2.75zM13.25 6.75H10.5v1.5h2.75z" fill="currentColor" data-anim="leaf-lines-1" style="transform-origin: 8px 13.75px;"/>
</g>
<g data-anim="leaf-2" style="transform-origin: 8px 13.75px;">
<path d="M8 2.333A3.87 3.87 0 0 1 11.125.75h3.501C15.387.75 16 1.367 16 2.125v10.25c0 .76-.616 1.375-1.375 1.375H8zM14.5 2.25v10H8.75V4.625a2.375 2.375 0 0 1 2.375-2.375z" fill="currentColor" fill-rule="evenodd" clip-rule="evenodd"/>
<path d="M7.85 2.6h.3v11.15h-.3z" fill="currentColor"/>
</g>
<path d="M13.25 4.25H10.5v1.5h2.75zM13.25 6.75H10.5v1.5h2.75z" fill="currentColor" data-anim="leaf-lines-2" style="transform-origin: 8px 13.75px;"/>
</g>
`;

/**
 * Animated book open icon: the book bounces and its pages turn one after another.
 */
const BookOpenAnimatedIcon: ForwardRefExoticComponent<
	AnimatedIconProps & RefAttributes<AnimatedIconRef>
> = forwardRef<AnimatedIconRef, AnimatedIconProps>(function BookOpenAnimatedIcon(props, ref) {
	const [phases, lastMotionPhases] = useAnimatedIconPlayback(ref, MOTION, {
		interruptible: { untilMs: 970 },
		exit: EXIT,
	});
	const maskId0 = useSvgMaskId('book-open-under');
	const maskId1 = useSvgMaskId('book-open-over-0');
	const maskId2 = useSvgMaskId('book-open-over-1');
	const glyph = useMemo(() => getGlyph(maskId0, maskId1, maskId2), [maskId0, maskId1, maskId2]);

	return (
		<span
			css={[
				baseStyles.base,
				phases.book === 'exit-0' &&
					lastMotionPhases.book !== undefined &&
					bookStyles[lastMotionPhases.book],
				phases.book !== undefined && phases.book !== 'exit-0' && bookStyles[phases.book],
				phases.halfLeft !== undefined && halfLeftStyles[phases.halfLeft],
				phases.halfRight !== undefined && halfRightStyles[phases.halfRight],
				phases.page0 !== undefined && page0Styles[phases.page0],
				phases.lines0 !== undefined && lines0Styles[phases.lines0],
				phases.page1 !== undefined && page1Styles[phases.page1],
				phases.lines1 !== undefined && lines1Styles[phases.lines1],
				phases.page2 !== undefined && page2Styles[phases.page2],
				phases.lines2 !== undefined && lines2Styles[phases.lines2],
				phases.page0 === undefined && lastMotionPhases.page0 === '304' && baseStyles.page0First,
				phases.page0 === undefined && lastMotionPhases.page0 === '560' && baseStyles.page0Open,
				phases.page1 === undefined && lastMotionPhases.page1 === '714' && baseStyles.page1First,
			]}
		>
			<Icon
				name="BookOpenIcon"
				dangerouslySetGlyph={glyph}
				isAnimatedIcon
				// eslint-disable-next-line @repo/internal/react/no-unsafe-spread-props
				{...props}
				size="medium"
			/>
		</span>
	);
});

BookOpenAnimatedIcon.displayName = 'BookOpenIcon';

export default BookOpenAnimatedIcon;
