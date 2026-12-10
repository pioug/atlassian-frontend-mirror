import { Device, snapshot } from '@af/visual-regression';

import Basic from '../../../../examples/00-single-select.vr.ap';
import CheckboxSelect from '../../../../examples/03-checkbox-select.vr.ap';
import Invalid from '../../../../examples/05-validation.vr.ap';
import Disabled from '../../../../examples/24-disabled.vr.ap';
import Appearance from '../../../../examples/26-appearance.vr.ap';
import ControlledGroup from '../../../../examples/32-controlled-group.vr.ap';
import ConstrainedWidth from '../../../../examples/35-dropdown-indicator-constrained-width.vr.ap';
import InlineMenuCustomMenu from '../../../../examples/37-inline-menu-custom-menu.vr.ap';
import {
	PopupSelectOpenAtMount,
	PopupSelectOpenAtMountWithoutOptionFocus,
	PopupSelectOpenAtMountWithValue,
} from '../../../../examples/38-popup-select-open-at-mount.vr.ap';
import ConsumerMenuWidths from '../../../../examples/39-consumer-menu-widths.vr.ap';
import MaxContentMenuAtViewportEdge from '../../../../examples/40-max-content-menu-at-viewport-edge.vr.ap';

snapshot(Basic, {
	variants: [
		{
			name: 'mobile chrome',
			device: Device.MOBILE_CHROME,
		},
		{
			name: 'mobile webkit',
			device: Device.MOBILE_WEBKIT,
		},
		{
			name: 'desktop chrome',
			device: Device.DESKTOP_CHROME,
		},
	],
});

// TODO(top-layer): this quarantined test fails with the gate on and passes with it off
// (A/B of 7 Dec). Needs a look.
snapshot(ControlledGroup, {
	drawsOutsideBounds: true, // only captures the select trigger without this
	variants: [
		{
			name: 'mobile chrome',
			device: Device.MOBILE_CHROME,
		},
		{
			name: 'mobile webkit',
			device: Device.MOBILE_WEBKIT,
		},
		{
			name: 'desktop chrome',
			device: Device.DESKTOP_CHROME,
		},
	],
	featureFlags: { 'platform-dst-top-layer': false },
});

// TODO(top-layer): this quarantined test fails with the gate on and passes with it off
// (A/B of 7 Dec). Needs a look.
snapshot(Disabled, {
	drawsOutsideBounds: true, // only captures the select trigger without this
	featureFlags: { 'platform-dst-top-layer': false },
});

snapshot(Appearance, {
	drawsOutsideBounds: true, // only captures the select trigger without this
});

snapshot(Invalid, {
	drawsOutsideBounds: true, // only captures the select trigger without this
});

snapshot(CheckboxSelect, {
	drawsOutsideBounds: true, // only captures the select trigger without this
});

snapshot(ConstrainedWidth, {
	description: 'constrained-width-consumer-button-styles',
	drawsOutsideBounds: true,
	variants: [
		{
			name: 'desktop chrome',
			device: Device.DESKTOP_CHROME,
		},
	],
});

// Inline mode keeps a custom `Menu` on both paths, so the header shows above the options.
snapshot(InlineMenuCustomMenu, {
	description: 'inline-menu-custom-menu',
	featureFlags: {
		'platform-dst-top-layer': [true, false],
	},
	variants: [
		{
			name: 'desktop chrome',
			device: Device.DESKTOP_CHROME,
		},
	],
});

// The next three rows show a popup select that is open on its first render (`defaultIsOpen`). The
// select highlights the selected option if there is one, otherwise the first option.
// `shouldFocusOptionOnOpen={false}` turns the highlight off.
// The rows run with Finesse off. With Finesse on, the highlight is only a very light fill, which
// VR does not detect. With Finesse off, the highlighted option also has a 2px bar.
const popupSelectOpenAtMountFlags = {
	'platform-dst-top-layer': true,
	'platform-dst-tokens-finesse': false,
};

snapshot(PopupSelectOpenAtMount, {
	description: 'popup-select-open-at-mount',
	drawsOutsideBounds: true,
	featureFlags: popupSelectOpenAtMountFlags,
	variants: [
		{
			name: 'desktop chrome',
			device: Device.DESKTOP_CHROME,
		},
	],
});

snapshot(PopupSelectOpenAtMountWithValue, {
	description: 'popup-select-open-at-mount-with-value',
	drawsOutsideBounds: true,
	featureFlags: popupSelectOpenAtMountFlags,
	variants: [
		{
			name: 'desktop chrome',
			device: Device.DESKTOP_CHROME,
		},
	],
});

snapshot(PopupSelectOpenAtMountWithoutOptionFocus, {
	description: 'popup-select-open-at-mount-without-option-focus',
	drawsOutsideBounds: true,
	featureFlags: popupSelectOpenAtMountFlags,
	variants: [
		{
			name: 'desktop chrome',
			device: Device.DESKTOP_CHROME,
		},
	],
});

snapshot(ConsumerMenuWidths, {
	description: 'consumer menu widths resolve against the control',
	drawsOutsideBounds: true,
	featureFlags: {
		'platform-dst-top-layer': [true, false],
	},
	variants: [
		{
			name: 'desktop chrome',
			device: Device.DESKTOP_CHROME,
		},
	],
});

snapshot(MaxContentMenuAtViewportEdge, {
	description: 'max-content menu at the viewport edge stays on screen',
	drawsOutsideBounds: true,
	featureFlags: {
		'platform-dst-top-layer': [true, false],
	},
	variants: [
		{
			name: 'desktop chrome',
			device: Device.DESKTOP_CHROME,
		},
	],
});
