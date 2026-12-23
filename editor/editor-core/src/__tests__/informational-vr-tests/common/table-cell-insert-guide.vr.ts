import type { Page } from '@playwright/test';

import { snapshotInformational } from '@af/visual-regression';

import { TableEditorDialog } from './table-menus-in-modal.fixtures.vr.ap';

for (const direction of ['row', 'column'] as const) {
	snapshotInformational(TableEditorDialog, {
		description: `Hovered ${direction} insertion guide in a horizontally scrolled table`,
		featureFlags: { 'platform-dst-top-layer': true },
		drawsOutsideBounds: true,
		prepare: async (page: Page) => {
			const dialog = page.getByRole('dialog', { name: 'Table editor' });
			await dialog.locator('.ProseMirror tr').nth(1).locator('td').last().click();
			await dialog.locator('.pm-table-wrapper').evaluate((wrapper) => {
				wrapper.scrollLeft = wrapper.scrollWidth;
				if (!wrapper.scrollLeft) {
					throw new Error('Expected a horizontally scrolled table');
				}
			});

			const dot =
				direction === 'row'
					? dialog.locator('.pm-table-drag-row-floating-insert-dot').nth(1)
					: dialog
							.locator('.pm-table-drag-columns-floating-insert-dot-wrapper')
							.nth(10)
							.locator('.pm-table-drag-columns-floating-insert-dot')
							.last();
			const bounds = await dot.boundingBox();
			if (!bounds) {
				throw new Error('Insertion dot is missing');
			}
			await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2, {
				steps: 10,
			});
			await dialog.locator('.pm-table-controls__drag-insert-button').hover();
			await dialog.locator(`.pm-table-${direction}-insert-line`).first().waitFor();
			await page
				.getByRole('tooltip')
				.filter({ hasText: `Insert ${direction}` })
				.waitFor();
		},
	});
}
