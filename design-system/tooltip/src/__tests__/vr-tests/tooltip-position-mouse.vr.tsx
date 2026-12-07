import { type Hooks, type SnapshotTestOptions, snapshot } from '@af/visual-regression';

import TooltipPositionMouseExample from '../../../examples/position-mouse.vr.ap';
import TooltipPosition from '../../../examples/position.vr.ap';
import VrPositionMouseAllExample from '../../../examples/vr-position-mouse-all.vr.ap';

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
snapshot(TooltipPosition, {
	description: 'tooltip with dynamic mouse position',
	states: [
		{
			selector: {
				byRole: 'button',
			},
			state: 'hovered',
		},
		tooltipVisible,
	],
	drawsOutsideBounds: true,
	featureFlags: {
		'platform-dst-top-layer-tooltip': [true, false],
		'platform-dst-top-layer': false,
	},
});

snapshot(TooltipPositionMouseExample, {
	description: 'tooltip with dynamic mouse X position but target Y position',
	states: [
		{
			selector: {
				byTestId: 'trigger-mouse-x',
			},
			state: 'hovered',
		},
		tooltipVisible,
	],
	drawsOutsideBounds: true,
	featureFlags: {
		'platform-dst-top-layer-tooltip': [true, false],
		'platform-dst-top-layer': false,
	},
});

snapshot(TooltipPositionMouseExample, {
	description: 'tooltip with dynamic mouse Y position but target X position',
	states: [
		{
			selector: {
				byTestId: 'trigger-mouse-y',
			},
			state: 'hovered',
		},
		tooltipVisible,
	],
	drawsOutsideBounds: true,
	featureFlags: {
		'platform-dst-top-layer-tooltip': [true, false],
		'platform-dst-top-layer': false,
	},
});

snapshot(TooltipPosition, {
	description: 'tooltip with dynamic mouse position (focused)',
	states: [
		{
			selector: {
				byRole: 'button',
			},
			state: 'focused',
		},
	],
	drawsOutsideBounds: true,
	featureFlags: {
		'platform-dst-top-layer-tooltip': [true, false],
		'platform-dst-top-layer': false,
	},
});

snapshot(TooltipPositionMouseExample, {
	description: 'tooltip with dynamic mouse X position but target Y position (focused)',
	states: [
		{
			selector: {
				byTestId: 'trigger-mouse-x',
			},
			state: 'focused',
		},
	],
	drawsOutsideBounds: true,
	featureFlags: {
		'platform-dst-top-layer-tooltip': [true, false],
		'platform-dst-top-layer': false,
	},
});

snapshot(TooltipPositionMouseExample, {
	description: 'tooltip with dynamic mouse Y position but target X position (focused)',
	states: [
		{
			selector: {
				byTestId: 'trigger-mouse-y',
			},
			state: 'focused',
		},
	],
	drawsOutsideBounds: true,
	featureFlags: {
		'platform-dst-top-layer-tooltip': [true, false],
		'platform-dst-top-layer': false,
	},
});

/**
 * VR tests for `position="mouse"` with every `mousePosition` permutation.
 * These validate positioning logic in the `computeMouseTooltipPosition` function.
 */
snapshot(VrPositionMouseAllExample, {
	description: 'tooltip position=mouse mousePosition=right-start',
	states: [
		{ selector: { byTestId: 'trigger-mouse-right-start' }, state: 'hovered' },
		tooltipVisible,
	],
	drawsOutsideBounds: true,
	variants: lightModeVariant,
	featureFlags: {
		'platform-dst-top-layer-tooltip': [true, false],
		'platform-dst-top-layer': false,
	},
});

snapshot(VrPositionMouseAllExample, {
	description: 'tooltip position=mouse mousePosition=right',
	states: [{ selector: { byTestId: 'trigger-mouse-right' }, state: 'hovered' }, tooltipVisible],
	drawsOutsideBounds: true,
	variants: lightModeVariant,
	featureFlags: {
		'platform-dst-top-layer-tooltip': [true, false],
		'platform-dst-top-layer': false,
	},
});

snapshot(VrPositionMouseAllExample, {
	description: 'tooltip position=mouse mousePosition=right-end',
	states: [{ selector: { byTestId: 'trigger-mouse-right-end' }, state: 'hovered' }, tooltipVisible],
	drawsOutsideBounds: true,
	variants: lightModeVariant,
	featureFlags: {
		'platform-dst-top-layer-tooltip': [true, false],
		'platform-dst-top-layer': false,
	},
});

