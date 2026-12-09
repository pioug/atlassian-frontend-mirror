import { snapshot } from '@af/visual-regression';

import VrTruncateSplitSpace from '../../../examples/vr-truncate-split-space.vr.ap';

// With the gate off, the space at each split is dropped ("Jira productpage"); with it on, it shows.
snapshot(VrTruncateSplitSpace, {
	featureFlags: {
		wiv_attachments_names_keep_spaces: [true, false],
	},
});
