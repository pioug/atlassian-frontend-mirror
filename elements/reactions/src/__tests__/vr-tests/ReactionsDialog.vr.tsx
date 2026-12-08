import { snapshot } from '@af/visual-regression';

import { EmptyReactionsDialog } from './ReactionsDialog.fixtures.vr.ap';

snapshot(EmptyReactionsDialog, {
	drawsOutsideBounds: true,
	states: [
		{ state: 'visible', selector: { byRole: 'heading', options: { name: '0 total reactions' } } },
	],
});
