import { expect, test } from '@af/integration-testing';

test('exposes a loading status and readable agent attribution', async ({ page }) => {
	await page.visitExample<typeof import('../../../../examples/a11y-agent-reaction-name.tsx')>(
		'elements',
		'reactions',
		'a11y-agent-reaction-name',
		{ featureFlag: 'platform_reactions_agent_name_skeleton' },
	);

	await expect(page.getByText('Design reviewer with Avery Chen')).toBeVisible();
	await expect(page.getByRole('status', { name: 'Loading...' })).toBeVisible();

	await expect(page).toBeAccessible();
});
