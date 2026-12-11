import { snapshot } from '@af/visual-regression';

import {
	VrShiftAtViewportEdge,
	VrShiftWithRoom,
} from '../../examples/89-vr-popover-viewport-edge-gap.vr.ap';

snapshot(VrShiftWithRoom, {
	description: 'full 20px shift',
	drawsOutsideBounds: true,
});

snapshot(VrShiftAtViewportEdge, {
	description: 'shift constrained by viewport',
	drawsOutsideBounds: true,
});
