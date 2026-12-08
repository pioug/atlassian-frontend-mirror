import { expect, test } from '@af/integration-testing';

test('exposes reactor names and a named action for overflow', async ({ page }) => {
	await page.visitExample<typeof import('../../../../examples/a11y-reaction-tooltip.tsx')>(
		'elements',
		'reactions',
		'a11y-reaction-tooltip',
	);

	await page.getByRole('button', { name: 'Show reactors' }).hover();
	const tooltip = page.getByTestId('render-reactionTooltip');
	await expect(tooltip.getByRole('listitem')).toHaveText([
		'Grinning face',
		'Zoe Foster',
		'and one other',
	]);
	const showAll = tooltip.getByRole('button', { name: 'and one other' });
	await expect(showAll).toBeVisible();
	await expect(page).toBeAccessible();
	await showAll.click();
	await expect(page.getByRole('status')).toHaveText('Full reactor list requested');
});
