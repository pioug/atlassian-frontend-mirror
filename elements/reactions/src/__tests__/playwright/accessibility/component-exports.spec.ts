import { expect, test } from '@af/integration-testing';

test('keeps the exported reaction and picker controls keyboard accessible together', async ({
	page,
}) => {
	await page.visitExample<typeof import('../../../../examples/a11y-component-exports.tsx')>(
		'elements',
		'reactions',
		'a11y-component-exports',
	);

	const reaction = page.getByRole('button', { name: /8 .*thumbs/i, pressed: true });
	await expect(reaction).toBeVisible();
	await page.keyboard.press('Tab');
	await expect(reaction).toBeFocused();
	await page.keyboard.press('Tab');
	await expect(page.getByRole('button', { name: /add (?:a )?reaction/i })).toBeFocused();

	await expect(page).toBeAccessible();
});
