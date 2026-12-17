import { type Page } from '@af/integration-testing';
// The generated suite has its own `expect`.
import { expect as playwrightExpect, snapshotInformational } from '@af/visual-regression';

import VrAuiLayerOverDialog from '../../examples/89-vr-aui-layer-over-dialog.vr.ap';

async function openLegacyOverDialog({ page }: { page: Page }): Promise<void> {
	await page.getByTestId('dialog-trigger').click();
	await playwrightExpect(page.getByTestId('dialog')).toBeVisible();
	await page.getByTestId('legacy-trigger').click();
	await playwrightExpect(page.getByTestId('legacy-layer')).toBeVisible();
}

snapshotInformational(VrAuiLayerOverDialog, {
	description: 'a legacy dialog and its blanket over the dialog',
	drawsOutsideBounds: true,
	prepare: async (page: Page) => {
		await openLegacyOverDialog({ page });
		await playwrightExpect(page.getByTestId('legacy-field')).toBeFocused();
	},
});

snapshotInformational(VrAuiLayerOverDialog, {
	description: 'a nested legacy dialog over the first one',
	drawsOutsideBounds: true,
	prepare: async (page: Page) => {
		await openLegacyOverDialog({ page });
		await page.getByTestId('legacy-open-nested').click();
		await playwrightExpect(page.getByTestId('nested-legacy-field')).toBeFocused();
	},
});
