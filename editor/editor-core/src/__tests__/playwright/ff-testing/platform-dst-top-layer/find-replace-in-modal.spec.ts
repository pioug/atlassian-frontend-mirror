import { expect, test } from '@af/integration-testing';

test('Find/replace accepts typing and closes before its modal', async ({ page }) => {
	await page.visitExample<typeof import('../../../../../examples/999-find-replace-in-modal')>(
		'editor',
		'editor-core',
		'find-replace-in-modal',
		{ featureFlag: 'platform-dst-top-layer' },
	);
	await page.getByRole('button', { name: 'Open editor' }).click();
	const modal = page.getByRole('dialog', { name: 'Editor' });
	const editor = modal.locator('.ProseMirror[contenteditable="true"]');
	await editor.fill('first');
	await editor.press('ControlOrMeta+KeyF');

	const find = page.locator('input[name="find"]');
	await expect(find).toBeFocused();
	const popup = modal.locator('[popover]:popover-open').filter({ has: find });
	await expect(popup).toBeVisible();
	await page.keyboard.type('first');
	await expect(find).toHaveValue('first');

	const replace = page.locator('input[name="replace"]');
	await replace.click();
	await page.keyboard.type('second');
	await expect(replace).toHaveValue('second');
	await page.getByTestId('Replace').click();
	await expect(editor).toHaveText('second');
	await editor.click({ position: { x: 4, y: 4 } });
	await expect(find).toBeVisible();
	await expect(editor).toBeFocused();
	await replace.press('Escape');
	await expect(find).toBeHidden();
	await expect(modal).toBeVisible();
	await expect(editor).toBeFocused();
	await editor.press('Escape');
	await expect(modal).toBeHidden();
});
