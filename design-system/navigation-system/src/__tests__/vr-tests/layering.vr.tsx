import { Device, type Hooks, snapshot } from '@af/visual-regression';
// oxlint-disable-next-line @atlassian/no-restricted-imports
import type { SnapshotTestOptions } from '@atlassian/gemini';

import {
	ScrollableNoPanelVR,
	ScrollableScrolledVR,
	ScrollableVR,
	UnscrollableNoPanelVR,
	UnscrollableVR,
} from '../../../examples/composition.vr.ap';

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
		{
			device: Device.DESKTOP_CHROME_1920_1080,
			environment: { colorScheme: 'light' },
			name: 'desktop-large',
		},
	],
};

const panelSplitterHovered: SnapshotTestOptions<Hooks> = {
	// Panel spitter should be above all side nav elements but below any popups.
	drawsOutsideBounds: true,
	variants: [
		{
			device: Device.DESKTOP_CHROME_1920_1080,
			environment: { colorScheme: 'light' },
			name: 'desktop-large-splitter',
		},
	],
	states: [
		{
			state: 'hovered',
			selector: {
				byTestId: 'side-nav-panel-splitter',
			},
		},
	],
};

/**
 * Note on layered components such as dialogs.
 *
 * Layered components that are rendered inline (such as popup with shouldRenderToParent)
 * can be cut off if they bleed out of the container into the side nav. From my exploration
 * this isn't possible to resolve outside of:
 *
 * 1. Use portalled components
 * 2. Move to top layer when it becomes available in all the browsers we support
 *
 * Good luck out there!
 */
// TODO(top-layer): with the gate on, the Account popup moves 7px right, past the edge of its
// trigger. Needs a look.
snapshot(ScrollableVR, {
	...panelSplitterHovered,
	featureFlags: { 'platform-dst-top-layer': false },
});
// Will be re-enabled as part of UTEST-2316.
snapshot.skip(ScrollableVR, {
	...defaultOptions,
});
// Will be re-enabled as part of UTEST-2316.
snapshot.skip(UnscrollableVR, {
	...defaultOptions,
});
// Will be re-enabled as part of UTEST-2316.
snapshot.skip(ScrollableNoPanelVR, {
	...defaultOptions,
});
// TODO(top-layer): with the gate on, on desktop the Account popup moves 7px right, past the edge
// of its trigger. Needs a look.
snapshot(ScrollableScrolledVR, {
	...defaultOptions,
	featureFlags: { 'platform-dst-top-layer': false },
});
// TODO(top-layer): with the gate on, on desktop-large the Account popup moves 7px right, past the
// edge of its trigger. On mobile the Settings popup moves 19px left, off its trigger, and the Show
// more popup moves 19px right. Needs a look.
snapshot(UnscrollableNoPanelVR, {
	...defaultOptions,
	featureFlags: { 'platform-dst-top-layer': false },
});
