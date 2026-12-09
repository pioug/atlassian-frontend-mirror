import { Device, type Hooks, snapshot } from '@af/visual-regression';
// oxlint-disable-next-line @atlassian/no-restricted-imports
import type { SnapshotTestOptions } from '@atlassian/gemini';

import {
	CollapsedVR,
	CollapsedWithOpenLayerVR,
	ExpandedVR,
	ExpandedWithOpenLayerVR,
} from '../../../../../examples/side-nav-flyout.vr.ap';

const defaultOptions: SnapshotTestOptions<Hooks> = {
	drawsOutsideBounds: true,
	variants: [
		{
			device: Device.MOBILE_CHROME,
			environment: { colorScheme: 'light' },
			name: 'mobile',
		},
		{
			device: Device.DESKTOP_CHROME,
			environment: { colorScheme: 'light' },
			name: 'desktop',
		},
	],
};

snapshot(CollapsedVR, {
	...defaultOptions,
	description: 'Side nav default collapsed',
});

// Separate desktop and mobile configs: only the desktop snapshot shows the toggle button tooltip, so only it waits for it
snapshot(CollapsedVR, {
	...defaultOptions,
	description: 'Side nav default collapsed, toggle button hovered',
	variants: [
		{
			device: Device.DESKTOP_CHROME,
			environment: { colorScheme: 'light' },
			name: 'desktop',
		},
	],
	states: [
		{
			state: 'hovered',
			selector: {
				byRole: 'button',
				options: {
					name: 'Expand sidebar',
				},
			},
		},
		{ state: 'visible', selector: { byRole: 'tooltip' } },
	],
});

snapshot(CollapsedVR, {
	...defaultOptions,
	description: 'Side nav default collapsed, toggle button hovered',
	variants: [
		{
			device: Device.MOBILE_CHROME,
			environment: { colorScheme: 'light' },
			name: 'mobile',
		},
	],
	states: [
		{
			state: 'hovered',
			selector: {
				byRole: 'button',
				options: {
					name: 'Expand sidebar',
				},
			},
		},
	],
});

snapshot(CollapsedWithOpenLayerVR, {
	...defaultOptions,
	description: 'Side nav default collapsed, with open child layer',
});

// Separate desktop and mobile configs: only the desktop snapshot shows the toggle button tooltip, so only it waits for it
snapshot(CollapsedWithOpenLayerVR, {
	...defaultOptions,
	description: 'Side nav default collapsed, with open child layer, toggle button hovered',
	variants: [
		{
			device: Device.DESKTOP_CHROME,
			environment: { colorScheme: 'light' },
			name: 'desktop',
		},
	],
	states: [
		{
			state: 'hovered',
			selector: {
				byRole: 'button',
				options: {
					name: 'Expand sidebar',
				},
			},
		},
		{ state: 'visible', selector: { byRole: 'tooltip' } },
	],
});

snapshot(CollapsedWithOpenLayerVR, {
	...defaultOptions,
	description: 'Side nav default collapsed, with open child layer, toggle button hovered',
	variants: [
		{
			device: Device.MOBILE_CHROME,
			environment: { colorScheme: 'light' },
			name: 'mobile',
		},
	],
	states: [
		{
			state: 'hovered',
			selector: {
				byRole: 'button',
				options: {
					name: 'Expand sidebar',
				},
			},
		},
	],
});

snapshot(ExpandedVR, {
	...defaultOptions,
	description: 'Side nav default expanded',
});

// We have separate snapshot configs for desktop and mobile because the toggle button tooltip is different
snapshot(ExpandedVR, {
	...defaultOptions,
	description: 'Side nav default expanded, toggle button hovered',
	variants: [
		{
			device: Device.DESKTOP_CHROME,
			environment: { colorScheme: 'light' },
			name: 'desktop',
		},
	],
	states: [
		{
			state: 'hovered',
			selector: {
				byRole: 'button',
				options: {
					name: 'Collapse sidebar',
				},
			},
		},
		{ state: 'visible', selector: { byRole: 'tooltip' } },
	],
});

snapshot(ExpandedVR, {
	...defaultOptions,
	description: 'Side nav default expanded, toggle button hovered',
	variants: [
		{
			device: Device.MOBILE_CHROME,
			environment: { colorScheme: 'light' },
			name: 'mobile',
		},
	],
	states: [
		{
			state: 'hovered',
			selector: {
				byRole: 'button',
				options: {
					name: 'Expand sidebar',
				},
			},
		},
	],
});

snapshot(ExpandedWithOpenLayerVR, {
	...defaultOptions,
	description: 'Side nav default expanded, with open child layer',
});

// We have separate snapshot configs for desktop and mobile because the toggle button tooltip is different
snapshot(ExpandedWithOpenLayerVR, {
	...defaultOptions,
	description: 'Side nav default expanded, with open child layer, toggle button hovered',
	variants: [
		{
			device: Device.DESKTOP_CHROME,
			environment: { colorScheme: 'light' },
			name: 'desktop',
		},
	],
	states: [
		{
			state: 'hovered',
			selector: {
				byRole: 'button',
				options: {
					name: 'Collapse sidebar',
				},
			},
		},
		{ state: 'visible', selector: { byRole: 'tooltip' } },
	],
});
snapshot(ExpandedWithOpenLayerVR, {
	...defaultOptions,
	description: 'Side nav default expanded, with open child layer, toggle button hovered',
	variants: [
		{
			device: Device.MOBILE_CHROME,
			environment: { colorScheme: 'light' },
			name: 'mobile',
		},
	],
	states: [
		{
			state: 'hovered',
			selector: {
				byRole: 'button',
				options: {
					name: 'Expand sidebar',
				},
			},
		},
	],
});
