import { expect, test } from '@af/integration-testing';

test('exposes read-only reaction counts to keyboard users', async ({ page }) => {
	await page.visitExample<typeof import('../../../../examples/a11y-static-reaction.tsx')>(
		'elements',
		'reactions',
		'a11y-static-reaction',
	);

	await expect(page.getByText('Thumbs up reactions')).toBeVisible();
	await expect(page.getByTestId('counter_label_wrapper')).toHaveText('2');
	const reaction = page.getByRole('button', { name: 'Thumbs up reactions 2' });
	await expect(reaction).toBeVisible();
	await page.keyboard.press('Tab');
	await expect(page.getByRole('button', { name: 'Previous control' })).toBeFocused();
	await page.keyboard.press('Tab');
	await expect(reaction).toBeFocused();
	await page.keyboard.press('Tab');
	await expect(page.getByRole('button', { name: 'Next control' })).toBeFocused();

	await expect(page).toBeAccessible();
});
