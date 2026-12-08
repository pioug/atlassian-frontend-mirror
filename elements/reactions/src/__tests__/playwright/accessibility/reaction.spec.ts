import { expect, test } from '@af/integration-testing';

test('announces the reaction count and pressed state as it toggles', async ({ page }) => {
	await page.visitExample<typeof import('../../../../examples/a11y-reaction.tsx')>(
		'elements',
		'reactions',
		'a11y-reaction',
	);

	const initial = page.getByRole('button', {
		name: /^8 .*thumbs.* emojis\. React with/i,
		pressed: false,
	});
	await expect(initial).toBeVisible();
	await page.keyboard.press('Tab');
	await expect(initial).toBeFocused();
	await page.keyboard.press('Space');
	await expect(
		page.getByRole('button', { name: /^9 .*thumbs.* emojis\. React with/i, pressed: true }),
	).toBeFocused();

	await expect(page).toBeAccessible();
});
