import { expect, test } from '@af/integration-testing';

test('exposes an associated tab panel and a list of reactors in reading order', async ({
	page,
}) => {
	await page.visitExample<typeof import('../../../../examples/a11y-reaction-view.tsx')>(
		'elements',
		'reactions',
		'a11y-reaction-view',
	);

	const panel = page.getByRole('tabpanel', { name: 'Grinning face reactors' });
	await expect(panel.getByRole('listitem')).toHaveText([
		/Design reviewer with Avery Chen/,
		'Zoe Foster',
	]);
	await expect(
		page.getByRole('tab', { name: 'Grinning face reactors', selected: true }),
	).toBeVisible();

	await expect(page).toBeAccessible();
});
