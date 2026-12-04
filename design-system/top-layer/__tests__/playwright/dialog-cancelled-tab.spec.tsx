import { expect, test } from '@af/integration-testing';

/**
 * The focus wrap of a modal `Dialog` takes the place of the browser's Tab move. A Tab that an
 * earlier listener cancelled gets no move from the browser, so it gets none from the wrap either.
 * Here a focus trap inside the dialog (as `focus-trap` in the editor's media picker) cancels each
 * Tab on `document` in the capture phase and moves focus between its two buttons.
 */
test.describe('Dialog focus wrap with a cancelled Tab', () => {
	test('Tab and Shift+Tab stay with the focus trap inside the dialog', async ({ page }) => {
		await page.visitExample<typeof import('../../examples/184-testing-dialog-cancelled-tab.tsx')>(
			'design-system',
			'top-layer',
			'testing-dialog-cancelled-tab',
		);

		await page.getByTestId('dialog-trigger').click();
		await expect(page.locator('dialog')).toBeVisible();

		const trapButtonA = page.getByTestId('trap-button-a');
		const trapButtonB = page.getByTestId('trap-button-b');
		await trapButtonA.focus();
		await expect(trapButtonA).toBeFocused();

		// The trap moves focus to B. Without the check, the wrap then moves it on to "After the trap".
		await page.keyboard.press('Tab');
		await expect(trapButtonB).toBeFocused();

		// The trap wraps from B to A. Without the check, the wrap then moves it back to B.
		await page.keyboard.press('Tab');
		await expect(trapButtonA).toBeFocused();

		await page.keyboard.press('Shift+Tab');
		await expect(trapButtonB).toBeFocused();

		await page.keyboard.press('Shift+Tab');
		await expect(trapButtonA).toBeFocused();
	});

	test('Tab still wraps in the dialog outside the focus trap', async ({ page }) => {
		await page.visitExample<typeof import('../../examples/184-testing-dialog-cancelled-tab.tsx')>(
			'design-system',
			'top-layer',
			'testing-dialog-cancelled-tab',
		);

		await page.getByTestId('dialog-trigger').click();
		await expect(page.locator('dialog')).toBeVisible();

		const afterButton = page.getByTestId('dialog-button-after');
		await afterButton.focus();
		await expect(afterButton).toBeFocused();

		// The trap ignores a Tab from outside it, so the wrap moves focus: from the last element to
		// the first.
		await page.keyboard.press('Tab');
		await expect(page.getByTestId('dialog-button-before')).toBeFocused();
	});
});
