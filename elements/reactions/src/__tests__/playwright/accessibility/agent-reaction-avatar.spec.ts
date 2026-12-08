import { expect, test } from '@af/integration-testing';

test('exposes named agent and person avatars without adding tab stops', async ({ page }) => {
	await page.visitExample<typeof import('../../../../examples/a11y-agent-reaction-avatar.tsx')>(
		'elements',
		'reactions',
		'a11y-agent-reaction-avatar',
	);

	await expect(page.getByTestId('agent-profile')).toBeVisible();
	await expect(page.getByTestId('agent-person-profile')).toBeVisible();
	await expect(page.getByRole('img', { name: 'Design reviewer' })).toBeVisible();
	await expect(page.getByRole('img', { name: 'Avery Chen' })).toBeVisible();
	await page.keyboard.press('Tab');
	await expect(page.getByRole('button', { name: 'After the avatars' })).toBeFocused();

	await expect(page).toBeAccessible();
});
