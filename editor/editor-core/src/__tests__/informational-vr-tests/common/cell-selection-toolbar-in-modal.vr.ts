import { expect as playwrightExpect, type Page } from '@playwright/test';

import { snapshotInformational } from '@af/visual-regression';

import { TableInModal } from './cell-selection-toolbar-in-modal.fixtures.vr.ap';

// The cell selection toolbar is at the same place on both paths. With the top layer, the popups
// mount point is in the `<dialog>`. A pointer makes the selection, as a user does.
snapshotInformational(TableInModal, {
	description: 'Cell selection toolbar in a modal',
	featureFlags: { 'platform-dst-top-layer': [true, false] },
	drawsOutsideBounds: true,
	prepare: async (page: Page) => {
		await page.getByRole('button', { name: 'Open editor' }).click();
		const editor = page.locator('.ProseMirror[contenteditable="true"]');
		await editor.getByText('a', { exact: true }).click();
		await editor.getByText('b', { exact: true }).click({ modifiers: ['Shift'] });
		const toolbar = page.locator('[aria-label="Selection toolbar"]');
		// The popup places itself again when the toolbar resizes. Wait until it stops moving.
		let last = '';
		await playwrightExpect
			.poll(async () => {
				const box = JSON.stringify(await toolbar.boundingBox());
				const isStill = box === last;
				last = box;
				return isStill;
			})
			.toBe(true);
		await page.mouse.move(0, 0);
	},
});
