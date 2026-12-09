import { expect, test } from '@af/integration-testing';

test('opens a named reaction picker with the keyboard and restores focus on Escape', async ({
	page,
}) => {
	await page.visitExample<typeof import('../../../../examples/a11y-reaction-picker.tsx')>(
		'elements',
		'reactions',
		'a11y-reaction-picker',
	);

	const trigger = page.getByRole('button', { name: /add (?:a )?reaction/i });
	await expect(trigger).toHaveAttribute('aria-expanded', 'false');
	await page.keyboard.press('Tab');
	await expect(trigger).toBeFocused();
	await page.keyboard.press('Enter');

	const dialog = page.getByRole('dialog', { name: 'Add reactions' });
	await expect(dialog).toBeVisible();
	await expect(trigger).toHaveAttribute('aria-expanded', 'true');
	await expect(dialog.getByRole('button', { name: /react with .*thumbs/i })).toBeVisible();
	const controlledId = await trigger.getAttribute('aria-controls');
	await expect(dialog).toHaveAttribute('id', controlledId ?? '');
	await expect(page).toBeAccessible();

	await page.keyboard.press('Escape');
	await expect(dialog).toBeHidden();
	await expect(trigger).toHaveAttribute('aria-expanded', 'false');
	await expect(trigger).toBeFocused();
});

test('selects a quick reaction from the keyboard and restores focus', async ({ page }) => {
	await page.visitExample<typeof import('../../../../examples/a11y-reaction-picker.tsx')>(
		'elements',
		'reactions',
		'a11y-reaction-picker',
	);

	const addReaction = page.getByRole('button', { name: /add (?:a )?reaction/i });
	await expect(addReaction).toBeVisible();
	await page.keyboard.press('Tab');
	await expect(addReaction).toBeFocused();
	await page.keyboard.press('Enter');

	const dialog = page.getByRole('dialog', { name: 'Add reactions' });
	const thumbsUp = dialog.getByRole('button', { name: /react with .*thumbs/i });
	await expect(thumbsUp).toBeVisible();
	await page.keyboard.press('Tab');
	await expect(thumbsUp).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page.getByRole('status')).toHaveText('Selected 1f44d');
	await expect(dialog).toBeHidden();
	await expect(addReaction).toBeFocused();
	await expect(page).toBeAccessible();
});

test('exposes searchable emoji choices after expanding the picker', async ({ page }) => {
	await page.visitExample<typeof import('../../../../examples/a11y-reaction-picker.tsx')>(
		'elements',
		'reactions',
		'a11y-reaction-picker',
	);

	const addReaction = page.getByRole('button', { name: /add (?:a )?reaction/i });
	await addReaction.press('Enter');

	const dialog = page.getByRole('dialog', { name: 'Add reactions' });
	const more = dialog.getByRole('button', { name: 'More emojis' });
	await more.press('Enter');
	const search = dialog.getByRole('searchbox', { name: 'Emoji name' });
	await expect(search).toBeVisible();
	await search.fill('thumb');
	await expect(search).toBeFocused();
	await expect(dialog.getByRole('heading', { name: 'Search results' })).toBeVisible();
	await expect(dialog.getByRole('tooltip')).toHaveCount(0);
	await expect(page).toBeAccessible();
});
