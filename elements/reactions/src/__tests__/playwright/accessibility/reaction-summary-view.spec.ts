import { expect, test } from '@af/integration-testing';

test('opens the reaction list with the keyboard and dismisses it on Escape', async ({ page }) => {
	await page.visitExample<typeof import('../../../../examples/a11y-reaction-summary-view.tsx')>(
		'elements',
		'reactions',
		'a11y-reaction-summary-view',
	);

	const summary = page.getByRole('button', { name: 'View all user reactions, 10 reactions' });
	await expect(summary).toHaveAttribute('aria-expanded', 'false');
	await page.keyboard.press('Tab');
	await expect(summary).toBeFocused();
	await page.keyboard.press('Enter');

	const tray = page.getByTestId('render-summary-view-popup');
	await expect(summary).toHaveAttribute('aria-expanded', 'true');
	await expect(tray.getByRole('listitem')).toHaveCount(2);
	await expect(tray.getByRole('button', { pressed: true })).toHaveAccessibleName(/8 .*thumbs/i);
	await expect(page).toBeAccessible();

	await page.keyboard.press('Escape');
	await expect(tray).toBeHidden();
	await expect(summary).toHaveAttribute('aria-expanded', 'false');
	await expect(summary).toBeFocused();
});
