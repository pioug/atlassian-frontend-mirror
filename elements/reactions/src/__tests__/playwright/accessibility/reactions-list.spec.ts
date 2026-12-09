import { expect, test } from '@af/integration-testing';

test('exposes only the selected reaction list in its named tab panel', async ({ page }) => {
	await page.visitExample<typeof import('../../../../examples/a11y-reactions-list.tsx')>(
		'elements',
		'reactions',
		'a11y-reactions-list',
	);

	const tab = page.getByRole('tab', { name: 'Grinning face', selected: true });
	const panel = page.getByRole('tabpanel', { name: 'Grinning face' });
	await expect(tab).toBeVisible();
	await expect(panel.getByRole('listitem')).toHaveText([
		/Design reviewer with Avery Chen/,
		'Zoe Foster',
	]);
	await expect(page.getByText('Casey Park')).toHaveCount(0);

	await expect(page).toBeAccessible();
});
