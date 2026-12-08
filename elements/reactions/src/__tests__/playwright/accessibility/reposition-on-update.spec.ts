import { expect, test } from '@af/integration-testing';

test('preserves focus and the expanded panel content when the picker settings change', async ({
	page,
}) => {
	await page.visitExample<typeof import('../../../../examples/a11y-reposition-on-update.tsx')>(
		'elements',
		'reactions',
		'a11y-reposition-on-update',
	);

	const expand = page.getByRole('button', { name: 'Expand emoji choices' });
	await expect(expand).toBeVisible();
	await page.keyboard.press('Tab');
	await expect(expand).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(expand).toBeFocused();
	await page.keyboard.press('Tab');
	await expect(page.getByRole('button', { name: 'Thumbs up' })).toBeFocused();

	await expect(page).toBeAccessible();
});
