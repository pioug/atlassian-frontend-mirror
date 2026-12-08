import { snapshot } from '@af/visual-regression';

import { ReactionsDialogTriggerStates } from './ReactionsDialogTrigger.fixtures.vr.ap';

snapshot(ReactionsDialogTriggerStates, {
	states: [{ state: 'hovered', selector: { byRole: 'button' } }],
});
