import { expect, test } from '@af/integration-testing';

test('exposes the more emoji action and supports keyboard activation', async ({ page }) => {
	await page.visitExample<typeof import('../../../../examples/a11y-show-more.tsx')>(
		'elements',
		'reactions',
		'a11y-show-more',
	);

	const button = page.getByRole('button', { name: /more emoji/i });
	await expect(button).toBeVisible();
	await page.keyboard.press('Tab');
	await expect(button).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page.getByRole('status')).toHaveText('More emojis opened');

	await expect(page).toBeAccessible();
});
