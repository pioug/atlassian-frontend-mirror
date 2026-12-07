import { expect, test } from '@af/integration-testing';

test('adds and removes the same quick reaction using the keyboard', async ({ page }) => {
	await page.visitExample<typeof import('../../../examples/01-connected-reactions-view.tsx')>(
		'elements',
		'reactions',
		'connected-reactions-view',
	);

	const reactions = page.getByTestId('render-reactions').first();
	const thumbsUp = reactions.locator('button[data-emoji-button-id="atlassian-thumbs_up"]');
	await expect(reactions.locator('button[data-emoji-button-id="1f525"]')).toBeVisible();
	await expect(thumbsUp).toHaveCount(0);
	const trigger = reactions.getByRole('button', { name: 'Add a reaction' });
	await trigger.press('Enter');

	const picker = page.getByTestId('reactionPickerPanel-testid');
	await expect(picker).toBeVisible();
	await picker.getByRole('button', { name: /:thumbs_up:/ }).press('Enter');

	await expect(picker).toBeHidden();
	await expect(thumbsUp).toHaveAttribute('aria-pressed', 'true');
	await thumbsUp.press('Enter');
	await expect(thumbsUp).toHaveCount(0);
});

test('opens the full picker and dismisses it with Escape', async ({ page }) => {
	await page.visitExample<typeof import('../../../examples/08-reaction-picker-only.tsx')>(
		'elements',
		'reactions',
		'reaction-picker-only',
	);

	const trigger = page.getByRole('button', { name: 'Add a reaction' }).first();
	await trigger.click();
	await page.getByTestId('show-more-button').click();

	const search = page.getByRole('dialog', { name: 'Emoji picker' }).getByRole('searchbox');
	await expect(search).toBeVisible();
	await search.press('Escape');

	await expect(search).toBeHidden();
	await expect(trigger).toBeFocused();
});
