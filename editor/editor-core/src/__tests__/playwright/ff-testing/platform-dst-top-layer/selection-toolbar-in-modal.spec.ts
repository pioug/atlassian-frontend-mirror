import { expect, test, type Page } from '@af/integration-testing';

type Rect = { bottom: number; left: number; right: number; top: number };

async function selectText(page: Page, featureFlag: string) {
	await page.visitExample<typeof import('../../../../../examples/999-selection-toolbar-in-modal')>(
		'editor',
		'editor-core',
		'selection-toolbar-in-modal',
		{ featureFlag },
	);
	await page.getByRole('button', { name: 'Open editor' }).click();
	const editor = page.locator('.ProseMirror[contenteditable="true"]');
	await editor.click();
	await page.keyboard.type('Select some text in this editor');
	await editor.getByText('Select some text').dblclick({ position: { x: 60, y: 5 } });

	const popup = page.locator('[data-editor-popup]').filter({
		has: page.locator('[aria-label="Selection toolbar"]'),
	});
	await expect(popup).toBeVisible();
	return () =>
		popup.evaluate((element) => {
			const toRect = ({ top, left, right, bottom }: DOMRect): Rect => ({
				top,
				left,
				right,
				bottom,
			});
			const toolbar = element.querySelector('[aria-label="Selection toolbar"]')!;
			return {
				offsetParent:
					element instanceof HTMLElement ? element.offsetParent?.tagName.toLowerCase() : undefined,
				toolbar: toRect(toolbar.getBoundingClientRect()),
				selection: toRect(window.getSelection()!.getRangeAt(0).getBoundingClientRect()),
			};
		});
}

test('selection toolbar in a modal is where it is on the legacy path', async ({ page }) => {
	const readLegacy = await selectText(
		page,
		'platform-dst-top-layer=false,platform-dst-top-layer-tooltip=false',
	);
	// The toolbar's offset from the selection, so a small change in the selection does not matter.
	let legacy = { left: 0, top: 0 };
	await expect(async () => {
		const result = await readLegacy();
		expect(result.offsetParent).toBe('body');
		const { toolbar, selection } = result;
		expect(toolbar.left).toBeLessThan(selection.right);
		expect(toolbar.right).toBeGreaterThan(selection.left);
		expect(selection.top - toolbar.bottom).toBeGreaterThanOrEqual(0);
		expect(selection.top - toolbar.bottom).toBeLessThan(40);
		legacy = { left: toolbar.left - selection.left, top: toolbar.top - selection.top };
	}).toPass();

	const readTopLayer = await selectText(page, 'platform-dst-top-layer');
	await expect(async () => {
		const { offsetParent, toolbar, selection } = await readTopLayer();
		expect(offsetParent).toBe('dialog');
		expect(Math.abs(toolbar.left - selection.left - legacy.left)).toBeLessThan(2);
		expect(Math.abs(toolbar.top - selection.top - legacy.top)).toBeLessThan(2);
	}).toPass();
});
