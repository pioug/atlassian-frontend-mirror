import { expect, test } from '@af/integration-testing';

test('keeps the 300px minimum card column width in wide containers', async ({ page }) => {
	await page.visitExample<typeof import('../../examples/TeamContainers.example.tsx')>(
		'people-and-teams',
		'teams-public',
		'TeamContainers',
	);

	const cards = [
		page.getByRole('listitem').filter({ hasText: 'Jira Project' }),
		page.getByRole('listitem').filter({ hasText: 'Confluence Space' }),
	];

	for (const card of cards) {
		await expect(card).toBeVisible();
		const box = await card.boundingBox();
		expect(box?.width).toBeGreaterThanOrEqual(300);
	}
});
