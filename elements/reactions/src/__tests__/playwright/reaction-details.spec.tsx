import { expect, test } from '@af/integration-testing';

test.beforeEach(async ({ page }) => {
	await page.visitExample<typeof import('../../../examples/09-reaction-details.tsx')>(
		'elements',
		'reactions',
		'reaction-details',
	);
});

test('shows overflow in the tooltip and opens the complete list of reactors', async ({ page }) => {
	await page.locator('button[data-emoji-button-id="1f44d"]').hover();

	const tooltip = page.getByTestId('render-reactionTooltip');
	await expect(tooltip.getByText('Research assistant with Ada')).toBeVisible();
	await expect(tooltip.getByText('Finn')).toHaveCount(0);
	await tooltip.getByRole('button', { name: 'and one other' }).click();

	const dialog = page.getByRole('dialog');
	await expect(dialog.getByRole('heading', { name: '14 total reactions' })).toBeVisible();
	await expect(dialog.getByText('Finn')).toBeVisible();
	await expect(dialog.getByTestId('agent-profile')).toBeVisible();
	await expect(dialog.getByTestId('agent-person-profile')).toBeVisible();
});

test('switches reactor lists from the dialog tabs and closes with Escape', async ({ page }) => {
	await page.locator('button[data-emoji-button-id="1f44d"]').hover();
	await page.getByRole('button', { name: 'and one other' }).click();

	const dialog = page.getByRole('dialog');
	const fire = dialog.getByTestId('1f525').getByRole('tab');
	await fire.click();
	await expect(fire).toHaveAttribute('aria-selected', 'true');
	await expect(dialog.getByText('Grace')).toBeVisible();
	await expect(dialog.getByText('Research assistant with Ada')).toHaveCount(0);

	await fire.press('Escape');
	await expect(dialog).toBeHidden();
});

test('navigates between pages of reaction tabs', async ({ page }) => {
	await page.locator('button[data-emoji-button-id="1f44d"]').hover();
	await page.getByRole('button', { name: 'and one other' }).click();

	const dialog = page.getByRole('dialog');
	const nextPage = dialog.getByRole('button', { name: 'Right Navigate' });
	const previousPage = dialog.getByRole('button', { name: 'Left Navigate' });
	await expect(dialog.getByRole('tab')).toHaveCount(8);
	await expect(previousPage).toBeHidden();
	await nextPage.click();

	await expect(dialog.getByRole('tab')).toHaveCount(1);
	await expect(dialog.getByRole('tab', { selected: true })).toBeVisible();
	await expect(nextPage).toBeHidden();
	await previousPage.click();

	await expect(dialog.getByRole('tab')).toHaveCount(8);
	await expect(dialog.getByTestId('1f44d').getByRole('tab')).toHaveAttribute(
		'aria-selected',
		'true',
	);
});
