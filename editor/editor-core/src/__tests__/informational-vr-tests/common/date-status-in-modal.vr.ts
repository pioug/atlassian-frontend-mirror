import type { Page } from '@playwright/test';

import { snapshotInformational } from '@af/visual-regression';

import { PickerDialog } from './date-status-in-modal.fixtures.vr.ap';

for (const picker of ['date', 'status']) {
	snapshotInformational(PickerDialog, {
		description: `Open ${picker} picker in an editor dialog`,
		featureFlags: { 'platform-dst-top-layer': true },
		mockUTCDate: 'Wed, 15 May 2024 12:00:00 GMT',
		drawsOutsideBounds: true,
		prepare: async (page: Page) => {
			await page.getByRole('button', { name: 'Open modal' }).click();
			const modal = page.getByRole('dialog', { name: 'Editor inside Modal' });
			await modal.locator('.ProseMirror').click();
			await page.keyboard.type(`/${picker}`);
			await modal
				.getByRole('option', { name: new RegExp(picker, 'iu') })
				.first()
				.click();
			await modal.locator(':popover-open input:focus').waitFor();
		},
	});
}
