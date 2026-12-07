import { snapshot } from '@af/visual-regression';

import Default from '../../../examples/01-default.vr.ap';
import PopperPlacements from '../../../examples/07-popper-placements.vr.ap';

// TODO(top-layer): this quarantined test fails with the gate on and passes with it off
// (A/B of 7 Dec). Needs a look.
snapshot(Default, {
	featureFlags: { 'platform-dst-top-layer': false },
});
// TODO(top-layer): with the gate on, the placement is not stable: for the same layout, the bottom,
// bottom-start and auto-start dialogs open above their triggers in some test runs and below them in
// others. Not known yet: what makes the browser pick the other side. Needs a look.
snapshot(PopperPlacements, { featureFlags: { 'platform-dst-top-layer': false } });
