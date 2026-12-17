import { expect, type Page, test } from '@af/integration-testing';

/**
 * A layer that the consumer unmounts while it is open (`{isOpen && <Popover isOpen />}`) returns
 * focus as a close through `isOpen` does. The browser returns focus only for the first `auto`
 * popover in a stack, so `Popover` returns it for a `manual` popover and for a nested one. The
 * keyboard presses the buttons, so every engine focuses them.
 */

async function visit(page: Page): Promise<void> {
	await page.visitExample<typeof import('../../examples/186-testing-unmount-while-open.tsx')>(
		'design-system',
		'top-layer',
		'testing-unmount-while-open',
	);
}

async function pressButton(page: Page, testId: string): Promise<void> {
	await page.getByTestId(testId).focus();
	await page.keyboard.press('Enter');
}

test.describe('A layer that unmounts while it is open', () => {
	test('a manual popover returns focus to the trigger', async ({ page }) => {
		await visit(page);
		await pressButton(page, 'manual-trigger');
		await expect(page.getByTestId('manual-popover')).toBeVisible();

		await pressButton(page, 'manual-done');

		await expect(page.getByTestId('manual-popover')).toHaveCount(0);
		await expect(page.getByTestId('manual-trigger')).toBeFocused();
	});

	test('a manual popover returns focus before a dialog opens in the same commit, so the dialog returns focus to the trigger', async ({
		page,
	}) => {
		await visit(page);
		await pressButton(page, 'manual-trigger');

		await pressButton(page, 'manual-done-open-dialog');
		await expect(page.getByTestId('dialog-close')).toBeFocused();
		await page.keyboard.press('Escape');

		await expect(page.getByTestId('dialog')).toBeHidden();
		await expect(page.getByTestId('manual-trigger')).toBeFocused();
	});

	test('an auto popover returns focus to the trigger', async ({ page }) => {
		await visit(page);
		await pressButton(page, 'auto-trigger');
		await expect(page.getByTestId('auto-popover')).toBeVisible();

		await pressButton(page, 'auto-done');

		await expect(page.getByTestId('auto-popover')).toHaveCount(0);
		await expect(page.getByTestId('auto-trigger')).toBeFocused();
	});

	test('a nested popover returns focus into the outer popover, and the next Escape closes the outer popover', async ({
		page,
	}) => {
		await visit(page);
		await pressButton(page, 'outer-trigger');
		await pressButton(page, 'inner-trigger');
		await expect(page.getByTestId('inner-popover')).toBeVisible();

		await pressButton(page, 'inner-done');

		await expect(page.getByTestId('inner-popover')).toHaveCount(0);
		await expect(page.getByTestId('inner-trigger')).toBeFocused();

		await page.keyboard.press('Escape');

		await expect(page.getByTestId('outer-popover')).toBeHidden();
		await expect(page.getByTestId('outer-trigger')).toBeFocused();
	});
});
