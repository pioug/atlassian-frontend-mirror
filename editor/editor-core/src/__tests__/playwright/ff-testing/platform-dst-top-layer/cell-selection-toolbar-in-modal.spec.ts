import { expect, test, type Page } from '@af/integration-testing';

async function selectCells(page: Page, featureFlag: string) {
	await page.visitExample<
		typeof import('../../../../../examples/999-cell-selection-toolbar-in-modal')
	>('editor', 'editor-core', 'cell-selection-toolbar-in-modal', { featureFlag });
	await page.getByRole('button', { name: 'Open editor' }).click();
	const editor = page.locator('.ProseMirror[contenteditable="true"]');
	await editor.getByText('a', { exact: true }).click();
	await editor.getByText('b', { exact: true }).click({ modifiers: ['Shift'] });

	const popup = page.locator('[data-editor-popup]').filter({
		has: page.locator('[aria-label="Selection toolbar"]'),
	});
	await expect(popup).toBeVisible();
	// The toolbar's offset from the head cell.
	return () =>
		popup.evaluate((element) => {
			const toolbar = element
				.querySelector('[aria-label="Selection toolbar"]')!
				.getBoundingClientRect();
			// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
			const headCell = document.querySelectorAll('.ProseMirror td')[1].getBoundingClientRect();
			return {
				offsetParent:
					element instanceof HTMLElement ? element.offsetParent?.tagName.toLowerCase() : undefined,
				left: toolbar.left - headCell.right,
				top: toolbar.top - headCell.top,
			};
		});
}

test('cell selection toolbar in a modal is where it is on the legacy path', async ({ page }) => {
	const readLegacy = await selectCells(
		page,
		'platform-dst-top-layer=false,platform-dst-top-layer-tooltip=false',
	);
	let legacy = { left: 0, top: 0 };
	await expect(async () => {
		const result = await readLegacy();
		expect(result.offsetParent).toBe('body');
		// Above the head cell, across its right edge.
		expect(result.top).toBeLessThan(0);
		expect(result.left).toBeLessThan(0);
		legacy = result;
	}).toPass();

	const readTopLayer = await selectCells(page, 'platform-dst-top-layer');
	await expect(async () => {
		const result = await readTopLayer();
		expect(result.offsetParent).toBe('dialog');
		expect(Math.abs(result.left - legacy.left)).toBeLessThan(2);
		expect(Math.abs(result.top - legacy.top)).toBeLessThan(2);
	}).toPass();
});
