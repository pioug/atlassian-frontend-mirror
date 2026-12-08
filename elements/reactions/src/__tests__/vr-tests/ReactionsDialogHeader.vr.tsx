import { snapshot } from '@af/visual-regression';

import { PaginatedDialogHeader } from './ReactionsDialogHeader.fixtures.vr.ap';

snapshot(PaginatedDialogHeader, {
	drawsOutsideBounds: true,
	states: [{ state: 'visible', selector: { byTestId: 'dialog-header-modal' } }],
});
