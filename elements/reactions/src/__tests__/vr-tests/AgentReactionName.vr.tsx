import { snapshot } from '@af/visual-regression';

import { AgentReactionNameStates } from './AgentReactionName.fixtures.vr.ap';

snapshot(AgentReactionNameStates, {
	featureFlags: { platform_reactions_agent_name_skeleton: [true, false] },
});
