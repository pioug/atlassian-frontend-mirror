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
