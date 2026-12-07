import { snapshot } from '@af/visual-regression';

import {
	CounterCompiled,
	CounterLimits,
	CounterUseDarkerFontCompiled,
	CounterUseHighlightCompiled,
	CounterUseUpdatedStylesCompiled,
} from './Counter.fixtures.vr.ap';

snapshot(CounterCompiled);
snapshot(CounterUseHighlightCompiled);
snapshot(CounterUseDarkerFontCompiled);
snapshot(CounterUseUpdatedStylesCompiled);

snapshot(CounterLimits);
