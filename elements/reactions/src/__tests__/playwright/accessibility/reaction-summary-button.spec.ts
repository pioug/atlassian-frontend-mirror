import { expect, test } from '@af/integration-testing';

test('announces the total reaction count and expanded state', async ({ page }) => {
	await page.visitExample<typeof import('../../../../examples/a11y-reaction-summary-button.tsx')>(
		'elements',
		'reactions',
		'a11y-reaction-summary-button',
	);

	const summary = page.getByRole('button', { name: 'View all user reactions, 10 reactions' });
	await expect(summary).toHaveAttribute('aria-expanded', 'false');
	await page.keyboard.press('Tab');
	await expect(summary).toBeFocused();
	await page.keyboard.press('Space');
	await expect(summary).toHaveAttribute('aria-expanded', 'true');
	await expect(page.getByText('Reaction summary opened')).toBeVisible();

	await expect(page).toBeAccessible();
});
