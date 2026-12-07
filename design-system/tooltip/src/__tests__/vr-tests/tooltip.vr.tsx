import { type Hooks, type SnapshotTestOptions, snapshot } from '@af/visual-regression';

import TooltipCustom from '../../../examples/component-prop.vr.ap';
import TooltipBasic from '../../../examples/default-tooltip.vr.ap';
import KeyboardShortcutGlobalStylesExample from '../../../examples/keyboard-shortcut-global-styles.vr.ap';
import KeyboardShortcutsExample from '../../../examples/keyboard-shortcut.vr.ap';
import TooltipTruncateExample from '../../../examples/truncate.vr.ap';
import VrPositionAllExample from '../../../examples/vr-position-all.vr.ap';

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
snapshot(TooltipBasic, {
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
	variants: lightModeVariant,
	featureFlags: {
		'platform-component-visual-refresh': true,
		'platform-dst-top-layer-tooltip': [true, false],
		'platform-dst-top-layer': false,
	},
});

snapshot(TooltipCustom, {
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
	variants: lightModeVariant,
	featureFlags: {
		'platform-component-visual-refresh': true,
		'platform-dst-top-layer-tooltip': [true, false],
		'platform-dst-top-layer': false,
	},
});

// While we intend on removing the `truncate` prop in the future, we still need a VR test for it to prevent regressions.
snapshot(TooltipTruncateExample, {
	description: 'tooltip with truncate',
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
	variants: lightModeVariant,
	featureFlags: {
		'platform-component-visual-refresh': true,
		'platform-dst-top-layer-tooltip': [true, false],
		'platform-dst-top-layer': false,
	},
});

snapshot(KeyboardShortcutsExample, {
	description: 'tooltip with keyboard shortcut - short, single key',
	states: [
		{
			selector: {
				byRole: 'button',
				options: {
					name: 'Short with single key',
				},
			},
			state: 'hovered',
		},
		tooltipVisible,
	],
	drawsOutsideBounds: true,
	variants: lightModeVariant,
	featureFlags: {
		'platform-component-visual-refresh': true,
		'platform-dst-top-layer-tooltip': [true, false],
		'platform-dst-top-layer': false,
	},
});

snapshot(KeyboardShortcutsExample, {
	description: 'tooltip with keyboard shortcut - short, multiple keys',
	states: [
		{
			selector: {
				byRole: 'button',
				options: {
					name: 'Short with multiple keys',
				},
			},
			state: 'hovered',
		},
		tooltipVisible,
	],
	drawsOutsideBounds: true,
	variants: lightModeVariant,
	featureFlags: {
		'platform-component-visual-refresh': true,
		'platform-dst-top-layer-tooltip': [true, false],
		'platform-dst-top-layer': false,
	},
});

snapshot(KeyboardShortcutsExample, {
	description: 'tooltip with keyboard shortcut - long content',
	states: [
		{
			selector: {
				byRole: 'button',
				options: {
					name: 'Long content',
				},
			},
			state: 'hovered',
		},
		tooltipVisible,
	],
	drawsOutsideBounds: true,
	variants: lightModeVariant,
	featureFlags: {
		'platform-component-visual-refresh': true,
		'platform-dst-top-layer-tooltip': [true, false],
		'platform-dst-top-layer': false,
	},
});

snapshot(KeyboardShortcutGlobalStylesExample, {
	description: 'tooltip with keyboard shortcut - protect against global styles',
	states: [
		{
			selector: {
				byRole: 'button',
				options: {
					name: 'Hover over me',
				},
			},
			state: 'hovered',
		},
		tooltipVisible,
	],
	drawsOutsideBounds: true,
	variants: lightModeVariant,
	featureFlags: {
		'platform-component-visual-refresh': true,
		'platform-dst-top-layer-tooltip': [true, false],
		'platform-dst-top-layer': false,
	},
});

snapshot(VrPositionAllExample, {
	description: 'tooltip position top',
	states: [
		{
			selector: {
				byTestId: 'trigger-top',
			},
			state: 'hovered',
		},
		tooltipVisible,
	],
	drawsOutsideBounds: true,
	variants: lightModeVariant,
	featureFlags: {
		'platform-dst-top-layer-tooltip': [true, false],
		'platform-dst-top-layer': false,
	},
});

snapshot(VrPositionAllExample, {
	description: 'tooltip position right',
	states: [
		{
			selector: {
				byTestId: 'trigger-right',
			},
			state: 'hovered',
		},
		tooltipVisible,
	],
	drawsOutsideBounds: true,
	variants: lightModeVariant,
	featureFlags: {
		'platform-dst-top-layer-tooltip': [true, false],
		'platform-dst-top-layer': false,
	},
});

snapshot(VrPositionAllExample, {
	description: 'tooltip position bottom',
	states: [
		{
			selector: {
				byTestId: 'trigger-bottom',
			},
			state: 'hovered',
		},
		tooltipVisible,
	],
	drawsOutsideBounds: true,
	variants: lightModeVariant,
	featureFlags: {
		'platform-dst-top-layer-tooltip': [true, false],
		'platform-dst-top-layer': false,
	},
});

snapshot(VrPositionAllExample, {
	description: 'tooltip position left',
	states: [
		{
			selector: {
				byTestId: 'trigger-left',
			},
			state: 'hovered',
		},
		tooltipVisible,
	],
	drawsOutsideBounds: true,
	variants: lightModeVariant,
	featureFlags: {
		'platform-dst-top-layer-tooltip': [true, false],
		'platform-dst-top-layer': false,
	},
});
