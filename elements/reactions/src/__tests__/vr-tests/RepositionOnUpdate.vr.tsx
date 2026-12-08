import { snapshot } from '@af/visual-regression';

import { ReactionPickerNearViewportEdge } from './RepositionOnUpdate.fixtures.vr.ap';

snapshot(ReactionPickerNearViewportEdge, {
	description: 'Full emoji picker repositions above a trigger near the viewport edge',
	drawsOutsideBounds: true,
	featureFlags: { 'platform-dst-top-layer': false },
	resetMouseBeforeMount: true,
	mouseReset: true,
	states: [
		{ state: 'hovered', selector: { byRole: 'button', options: { name: 'Add a reaction' } } },
		{ state: 'focused', selector: { byRole: 'searchbox' } },
	],
});
