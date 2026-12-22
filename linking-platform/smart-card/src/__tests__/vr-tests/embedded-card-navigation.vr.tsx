import { snapshot } from '@af/visual-regression';

import EmbeddedCardNavigation from '../../../examples/vr-flexible-card/vr-embedded-card-navigation.vr.ap';

snapshot(EmbeddedCardNavigation, {
	description: 'Embedded card navigation enabled',
	waitForReactLazy: true,
});
