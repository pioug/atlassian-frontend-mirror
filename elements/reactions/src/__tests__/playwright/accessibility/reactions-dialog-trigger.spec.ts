import { expect, test } from '@af/integration-testing';

test('provides the full reactor list action to keyboard users', async ({ page }) => {
	await page.visitExample<typeof import('../../../../examples/a11y-reactions-dialog-trigger.tsx')>(
		'elements',
		'reactions',
		'a11y-reactions-dialog-trigger',
	);

	const button = page.getByRole('button', { name: 'View all user reactions' });
	await expect(button).toBeVisible();
	await page.keyboard.press('Tab');
	await expect(button).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page.getByRole('status')).toHaveText('Reactor list requested');

	await expect(page).toBeAccessible();
});
