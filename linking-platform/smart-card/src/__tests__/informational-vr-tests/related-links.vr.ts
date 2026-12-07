import type { Locator, Page } from '@playwright/test';

import { snapshotInformational } from '@af/visual-regression';

import RelatedLinksResolvedView from '../../../examples/vr-related-links-modal/vr-related-links-modal-resolved-view.vr.ap';

// TODO(top-layer): flaky with the gate off too, so not proven to be a top-layer change. With the
// gate on, the last list item and the hover fill differed. Not known yet: whether the gate plays a
// part. Needs a look.
snapshotInformational(RelatedLinksResolvedView, {
	prepare: async (page: Page, _component: Locator) => {
		await page.getByTestId('incoming-related-links-list-item-0').first().hover();
	},
	drawsOutsideBounds: true,
	description: 'resolved - hover state',
	states: [
		{
			state: 'focused',
			selector: {
				byRole: 'dialog',
			},
		},
	],
	variants: [
		{
			name: 'light mode',
			environment: {
				colorScheme: 'light',
			},
		},
	],
	featureFlags: { 'platform-dst-top-layer': false },
});

snapshotInformational(RelatedLinksResolvedView, {
	prepare: async (page: Page, _component: Locator) => {
		await page.getByTestId('incoming-related-links-list-item-0').first().click();
		await page.waitForLoadState('networkidle');
	},
	drawsOutsideBounds: true,
	description: 'resolved - selected state',
	states: [
		{
			state: 'focused',
			selector: {
				byRole: 'dialog',
			},
		},
	],
	variants: [
		{
			name: 'light mode',
			environment: {
				colorScheme: 'light',
			},
		},
	],
	featureFlags: {},
});
