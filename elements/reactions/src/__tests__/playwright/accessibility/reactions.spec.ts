import { expect, test } from '@af/integration-testing';

test('exposes the reaction controls in order and lets keyboard users open the picker', async ({
	page,
}) => {
	await page.visitExample<typeof import('../../../../examples/a11y-reactions.tsx')>(
		'elements',
		'reactions',
		'a11y-reactions',
	);

	const list = page.getByTestId('render-reactions');
	const reaction = list.getByRole('button', { name: /2 .*grinning/i, pressed: false });
	const selected = list.getByRole('button', { name: /8 .*thumbs/i, pressed: true });
	const add = list.getByRole('button', { name: /add (?:a )?reaction/i });
	await expect(reaction).toBeVisible();
	await expect(selected).toBeVisible();
	await expect(add).toHaveAttribute('aria-expanded', 'false');
	await page.keyboard.press('Tab');
	await expect(reaction).toBeFocused();
	await page.keyboard.press('Tab');
	await expect(selected).toBeFocused();
	await page.keyboard.press('Tab');
	await expect(add).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page.getByRole('dialog', { name: 'Add reactions' })).toBeVisible();

	await expect(page).toBeAccessible();
});
