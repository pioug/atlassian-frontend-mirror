import { snapshot } from '@af/visual-regression';

import { StandaloneReactionPicker } from './ReactionPicker.fixtures.vr.ap';

snapshot(StandaloneReactionPicker, {
	description: 'Reaction picker opens the compact selector on hover',
	drawsOutsideBounds: true,
	resetMouseBeforeMount: true,
	states: [
		{ state: 'hovered', selector: { byTestId: 'standalone-picker' } },
		{ state: 'visible', selector: { byTestId: 'reactionPickerPanel-testid' } },
	],
});
