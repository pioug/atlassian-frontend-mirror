import { expect, test } from '@af/integration-testing';

test('names the reaction tabs and exposes both pagination controls', async ({ page }) => {
	await page.visitExample<typeof import('../../../../examples/a11y-reactions-dialog-header.tsx')>(
		'elements',
		'reactions',
		'a11y-reactions-dialog-header',
	);

	const modal = page.getByRole('dialog', { name: '10 total reactions' });
	const tabs = modal.getByRole('tablist');
	const selected = tabs.getByRole('tab', { selected: true });
	await expect(selected).toHaveAccessibleName(/grinning.*2|2.*grinning/i);
	await expect(tabs.getByRole('tab', { selected: false })).toHaveAccessibleName(
		/thumbs.*8|8.*thumbs/i,
	);
	const previous = modal.getByRole('button', { name: 'Left Navigate' });
	const next = modal.getByRole('button', { name: 'Right Navigate' });
	await expect(previous).toBeEnabled();
	await expect(next).toBeEnabled();
	await next.press('Enter');
	await expect(next).toBeHidden();
	await expect(previous).toBeEnabled();
	await expect(page).toBeAccessible();
});
