import { expect, test } from '@af/integration-testing';

test('exposes the toggle name and updates the pressed state through the keyboard', async ({
	page,
}) => {
	await page.visitExample<typeof import('../../../../examples/a11y-reaction-button.tsx')>(
		'elements',
		'reactions',
		'a11y-reaction-button',
	);

	const button = page.getByRole('button', { name: 'Thumbs up', pressed: false });
	await expect(button).toBeVisible();
	await page.keyboard.press('Tab');
	await expect(button).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page.getByRole('button', { name: 'Thumbs up', pressed: true })).toBeFocused();

	await expect(page).toBeAccessible();
});
