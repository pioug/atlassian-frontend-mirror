import { expect, test } from '@af/integration-testing';

test.beforeEach(async ({ page }) => {
	await page.visitExample<typeof import('../../../examples/07-summary-reactions.tsx')>(
		'elements',
		'reactions',
		'summary-reactions',
	);
});

test('shows the reactions and their counts when the summary opens', async ({ page }) => {
	const summary = page
		.getByTestId('reaction-summary-populated-example')
		.getByTestId('reaction-summary-button');
	await expect(summary).toBeVisible();
	await summary.press('Enter');

	const tray = page.getByTestId('render-summary-view-popup');
	await expect(tray).toBeVisible();
	await expect(tray.getByText('99', { exact: true })).toBeVisible();
	await expect(tray.getByText('44', { exact: true })).toBeVisible();

	await page.keyboard.press('Escape');
	await expect(tray).toBeHidden();
});

test('opens the full picker from a summary that allows adding reactions', async ({ page }) => {
	const summary = page
		.getByTestId('reaction-summary-editable-example')
		.getByTestId('reaction-summary-button');
	await summary.press('Enter');

	const tray = page.getByTestId('render-summary-view-popup');
	await expect(tray).toBeVisible();
	await tray.getByTestId('render-trigger-button').click();
	await expect(tray).toBeHidden();
	const picker = page.getByRole('dialog', { name: 'Emoji picker' });
	await expect(picker.getByRole('searchbox')).toBeVisible();
});

test('keeps the count unchanged when viewing a read-only reaction', async ({ page }) => {
	const readOnlySummary = page
		.getByTestId('reaction-summary-read-only-example')
		.getByTestId('reaction-summary-button');
	await readOnlySummary.press('Enter');

	const tray = page.getByTestId('render-summary-view-popup');
	const heart = tray.locator('button[data-emoji-id="2764"]');
	const addReaction = tray.getByRole('button', { name: /^Add a reaction\b/ });
	await expect(heart).toHaveText('44');
	await page.clock.install();
	await heart.press('Enter');
	await expect(heart).toBeFocused();

	// Advance past the example client's 500 ms response and the batched render.
	await page.clock.runFor(1000);
	await expect(heart).toHaveText('44');
	await expect(addReaction).toHaveCount(0);
	await readOnlySummary.press('Enter');
	await expect(tray).toBeHidden();

	const editableSummary = page
		.getByTestId('reaction-summary-editable-example')
		.getByTestId('reaction-summary-button');
	await editableSummary.press('Enter');
	await expect(addReaction).toBeVisible();
	await expect(heart).toHaveText('44');
	await heart.press('Enter');
	await expect(heart).toHaveText('45');
	await expect(heart).toHaveAttribute('aria-pressed', 'true');
});
