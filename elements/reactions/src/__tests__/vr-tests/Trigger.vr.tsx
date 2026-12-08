import { snapshot } from '@af/visual-regression';

import { TriggerStates } from './Trigger.fixtures.vr.ap';

snapshot(TriggerStates, {
	featureFlags: { 'platform-component-visual-refresh': true },
});
