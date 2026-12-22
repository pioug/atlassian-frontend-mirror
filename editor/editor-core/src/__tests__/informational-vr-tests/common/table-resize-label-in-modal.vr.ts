import { expect as expectTable, type Page } from '@playwright/test';

import { snapshotInformational } from '@af/visual-regression';

import { TableResizeLabelInModal } from './table-resize-label-in-modal.fixtures.vr.ap';

snapshotInformational(TableResizeLabelInModal, {
	description: 'Full-width label while resizing a table in a scrolled dialog',
	featureFlags: { 'platform-dst-top-layer': [false, true] },
	drawsOutsideBounds: true,
	prepare: async (page: Page) => {
		const dialog = page.getByRole('dialog', { name: 'Table editor' });
		const wrapper = dialog.locator('.pm-table-wrapper').nth(1);
		await expectTable
			.poll(() =>
				wrapper.evaluate((element) => {
					element.scrollIntoView({ block: 'center' });
					element.scrollLeft = (element.scrollWidth - element.clientWidth) / 3;
					return element.scrollLeft;
				}),
			)
			.toBeGreaterThan(0);
		await wrapper.hover();
		const handle = dialog.locator('.resizer-handle.right').nth(1);
		await handle.hover();
		const bounds = await handle.boundingBox();
		if (!bounds) {
			throw new Error('Missing table resize handle');
		}
		await page.mouse.down();
		await page.mouse.move(bounds.x + bounds.width / 2 + 35, bounds.y + bounds.height / 2, {
			steps: 10,
		});
		await page.getByTestId('popup-wrapper').getByText('Full-width', { exact: true }).waitFor();
	},
});
