import { expect, test } from '@af/integration-testing';

test('names the emoji button and activates it from the keyboard', async ({ page }) => {
	await page.visitExample<typeof import('../../../../examples/a11y-emoji-button.tsx')>(
		'elements',
		'reactions',
		'a11y-emoji-button',
	);

	const button = page.getByRole('button', { name: /^React with .*thumbs.* emoji$/i });
	await expect(button).toBeVisible();
	await page.keyboard.press('Tab');
	await expect(button).toBeFocused();
	await page.keyboard.press('Space');
	await expect(page.getByRole('status')).toHaveText('Thumbs up selected');

	await expect(page).toBeAccessible();
});
