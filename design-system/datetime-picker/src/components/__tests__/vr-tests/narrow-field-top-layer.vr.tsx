import { snapshot } from '@af/visual-regression';

import NarrowAtViewportEdge from '../../../../examples/170-narrow-at-viewport-edge.vr.ap';
import NarrowWithRoom from '../../../../examples/171-narrow-with-room.vr.ap';

snapshot(NarrowAtViewportEdge, {
	description: 'calendar wider than a field at the viewport edge stays on screen',
	drawsOutsideBounds: true,
	featureFlags: {
		'platform-dst-top-layer': [true, false],
	},
});

snapshot(NarrowWithRoom, {
	description: 'calendar wider than a field with room starts at the field start',
	drawsOutsideBounds: true,
	featureFlags: {
		'platform-dst-top-layer': [true, false],
	},
});
