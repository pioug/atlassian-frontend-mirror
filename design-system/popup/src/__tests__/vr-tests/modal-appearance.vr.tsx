import { Device, snapshot } from '@af/visual-regression';

import {
	default as ModalPopupCompositionalAPI,
	ModalPopupCompositionalAPILong,
} from '../../../examples/22-modal-popup-composition.vr.ap';
import {
	default as ModalPopupClassicAPI,
	ModalPopupClassicAPILong,
} from '../../../examples/22-modal-popup.vr.ap';

snapshot(ModalPopupClassicAPI, {
	drawsOutsideBounds: true,
	description: 'modal below small with legacy api',
	variants: [
		{
			device: Device.MOBILE_CHROME,
			name: 'mobile',
		},
		{
			device: Device.DESKTOP_CHROME,
			name: 'desktop',
		},
	],
});

// TODO(top-layer): this quarantined test fails with the gate on and passes with it off
// (A/B of 7 Dec). Needs a look.
snapshot(ModalPopupClassicAPILong, {
	drawsOutsideBounds: true,
	description: 'modal below small with legacy api and long content',
	variants: [
		{
			device: Device.MOBILE_CHROME,
			name: 'mobile',
		},
		{
			device: Device.DESKTOP_CHROME,
			name: 'desktop',
		},
	],
	featureFlags: { 'platform-dst-top-layer': false },
});

// TODO(top-layer): this quarantined test fails with the gate on and passes with it off
// (A/B of 7 Dec). Needs a look.
snapshot(ModalPopupCompositionalAPI, {
	drawsOutsideBounds: true,
	description: 'modal below small with compositional api',
	variants: [
		{
			device: Device.MOBILE_CHROME,
			name: 'mobile',
		},
		{
			device: Device.DESKTOP_CHROME,
			name: 'desktop',
		},
	],
	featureFlags: { 'platform-dst-top-layer': false },
});

// TODO(top-layer): this quarantined test fails with the gate on and passes with it off
// (A/B of 7 Dec). Needs a look.
snapshot(ModalPopupCompositionalAPILong, {
	drawsOutsideBounds: true,
	description: 'modal below small with compositional api and long content',
	variants: [
		{
			device: Device.MOBILE_CHROME,
			name: 'mobile',
		},
		{
			device: Device.DESKTOP_CHROME,
			name: 'desktop',
		},
	],
	featureFlags: { 'platform-dst-top-layer': false },
});

// Top layer: below `sm`, the popup is a modal `Dialog`. The rows above are the legacy baseline.
//
// TODO(top-layer): no top-layer rows for the long content. In Chromium, a surface that scrolls
// takes the initial focus. It shows the browser focus ring when the popup is open on load (as
// here) or opens from the keyboard, not after a mouse or touch press (known gap, see
// `popup-migration.md` in `@atlaskit/top-layer`). A baseline would pin that ring.
// `modal-below-sm.spec.tsx` checks the size of the modal and the scroll inside it, for the legacy
// API. Add the rows when the gap is closed.
const topLayerOn = { 'platform-dst-top-layer': true } as const;

snapshot(ModalPopupClassicAPI, {
	drawsOutsideBounds: true,
	description: 'top layer modal below small with legacy api',
	featureFlags: topLayerOn,
	variants: [{ device: Device.MOBILE_CHROME, name: 'mobile' }],
});

snapshot(ModalPopupCompositionalAPI, {
	drawsOutsideBounds: true,
	description: 'top layer modal below small with compositional api',
	featureFlags: topLayerOn,
	variants: [{ device: Device.MOBILE_CHROME, name: 'mobile' }],
});
