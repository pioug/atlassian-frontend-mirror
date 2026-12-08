import { snapshot } from '@af/visual-regression';

import { ReactionButtonStates } from './ReactionButton.fixtures.vr.ap';

snapshot(ReactionButtonStates, {
	featureFlags: { 'platform-component-visual-refresh': [true, false] },
});
