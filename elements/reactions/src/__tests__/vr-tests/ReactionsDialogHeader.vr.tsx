import { snapshot } from '@af/visual-regression';

import { PaginatedDialogHeader } from './ReactionsDialogHeader.fixtures.vr.ap';

snapshot(PaginatedDialogHeader, {
	drawsOutsideBounds: true,
	states: [{ state: 'visible', selector: { byTestId: 'dialog-header-modal' } }],
});

// The accessibility fix moves the pagination control out of the tablist, so the header is
// snapshotted with the gate on to prove the control stays where it was.
snapshot(PaginatedDialogHeader, {
	description: 'Paginated dialog header with the tablist accessibility fix enabled',
	drawsOutsideBounds: true,
	featureFlags: {
		platform_ally_emoji_fixes_various_2: true,
	},
	states: [{ state: 'visible', selector: { byTestId: 'dialog-header-modal' } }],
});