snapshot(VrPositionMouseAllExample, {
	description: 'tooltip position=mouse mousePosition=left-start',
	states: [
		{ selector: { byTestId: 'trigger-mouse-left-start' }, state: 'hovered' },
		tooltipVisible,
	],
	drawsOutsideBounds: true,
	variants: lightModeVariant,
	featureFlags: {
		'platform-dst-top-layer-tooltip': [true, false],
		'platform-dst-top-layer': false,
	},
});

snapshot(VrPositionMouseAllExample, {
	description: 'tooltip position=mouse mousePosition=left',
	states: [{ selector: { byTestId: 'trigger-mouse-left' }, state: 'hovered' }, tooltipVisible],
	drawsOutsideBounds: true,
	variants: lightModeVariant,
	featureFlags: {
		'platform-dst-top-layer-tooltip': [true, false],
		'platform-dst-top-layer': false,
	},
});

snapshot(VrPositionMouseAllExample, {
	description: 'tooltip position=mouse mousePosition=left-end',
	states: [{ selector: { byTestId: 'trigger-mouse-left-end' }, state: 'hovered' }, tooltipVisible],
	drawsOutsideBounds: true,
	variants: lightModeVariant,
	featureFlags: {
		'platform-dst-top-layer-tooltip': [true, false],
		'platform-dst-top-layer': false,
	},
});

snapshot(VrPositionMouseAllExample, {
	description: 'tooltip position=mouse mousePosition=top-start',
	states: [{ selector: { byTestId: 'trigger-mouse-top-start' }, state: 'hovered' }, tooltipVisible],
	drawsOutsideBounds: true,
	variants: lightModeVariant,
	featureFlags: {
		'platform-dst-top-layer-tooltip': [true, false],
		'platform-dst-top-layer': false,
	},
});

snapshot(VrPositionMouseAllExample, {
	description: 'tooltip position=mouse mousePosition=top',
	states: [{ selector: { byTestId: 'trigger-mouse-top' }, state: 'hovered' }, tooltipVisible],
	drawsOutsideBounds: true,
	variants: lightModeVariant,
	featureFlags: {
		'platform-dst-top-layer-tooltip': [true, false],
		'platform-dst-top-layer': false,
	},
});

snapshot(VrPositionMouseAllExample, {
	description: 'tooltip position=mouse mousePosition=top-end',
	states: [{ selector: { byTestId: 'trigger-mouse-top-end' }, state: 'hovered' }, tooltipVisible],
	drawsOutsideBounds: true,
	variants: lightModeVariant,
	featureFlags: {
		'platform-dst-top-layer-tooltip': [true, false],
		'platform-dst-top-layer': false,
	},
});

snapshot(VrPositionMouseAllExample, {
	description: 'tooltip position=mouse mousePosition=bottom-start',
	states: [
		{ selector: { byTestId: 'trigger-mouse-bottom-start' }, state: 'hovered' },
		tooltipVisible,
	],
	drawsOutsideBounds: true,
	variants: lightModeVariant,
	featureFlags: {
		'platform-dst-top-layer-tooltip': [true, false],
		'platform-dst-top-layer': false,
	},
});

snapshot(VrPositionMouseAllExample, {
	description: 'tooltip position=mouse mousePosition=bottom',
	states: [{ selector: { byTestId: 'trigger-mouse-bottom' }, state: 'hovered' }, tooltipVisible],
	drawsOutsideBounds: true,
	variants: lightModeVariant,
	featureFlags: {
		'platform-dst-top-layer-tooltip': [true, false],
		'platform-dst-top-layer': false,
	},
});

snapshot(VrPositionMouseAllExample, {
	description: 'tooltip position=mouse mousePosition=bottom-end',
	states: [
		{ selector: { byTestId: 'trigger-mouse-bottom-end' }, state: 'hovered' },
		tooltipVisible,
	],
	drawsOutsideBounds: true,
	variants: lightModeVariant,
	featureFlags: {
		'platform-dst-top-layer-tooltip': [true, false],
		'platform-dst-top-layer': false,
	},
});
