import { expect, test } from '@af/integration-testing';

test('hides decorative particles from the accessibility tree', async ({ page }) => {
	await page.visitExample<typeof import('../../../../examples/a11y-reaction-particle-effect.tsx')>(
		'elements',
		'reactions',
		'a11y-reaction-particle-effect',
	);

	const particles = page.locator('[aria-hidden="true"]').filter({ has: page.locator('img') });
	await expect(particles.first()).toBeAttached();
	await expect(page.getByRole('img')).toHaveCount(0);
	await page.keyboard.press('Tab');
	await expect(page.getByRole('button', { name: 'React to comment' })).toBeFocused();

	await expect(page).toBeAccessible();
});
