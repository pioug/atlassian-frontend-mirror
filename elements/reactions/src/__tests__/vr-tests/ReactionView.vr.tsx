import { snapshot } from '@af/visual-regression';

import { ReactionViewStates } from './ReactionView.fixtures.vr.ap';

snapshot(ReactionViewStates, {
	featureFlags: { platform_reactions_agent_name_skeleton: [true, false] },
});
