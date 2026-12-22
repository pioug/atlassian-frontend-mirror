import type { Page } from '@playwright/test';

import { snapshotInformational } from '@af/visual-regression';

import { TableEditorDialog } from './table-menus-in-modal.fixtures.vr.ap';

for (const [menu, bounded] of [
	['cell', false],
	['row', false],
	['column', false],
	['row', true],
	['column', true],
] as const) {
	snapshotInformational(TableEditorDialog, {
		description: `Open ${bounded ? 'bounded ' : ''}${menu} menu in a horizontally scrolled table dialog`,
		featureFlags: {
			'platform-dst-top-layer': true,
			'platform-dst-new-menu': false,
			platform_editor_contextual_menu_bounds: bounded,
		},
		drawsOutsideBounds: true,
		prepare: async (page: Page) => {
			const dialog = page.getByRole('dialog', { name: 'Table editor' });
			const cell = dialog.locator('.ProseMirror tr').nth(1).locator('td').last();
			await cell.click();
			await cell.hover();
			if (menu === 'cell') {
				await dialog.getByRole('button', { name: 'Cell options' }).click();
				await dialog.getByRole('menuitem', { name: 'Alignment' }).click();
				await dialog.getByText('Middle', { exact: true }).waitFor();
			} else {
				const handle = menu === 'row' ? 'table-floating-row-1' : 'table-floating-column-11';
				await dialog
					.getByTestId(`${handle}-drag-handle`)
					.getByTestId('table-drag-handle-button')
					.click();
				await dialog
					.locator(':popover-open')
					.getByRole('menuitem', { name: 'Background color' })
					.waitFor();
			}
		},
	});
}
