import type { Page } from '@playwright/test';

import { snapshotInformational } from '@af/visual-regression';

import { PickerDialog } from './date-status-in-modal.fixtures.vr.ap';

for (const surface of ['Insert menu', 'Element browser']) {
	snapshotInformational(PickerDialog, {
		description: `${surface} in an editor dialog`,
		featureFlags: { 'platform-dst-top-layer': true, platform_editor_slash_command: true },
		mockRequests: [
			{
				urlPattern: 'https://dam-cdn.atl.orangelogic.com/CDNLink/*.png',
				contentType: 'image/svg+xml',
				body: '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="240"><rect width="480" height="240" fill="#e9f2ff"/></svg>',
			},
		],
		drawsOutsideBounds: true,
		mouseReset: true,
		prepare: async (page: Page) => {
			await page.getByRole('button', { name: 'Open with Insert menu' }).click();
			const dialog = page.getByRole('dialog', { name: 'Editor inside Modal' });
			await dialog.getByRole('textbox', { name: /Main content area/u }).click();
			await dialog.getByRole('button', { name: 'Insert elements', exact: true }).click();
			const menu = dialog.locator(':popover-open').getByTestId('registered-insert-menu');
			const viewAll = menu.getByRole('option', { name: 'View all elements' });
			await viewAll.waitFor();
			if (surface === 'Element browser') {
				await viewAll.click();
				await dialog.getByTestId('registered-insert-menu').waitFor({ state: 'detached' });
				await page
					.getByTestId('registry-element-browser-modal')
					.getByRole('option')
					.first()
					.waitFor();
			}
		},
	});
}
