import { expect, test } from '@af/integration-testing';

test('groups quick reactions and exposes their keyboard navigation order', async ({ page }) => {
	await page.visitExample<typeof import('../../../../examples/a11y-selector.tsx')>(
		'elements',
		'reactions',
		'a11y-selector',
	);

	const selector = page.getByRole('group', { name: 'Add reactions' });
	const grinning = selector.getByRole('button', { name: /react with .*grinning/i });
	const thumbsUp = selector.getByRole('button', { name: /react with .*thumbs/i });
	await expect(grinning).toBeVisible();
	await expect(thumbsUp).toBeVisible();
	await page.keyboard.press('Tab');
	await expect(grinning).toBeFocused();
	await page.keyboard.press('Tab');
	await expect(thumbsUp).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page.getByRole('status')).toHaveText(':thumbsup:');
	await page.keyboard.press('Tab');
	await expect(selector.getByRole('button', { name: 'More emojis' })).toBeFocused();

	await expect(page).toBeAccessible();
});
