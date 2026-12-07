import { snapshot } from '@af/visual-regression';

import WithAssetsModalObjectReferenceVR from '../../../../../examples/vr/with-assets-modal-object-reference-vr.vr.ap';
import WithAssetsModalVR from '../../../../../examples/vr/with-assets-modal-vr.vr.ap';

// TODO(top-layer): this quarantined test fails with the gate on and passes with it off
// (A/B of 7 Dec). Needs a look.
snapshot(WithAssetsModalVR, {
	description: 'display assets modal',
	drawsOutsideBounds: true,
	featureFlags: { 'platform-dst-top-layer': false },
});

// TODO(top-layer): this quarantined test fails with the gate on and passes with it off
// (A/B of 7 Dec). Needs a look.
snapshot(WithAssetsModalObjectReferenceVR, {
	description: 'display assets modal with object reference',
	drawsOutsideBounds: true,
	featureFlags: {
		astral_assets_macro_table_ui_uplift: true,
		'platform-dst-top-layer': false,
	},
});
