import { type Hooks, type SnapshotTestOptions, snapshot } from '@af/visual-regression';

import {
	VrTooltipInForeignObject,
	VrTooltipOnSvgMark,
} from '../../../examples/vr-svg-trigger.vr.ap';

const lightModeVariant: SnapshotTestOptions<Hooks>['variants'] = [
	{
		environment: { colorScheme: 'light' },
		name: 'default',
	},
];

// Hover returns before the tooltip show delay ends. Wait for the tooltip before capture.
const tooltipVisible = { selector: { byRole: 'tooltip' }, state: 'visible' } as const;

// The `platform-dst-top-layer-tooltip` false variant is the legacy tooltip. It uses `Popper`, and
// `Popper` uses its top-layer adapter when `platform-dst-top-layer` is on. So each snapshot pins
// `platform-dst-top-layer` off. The top-layer tooltip does not read that gate.
const featureFlags = {
	'platform-dst-top-layer-tooltip': [true, false],
	'platform-dst-top-layer': false,
} as const;

// A trigger inside an `<svg>` is not a CSS anchor. The top-layer tooltip must sit on its trigger,
// as the legacy tooltip does, and not in the corner of the viewport.
snapshot(VrTooltipOnSvgMark, {
	description: 'tooltip on an svg mark',
	states: [{ selector: { byTestId: 'mark' }, state: 'hovered' }, tooltipVisible],
	drawsOutsideBounds: true,
	variants: lightModeVariant,
	featureFlags,
});

snapshot(VrTooltipInForeignObject, {
	description: 'tooltip on a trigger in a foreignObject',
	states: [{ selector: { byTestId: 'trigger' }, state: 'hovered' }, tooltipVisible],
	drawsOutsideBounds: true,
	variants: lightModeVariant,
	featureFlags,
});
