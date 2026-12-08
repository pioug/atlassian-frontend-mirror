import { expect, test } from '@af/integration-testing';

test('preserves the heading and keyboard controls inside the boundary', async ({ page }) => {
	await page.visitExample<typeof import('../../../../examples/a11y-ufo-error-boundary.tsx')>(
		'elements',
		'reactions',
		'a11y-ufo-error-boundary',
	);

	await expect(page.getByRole('heading', { name: 'Reactions', level: 2 })).toBeVisible();
	await page.keyboard.press('Tab');
	await expect(page.getByRole('button', { name: 'View reactors' })).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page.getByRole('status')).toHaveText('Reactor list requested');

	await expect(page).toBeAccessible();
});
