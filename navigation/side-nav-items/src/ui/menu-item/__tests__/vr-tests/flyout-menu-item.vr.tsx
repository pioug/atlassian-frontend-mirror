import { Device, snapshot } from '@af/visual-regression';

import {
	FlyoutMenuItemDefaultOpenExample,
	FlyoutMenuItemDefaultOpenRTL,
	FlyoutMenuItemDefaultOpenSelectedVR,
	FlyoutMenuItemExample,
	FlyoutMenuItemRTL,
	FlyoutMenuItemSingleItemDefaultOpen,
	FlyoutMenuItemSlotsManyDefaultOpen,
} from '../../../../../examples/flyout-menu-item.vr.ap';

const variants = {
	desktop: {
		environment: { colorScheme: 'light' },
		name: 'default',
	},
	mobile: {
		device: Device.MOBILE_CHROME,
		environment: { colorScheme: 'light' },
		name: 'mobile',
	},
} as const;

snapshot(FlyoutMenuItemExample, {
	variants: [variants.desktop],
});

snapshot(FlyoutMenuItemDefaultOpenExample, {
	variants: [variants.desktop],
	drawsOutsideBounds: true,
});

snapshot(FlyoutMenuItemDefaultOpenSelectedVR, {
	variants: [variants.desktop],
	states: [
		{
			state: 'visible',
			selector: { byRole: 'button', options: { name: 'Button Menu Item 1', exact: true } },
		},
	],
	drawsOutsideBounds: true,
});

snapshot(FlyoutMenuItemRTL, {
	variants: [variants.desktop],
});

// The example sets `dir="rtl"` on a wrapper, not on the page. `@atlaskit/top-layer` supports right
// to left at page level only, so with the gate on the flyout sits 5px from its trigger, not 8px.
// See `design-system/top-layer/notes/decisions/rtl-page-level-only.md`.
snapshot(FlyoutMenuItemDefaultOpenRTL, {
	variants: [variants.desktop],
	drawsOutsideBounds: true,
});

snapshot(FlyoutMenuItemSingleItemDefaultOpen, {
	description: 'Flyout body item focus ring is not clipped',
	variants: [variants.desktop],
	drawsOutsideBounds: true,
	states: [
		{ state: 'focused', selector: { byRole: 'button', options: { name: 'Button menu item' } } },
	],
});

snapshot(FlyoutMenuItemSlotsManyDefaultOpen, {
	description:
		'A flyout menu with many items does not exceed the bounds of the window and should have a visible footer',
	variants: [variants.desktop],
	states: [
		{
			state: 'visible',
			selector: { byRole: 'button', options: { name: 'View all recent items', exact: true } },
		},
	],
	drawsOutsideBounds: true,
});
// TODO(top-layer): with `platform-dst-motion-uplift-popup` on (production), compositional
// `PopupContent` does not pass `zIndex` to the motion container, so on mobile the `UNSAFE_modal-
// below-sm` blanket paints over the flyout. The top layer should fix this.
snapshot.skip(FlyoutMenuItemSlotsManyDefaultOpen, {
	description:
		'A flyout menu with many items does not exceed the bounds of the window and should have a visible footer',
	variants: [variants.mobile],
	drawsOutsideBounds: true,
});
// Top layer: below `sm`, the flyout is a modal `<dialog>`. The skipped row above is the legacy
// baseline. A `true` flag adds no suffix to the file name, so the description is different.
snapshot(FlyoutMenuItemSlotsManyDefaultOpen, {
	description:
		'A flyout menu with many items does not exceed the bounds of the window and should have a visible footer - top layer',
	featureFlags: {
		'platform-dst-top-layer': true,
	},
	variants: [variants.mobile],
	drawsOutsideBounds: true,
});
