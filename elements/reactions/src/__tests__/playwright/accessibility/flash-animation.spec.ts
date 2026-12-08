import { expect, test } from '@af/integration-testing';

test('preserves the child button name and keyboard focus during the highlight', async ({
	page,
}) => {
	await page.visitExample<typeof import('../../../../examples/a11y-flash-animation.tsx')>(
		'elements',
		'reactions',
		'a11y-flash-animation',
	);

	const button = page.getByRole('button', { name: 'React to comment' });
	await expect(button).toBeVisible();
	await page.keyboard.press('Tab');
	await expect(button).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page.getByRole('status')).toHaveText('Reaction added');
	await expect(button).toBeFocused();

	await expect(page).toBeAccessible();
});
