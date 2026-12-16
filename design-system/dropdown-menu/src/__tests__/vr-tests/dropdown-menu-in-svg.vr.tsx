import { snapshot } from '@af/visual-regression';

import VrDropdownInSvg from '../../../examples/vr-dropdown-in-svg.vr.ap';

// The trigger is inside an SVG `<foreignObject>`. On the top layer the menu must open below its
// trigger, as the legacy menu does, and not in the corner of the viewport.
snapshot(VrDropdownInSvg, {
	description: 'dropdown menu in an svg',
	drawsOutsideBounds: true,
	featureFlags: { 'platform-dst-top-layer': [true, false] },
});
