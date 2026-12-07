import { snapshotInformational } from '@af/visual-regression';

import BasicAvatarGroup from '../../../../examples/02-basic-avatar-group.vr.ap';
import OverridesMoreIndicatorExample from '../../../../examples/30-overrides-more-indicator.vr.ap';

// TODO(top-layer): with the gate on, the overflow menu opens about 43px further right, and the
// element screenshot cuts it off. Needs a look.
snapshotInformational(BasicAvatarGroup, {
	prepare: async (_page, component) => {
		await component.getByTestId('stack--overflow-menu--trigger').click();
	},
	description: 'More indicator should open overflow dropdown',
	featureFlags: { 'platform-dst-top-layer': false },
});

snapshotInformational(OverridesMoreIndicatorExample, {
	prepare: async (_page, component) => {
		await component.getByTestId('stack--overflow-menu--trigger-0').click();
	},
	description: 'More indicator with override should open overflow dropdown',
});
