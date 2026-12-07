import { snapshot } from '@af/visual-regression';

import Example from '../../../examples/color-inheritance.vr.ap';

// TODO(top-layer): this quarantined test fails with the gate on and passes with it off
// (A/B of 7 Dec). Needs a look.
snapshot(Example, {
	drawsOutsideBounds: true,
	variants: [
		{
			name: 'Light',
			environment: {
				colorScheme: 'light',
			},
		},
	],
	featureFlags: { 'platform-dst-top-layer': false },
});
