import type { Page } from '@playwright/test';

import { snapshotInformational } from '@af/visual-regression';

import { EditorDialog } from './find-replace-in-modal.fixtures.vr.ap';

snapshotInformational(EditorDialog, {
	description: 'Find/replace open in an editor dialog',
	featureFlags: { 'platform-dst-top-layer': true },
	drawsOutsideBounds: true,
	prepare: async (page: Page) => {
		await page.getByRole('button', { name: 'Open editor' }).click();
		const dialog = page.getByRole('dialog', { name: 'Editor' });
		await dialog.locator('.ProseMirror').press('ControlOrMeta+KeyF');
		await dialog.locator('[popover]:popover-open input[name="find"]').waitFor();
	},
});
