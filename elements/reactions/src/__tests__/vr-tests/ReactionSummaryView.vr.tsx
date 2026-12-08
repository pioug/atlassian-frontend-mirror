import { snapshot } from '@af/visual-regression';

import { ReadOnlySummaryTray } from './ReactionSummaryView.fixtures.vr.ap';

snapshot(ReadOnlySummaryTray, {
	drawsOutsideBounds: true,
	featureFlags: { 'platform-component-visual-refresh': true },
	resetMouseBeforeMount: true,
	states: [
		{ state: 'hovered', selector: { byTestId: 'reaction-summary-button' } },
		{ state: 'visible', selector: { byTestId: 'render-summary-view-popup' } },
	],
});
