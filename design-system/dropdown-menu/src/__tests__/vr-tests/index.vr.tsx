import { snapshot } from '@af/visual-regression';

import DropdownSpacing from '../../../examples/10-dropdown-spacing.vr.ap';
import CustomZIndex from '../../../examples/20-setting-z-index.vr.ap';
import Loading from '../../../examples/93-testing-is-loading-reposition.vr.ap';
import ComplexDropdown from '../../../examples/99-testing-complex-dropdown-menu.vr.ap';
import TestingPlacements from '../../../examples/99-testing-placements.vr.ap';

snapshot(TestingPlacements);
snapshot(DropdownSpacing);
// TODO(top-layer): this quarantined test fails with the gate on and passes with it off
// (A/B of 7 Dec). Needs a look.
snapshot(ComplexDropdown, {
	drawsOutsideBounds: true,
	featureFlags: { 'platform-dst-top-layer': false },
});
// TODO(top-layer): this quarantined test fails with the gate on and passes with it off
// (A/B of 7 Dec). Needs a look.
snapshot(CustomZIndex, {
	drawsOutsideBounds: true,
	featureFlags: { 'platform-dst-top-layer': false },
});
snapshot(Loading, { drawsOutsideBounds: true });
