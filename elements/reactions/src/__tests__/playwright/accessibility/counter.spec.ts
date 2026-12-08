import { expect, test } from '@af/integration-testing';

test('exposes exact and capped counts as text and omits an empty count', async ({ page }) => {
	await page.visitExample<typeof import('../../../../examples/a11y-counter.tsx')>(
		'elements',
		'reactions',
		'a11y-counter',
	);

	await expect(page.getByTestId('counter_label_wrapper')).toHaveText(['', '12', '99+']);
	await expect(page.getByRole('button')).toHaveCount(0);

	await expect(page).toBeAccessible();
});
