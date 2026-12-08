import { snapshot } from '@af/visual-regression';

import { WideReactionTooltip } from './ReactionTooltip.fixtures.vr.ap';

snapshot(WideReactionTooltip, {
	description: 'Wide reaction tooltip with agent attribution and overflow',
	drawsOutsideBounds: true,
	resetMouseBeforeMount: true,
	states: [
		{ state: 'hovered', selector: { byRole: 'button', options: { name: 'Show reactors' } } },
		{ state: 'visible', selector: { byRole: 'tooltip' } },
	],
});
