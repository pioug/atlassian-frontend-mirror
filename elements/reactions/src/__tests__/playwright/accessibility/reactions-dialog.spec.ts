import { expect, test } from '@af/integration-testing';

test('names the modal and returns keyboard focus to its opener on Escape', async ({ page }) => {
	await page.visitExample<typeof import('../../../../examples/a11y-reactions-dialog.tsx')>(
		'elements',
		'reactions',
		'a11y-reactions-dialog',
	);

	const opener = page.getByRole('button', { name: 'View reactors' });
	await expect(opener).toBeVisible();
	await page.keyboard.press('Tab');
	await expect(opener).toBeFocused();
	await page.keyboard.press('Enter');
	const modal = page.getByRole('dialog', { name: '10 total reactions' });
	await expect(modal).toBeVisible();
	await expect(modal.getByRole('button', { name: /close/i })).toBeVisible();
	await expect(modal.getByRole('tab', { selected: true })).toBeVisible();
	await expect(modal.getByRole('tabpanel').getByText('Zoe Foster')).toBeVisible();
	await expect(page).toBeAccessible();
	await page.keyboard.press('Escape');
	await expect(modal).toBeHidden();
	await expect(opener).toBeFocused();
});

test('switches the modal reactor list using the keyboard tabs', async ({ page }) => {
	await page.visitExample<typeof import('../../../../examples/a11y-reactions-dialog.tsx')>(
		'elements',
		'reactions',
		'a11y-reactions-dialog',
	);

	await page.getByRole('button', { name: 'View reactors' }).press('Enter');
	const modal = page.getByRole('dialog', { name: '10 total reactions' });
	const selected = modal.getByRole('tab', { selected: true });
	await expect(selected).toHaveAccessibleName(/grinning/i);
	await expect(page).toBeAccessible();

	await selected.press('ArrowRight');
	await page.keyboard.press('Enter');
	await expect(modal.getByRole('tab', { selected: true })).toHaveAccessibleName(/thumbs/i);
	await expect(modal.getByRole('tabpanel').getByRole('listitem')).toHaveText('Casey Park');
});
