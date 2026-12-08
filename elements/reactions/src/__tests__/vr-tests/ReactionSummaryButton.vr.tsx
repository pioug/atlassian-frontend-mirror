import { snapshot } from '@af/visual-regression';

import { ReactionSummaryButtonStates } from './ReactionSummaryButton.fixtures.vr.ap';

snapshot(ReactionSummaryButtonStates, {
	featureFlags: { 'platform-component-visual-refresh': true },
});
