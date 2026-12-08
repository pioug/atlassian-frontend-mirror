import { snapshot } from '@af/visual-regression';

import { StaticReactionStates } from './StaticReaction.fixtures.vr.ap';

snapshot(StaticReactionStates, {
	states: [{ state: 'hovered', selector: { byTestId: 'static-reaction-hover' } }],
});
