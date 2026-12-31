import { snapshot } from '@af/visual-regression';

import AgentProfileExample from '../../examples/01-agent-profile-info.vr.ap';
import { snapshotOptions } from './utils';

snapshot(AgentProfileExample, snapshotOptions);
snapshot(AgentProfileExample, {
	...snapshotOptions,
	description: 'agent profile example with creator icon removed',
	featureFlags: {
		...snapshotOptions.featureFlags,
	},
});
