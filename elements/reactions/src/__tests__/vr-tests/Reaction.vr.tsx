import { snapshot } from '@af/visual-regression';

import { ReactionStates } from './Reaction.fixtures.vr.ap';

snapshot(ReactionStates, {
	featureFlags: { 'platform-component-visual-refresh': [true, false] },
});
