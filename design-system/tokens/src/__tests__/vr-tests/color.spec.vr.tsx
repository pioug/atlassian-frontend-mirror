import { snapshot } from '@af/visual-regression';

import CustomThemeVr from '../../../examples/9-custom-theme.vr.ap';

// TODO(top-layer): this quarantined test fails with the gate on and passes with it off
// (A/B of 7 Dec). Needs a look.
snapshot(CustomThemeVr, {
	variants: [
		{
			name: 'Default',
			environment: {},
		},
	],
	featureFlags: { 'platform-dst-top-layer': false },
});
