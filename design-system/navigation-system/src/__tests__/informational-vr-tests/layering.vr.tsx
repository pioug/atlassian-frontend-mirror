import { Device, type Hooks, type SnapshotTestOptions } from '@af/visual-regression';
// oxlint-disable-next-line @atlassian/no-restricted-imports
import { snapshotInformational } from '@atlassian/gemini';

import { ScrollableNoPanelVR, ScrollableVR } from '../../../examples/composition.vr.ap';
import { LayersInMainShouldForceOpenLayers } from '../../../examples/layers-in-main.vr.ap';

const mobileOnlyOptions: SnapshotTestOptions<Hooks> = {
	drawsOutsideBounds: true,
	variants: [
		{
			device: Device.MOBILE_CHROME,
			environment: { colorScheme: 'light' },
			name: 'mobile',
		},
	],
};

const desktopOnlyOptions: SnapshotTestOptions<Hooks> = {
	drawsOutsideBounds: true,
	variants: [
		{
			device: Device.DESKTOP_CHROME,
			environment: { colorScheme: 'light' },
			name: 'desktop',
		},
	],
};

/**
 * As the side nav is always collapsed by default on small screens (the `defaultCollapsed` prop is only for large screens),
 * we need to click the side nav toggle button in the top bar to expand the side nav in VR tests for mobile viewports.
 */
snapshotInformational(ScrollableVR, {
	...mobileOnlyOptions,
	description: 'Side nav expanded on mobile',
	prepare: async (page) => {
		await page.getByTestId('side-nav-toggle-button').click();

		// Moving mouse so the button is no longer hovered, to avoid potential flake from tooltips
		await page.mouse.move(0, 0);
		// Explicitly wait for tooltip to disappear to avoid flake
		await page.getByRole('tooltip').waitFor({ state: 'hidden' });
	},
});

snapshotInformational(ScrollableNoPanelVR, {
	...mobileOnlyOptions,
	description: 'Side nav expanded on mobile without panel',
	prepare: async (page) => {
		await page.getByTestId('side-nav-toggle-button').click();

		// Moving mouse so the button is no longer hovered, to avoid potential flake from tooltips
		await page.mouse.move(0, 0);

		// Explicitly wait for tooltip to disappear to avoid flake
		await page.getByRole('tooltip').waitFor({ state: 'hidden' });
	},
});

// TODO(top-layer): with `platform-dst-motion-uplift-popup` on (production), legacy Popup puts its
// focus trap on the motion container, which cannot take focus, so focus ends up on a different
// element when the popup opens and this snapshot shows a different focus state. The top layer
// should fix this.
snapshotInformational.skip(LayersInMainShouldForceOpenLayers, {
	...desktopOnlyOptions,
	description: 'layers in main slot',
	featureFlags: {
		'platform-component-visual-refresh': true,
	},
});

// TODO(top-layer): with `platform-dst-motion-uplift-popup` on (production), legacy Popup puts its
// focus trap on the motion container, which cannot take focus, so focus ends up on a different
// element when the popup opens and this snapshot shows a different focus state. The top layer
// should fix this.
snapshotInformational.skip(LayersInMainShouldForceOpenLayers, {
	...desktopOnlyOptions,
	description: 'layers in main slot short viewport',
	featureFlags: {
		'platform-component-visual-refresh': true,
	},
	prepare: async (page) => {
		await page.setViewportSize({ width: 1280, height: 400 });
	},
});

// TODO(top-layer): with `platform-dst-motion-uplift-popup` on (production), legacy Popup puts its
// focus trap on the motion container, which cannot take focus, so focus ends up on a different
// element when the popup opens and this snapshot shows a different focus state. The top layer
// should fix this.
snapshotInformational.skip(ScrollableVR, {
	...desktopOnlyOptions,
	description: 'Flyout menu item open - large viewport',
	prepare: async (page) => {
		await page.getByRole('button', { name: 'Recent' }).click();
	},
	featureFlags: {
		platform_design_system_nav4_panel_default_border: true,
	},
});

/**
 * Testing that the flyout menu item popup overlays over the Panel layout area
 */
// TODO(top-layer): with `platform-dst-motion-uplift-popup` on (production), legacy Popup puts its
// focus trap on the motion container, which cannot take focus, so focus ends up on a different
// element when the popup opens and this snapshot shows a different focus state. The top layer
// should fix this.
snapshotInformational.skip(ScrollableVR, {
	...desktopOnlyOptions,
	description: 'Flyout menu item open - medium viewport - overlays over panel',
	prepare: async (page) => {
		// Setting viewport dimensions to ensure flyout menu item overlays over Panel
		await page.setViewportSize({ width: 1030, height: 600 });

		await page.getByRole('button', { name: 'Recent' }).click();
	},
	featureFlags: {
		platform_design_system_nav4_panel_default_border: true,
	},
});

/**
 * Testing that the flyout menu item popup overlays over the Aside layout area
 */
snapshotInformational(ScrollableNoPanelVR, {
	...desktopOnlyOptions,
	description: 'Flyout menu item open - medium viewport - overlays over aside',
	prepare: async (page) => {
		// Setting viewport dimensions to ensure flyout menu item overlays over Aside
		await page.setViewportSize({ width: 1030, height: 600 });

		await page.getByRole('button', { name: 'Recent' }).click();
	},
	featureFlags: {
		platform_design_system_nav4_panel_default_border: true,
	},
});

// TODO(top-layer): with `platform-dst-motion-uplift-popup` on (production), compositional
// `PopupContent` does not pass `zIndex` to the motion container, so on mobile the `UNSAFE_modal-
// below-sm` blanket paints over the flyout. The top layer should fix this.
snapshotInformational.skip(ScrollableVR, {
	...mobileOnlyOptions,
	description: 'Flyout menu item open - mobile',
	prepare: async (page) => {
		await page.getByTestId('side-nav-toggle-button').click();

		await page.getByRole('button', { name: 'Recent' }).click();

		// Moving mouse so the button is no longer hovered, to avoid potential flake from tooltips
		await page.mouse.move(0, 0);
		// Explicitly wait for tooltip to disappear to avoid flake
		await page.getByRole('tooltip').waitFor({ state: 'hidden' });
	},
	featureFlags: {
		platform_design_system_nav4_panel_default_border: true,
	},
});

// Top layer: below `sm`, the flyout is a modal `<dialog>`. The skipped row above is the legacy
// baseline. A `true` flag adds no suffix to the file name, so the description is different.
snapshotInformational(ScrollableVR, {
	...mobileOnlyOptions,
	description: 'Flyout menu item open - mobile - top layer',
	prepare: async (page) => {
		await page.getByTestId('side-nav-toggle-button').click();

		await page.getByRole('button', { name: 'Recent' }).click();
		await page.locator('dialog:modal').waitFor();

		// Moving mouse so the button is no longer hovered, to avoid potential flake from tooltips
		await page.mouse.move(0, 0);
		// Explicitly wait for tooltip to disappear to avoid flake
		await page.getByRole('tooltip').waitFor({ state: 'hidden' });
	},
	featureFlags: {
		platform_design_system_nav4_panel_default_border: true,
		'platform-dst-top-layer': true,
	},
});
