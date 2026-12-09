import type { Page } from '@playwright/test';

import { snapshotInformational } from '@af/visual-regression';

import { CompositionVR } from '../../../../../examples/composition.vr.ap';

snapshotInformational(CompositionVR, {
	description: 'above md breakpoint - side nav expanded',
	prepare: async (page: Page) => {
		await page.setViewportSize({
			width: 1024,
			height: 768,
		});
	},
});

snapshotInformational(CompositionVR, {
	description: 'above md breakpoint - side nav flyout',
	prepare: async (page: Page) => {
		await page.setViewportSize({
			width: 1024,
			height: 768,
		});

		await page.getByRole('button', { name: 'Collapse sidebar' }).click();
		await page.getByRole('search').hover();
		await page.getByRole('button', { name: 'Expand sidebar' }).hover();
		await page.getByLabel('Sidebar').waitFor({ state: 'visible' });
		await page.getByRole('tooltip').waitFor({ state: 'visible' });
	},
});

snapshotInformational(CompositionVR, {
	description: 'below md breakpoint - side nav expanded',
	prepare: async (page: Page) => {
		await page.setViewportSize({
			width: 1023,
			height: 768,
		});

		await page.getByRole('button', { name: 'Expand sidebar' }).click();
		// The click leaves the pointer over the toggle button, so wait for its tooltip before capture.
		await page.getByRole('tooltip').waitFor({ state: 'visible' });
	},
});
