import { expect, test } from '@af/integration-testing';

test('names the enabled trigger and skips the disabled trigger during tab navigation', async ({
	page,
}) => {
	await page.visitExample<typeof import('../../../../examples/a11y-trigger.tsx')>(
		'elements',
		'reactions',
		'a11y-trigger',
	);

	const trigger = page.getByRole('button', { name: /^(?:Add a reaction ?)+$/i });
	const disabledTrigger = page.getByRole('button', { name: 'Unavailable reaction' });
	await expect(disabledTrigger).toBeDisabled();
	await page.keyboard.press('Tab');
	await expect(trigger).toBeFocused();
	await page.keyboard.press('Tab');
	await expect(page.getByRole('button', { name: 'After reactions' })).toBeFocused();

	await expect(page).toBeAccessible();
});
