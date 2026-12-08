import { snapshot } from '@af/visual-regression';

import { ReactionsListStates } from './ReactionsList.fixtures.vr.ap';

snapshot(ReactionsListStates, {
	featureFlags: { platform_reactions_agent_name_skeleton: [true, false] },
});
