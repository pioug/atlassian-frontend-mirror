import { Device, snapshot } from '@af/visual-regression';

import {
	PanelRenderer,
	PanelRendererWithReactLooselyLazy,
	PanelRendererNestedInTable,
	PanelFullPageRenderer,
} from './panel.fixture.vr.ap';

snapshot(PanelRenderer);
snapshot(PanelRendererWithReactLooselyLazy);
// Will be re-enabled as part of UTEST-2316.
snapshot.skip(PanelRendererNestedInTable, {
	featureFlags: {
		platform_editor_bordered_panel_nested_in_table: [true, false],
	},
});

snapshot(PanelFullPageRenderer, {
	description: 'full-page renderer should have 24px padding on narrow screen',
	variants: [
		{
			name: 'mobile device',
			device: Device.MOBILE_CHROME,
		},
	],
});

snapshot(PanelRenderer, {
	description: 'full-width renderer should have no padding on narrow screen',
	variants: [
		{
			name: 'mobile device',
			device: Device.MOBILE_CHROME,
		},
	],
});
