import { snapshot } from '@af/visual-regression';

import { ShowMoreStates } from './ShowMore.fixtures.vr.ap';

snapshot(ShowMoreStates, {
	states: [{ state: 'hovered', selector: { byTestId: 'show-more-button' } }],
});
