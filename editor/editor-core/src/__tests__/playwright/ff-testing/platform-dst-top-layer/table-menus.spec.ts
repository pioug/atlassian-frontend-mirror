import { expect, test, type Page } from '@af/integration-testing';

async function openCellMenu(page: Page, featureFlag: string) {
	await page.visitExample<typeof import('../../../../../examples/999-table-menus-in-modal')>(
		'editor',
		'editor-core',
		'table-menus-in-modal',
		{ featureFlag },
	);
	const dialog = page.getByRole('dialog', { name: 'Table editor' });
	const wrapper = dialog.locator('.pm-table-wrapper');
	await expect(wrapper).toBeVisible();
	expect(
		await wrapper.evaluate((el) => {
			el.scrollLeft = el.scrollWidth;
			return el.scrollLeft;
		}),
	).toBeGreaterThan(0);
	const cells = dialog.locator('tr').nth(1).locator('td');
	const cell = cells.last();
	const trigger = dialog.getByRole('button', { name: 'Cell options' });
	await cell.click();
	await trigger.click();
	return {
		dialog,
		cells,
		cell,
		trigger,
		alignment: page.getByRole('menuitem', { name: 'Alignment' }),
	};
}

test('toggles the legacy cell menu after scrolling with the gate off', async ({ page }) => {
	const { dialog, trigger, alignment } = await openCellMenu(page, 'platform-dst-top-layer=false');
	await expect(alignment).toBeVisible();
	await expect(dialog.getByRole('menuitem', { name: 'Alignment' })).toHaveCount(0);
	await trigger.click();
	await expect(alignment).toBeHidden();
});

test('applies alignment to the selected cell and returns to its menu on Escape', async ({
	page,
}) => {
	const { dialog, cells, cell, trigger, alignment } = await openCellMenu(
		page,
		'platform-dst-top-layer',
	);
	await alignment.click();
	await page.getByText('Bottom', { exact: true }).click();
	await expect(cell).toHaveAttribute('data-valign', 'bottom');
	await expect(cells.first()).not.toHaveAttribute('data-valign', 'bottom');
	await cell.click();
	await trigger.click();
	await alignment.focus();
	await page.keyboard.press('Enter');
	await expect(page.getByText('Middle', { exact: true })).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(page.getByText('Middle', { exact: true })).toBeHidden();
	await expect(alignment).toBeFocused();
	await expect(dialog).toBeVisible();
});

for (const [direction, handleId, otherRow, otherColumn] of [
	['row', 'table-floating-row-1-drag-handle', 1, 0],
	['column', 'table-floating-column-11-drag-handle', 0, 11],
] as const) {
	test(`changes the selected ${direction}'s background inside the dialog`, async ({ page }) => {
		await page.visitExample<typeof import('../../../../../examples/999-table-menus-in-modal')>(
			'editor',
			'editor-core',
			'table-menus-in-modal',
			{
				featureFlag: 'platform-dst-top-layer',
			},
		);
		const dialog = page.getByRole('dialog', { name: 'Table editor' });
		const rows = dialog.locator('.ProseMirror tr');
		const target = rows.nth(1).locator('td').last();
		await target.click();
		await target.hover();
		const handle = dialog.getByTestId(handleId).getByTestId('table-drag-handle-button');
		await handle.click();
		const background = dialog.getByRole('menuitem', { name: 'Background color' });
		await background.click();
		const swatch = dialog.getByRole('radio').nth(1);
		await swatch.click();
		await expect(target).toHaveAttribute('data-cell-background', /#.+/u);
		const sameSelection = rows.nth(otherRow).locator('td').nth(otherColumn);
		await expect(sameSelection).toHaveAttribute(
			'data-cell-background',
			(await target.getAttribute('data-cell-background'))!,
		);
		await expect(rows.first().locator('td').first()).not.toHaveAttribute(
			'data-cell-background',
			(await target.getAttribute('data-cell-background'))!,
		);
	});
}
