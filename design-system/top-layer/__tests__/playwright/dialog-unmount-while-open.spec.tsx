import { expect, type Page, test } from '@af/integration-testing';

/**
 * A `Dialog` that the consumer unmounts while it is open (`{isOpen && <Dialog isOpen />}`). Its
 * `hide` calls `dialog.close()` before React removes the element, so the browser returns focus as
 * for a close through `isOpen`. The keyboard presses the buttons, so every engine focuses them.
 */

async function visit(page: Page): Promise<void> {
	await page.visitExample<
		typeof import('../../examples/187-testing-dialog-unmount-while-open.tsx')
	>('design-system', 'top-layer', 'testing-dialog-unmount-while-open');
}

async function pressButton(page: Page, testId: string): Promise<void> {
	await page.getByTestId(testId).focus();
	await page.keyboard.press('Enter');
}

async function isFocusInside(page: Page, testId: string): Promise<boolean> {
	return page.getByTestId(testId).evaluate((dialog) => dialog.contains(document.activeElement));
}

test.describe('A Dialog that unmounts while it is open', () => {
	test('shows as a modal, takes focus, and returns focus to the trigger, each time it mounts', async ({
		page,
	}) => {
		await visit(page);

		for (let round = 0; round < 3; round += 1) {
			await pressButton(page, 'basic-trigger');
			await expect(page.getByTestId('basic-dialog')).toBeVisible();
			await expect(page.getByTestId('basic-dialog')).toHaveAttribute('open');
			await expect.poll(() => isFocusInside(page, 'basic-dialog')).toBe(true);

			await pressButton(page, 'basic-done');

			await expect(page.getByTestId('basic-dialog')).toHaveCount(0);
			await expect(page.getByTestId('basic-trigger')).toBeFocused();
		}

		// The page is not left inert: an inert element cannot take focus.
		await page.getByTestId('basic-outside').focus();
		await expect(page.getByTestId('basic-outside')).toBeFocused();
	});

	test('Escape asks the consumer to close, and the unmount returns focus to the trigger', async ({
		page,
	}) => {
		await visit(page);
		await pressButton(page, 'basic-trigger');
		await expect(page.getByTestId('basic-dialog')).toBeVisible();

		await page.keyboard.press('Escape');

		await expect(page.getByTestId('basic-close-reason')).toHaveText('escape');
		await expect(page.getByTestId('basic-dialog')).toHaveCount(0);
		await expect(page.getByTestId('basic-trigger')).toBeFocused();
	});

	test('a nested dialog closes on the first Escape and returns focus into the outer dialog, which closes on the next Escape', async ({
		page,
	}) => {
		await visit(page);
		await pressButton(page, 'outer-trigger');
		await pressButton(page, 'inner-trigger');
		await expect(page.getByTestId('inner-dialog')).toBeVisible();

		await page.keyboard.press('Escape');

		await expect(page.getByTestId('inner-dialog')).toHaveCount(0);
		await expect(page.getByTestId('outer-dialog')).toBeVisible();
		await expect(page.getByTestId('inner-trigger')).toBeFocused();

		await page.keyboard.press('Escape');

		await expect(page.getByTestId('outer-dialog')).toHaveCount(0);
		await expect(page.getByTestId('outer-trigger')).toBeFocused();
	});

	test('inside a mounted dialog, returns focus into that dialog and leaves the next Escape to it', async ({
		page,
	}) => {
		await visit(page);
		await pressButton(page, 'host-trigger');
		await pressButton(page, 'child-trigger');
		await expect(page.getByTestId('child-dialog')).toBeVisible();

		await pressButton(page, 'child-done');

		await expect(page.getByTestId('child-dialog')).toHaveCount(0);
		await expect(page.getByTestId('host-dialog')).toBeVisible();
		await expect(page.getByTestId('child-trigger')).toBeFocused();

		await page.keyboard.press('Escape');

		await expect(page.getByTestId('host-dialog')).toBeHidden();
		await expect(page.getByTestId('host-trigger')).toBeFocused();
	});

	test('a dialog that replaces another in the same commit returns focus to the first trigger', async ({
		page,
	}) => {
		await visit(page);
		await pressButton(page, 'steps-trigger');
		await expect(page.getByTestId('first-dialog')).toBeVisible();

		await pressButton(page, 'first-next');

		await expect(page.getByTestId('first-dialog')).toHaveCount(0);
		await expect(page.getByTestId('second-dialog')).toBeVisible();
		await expect.poll(() => isFocusInside(page, 'second-dialog')).toBe(true);

		await pressButton(page, 'second-finish');

		await expect(page.getByTestId('second-dialog')).toHaveCount(0);
		await expect(page.getByTestId('steps-trigger')).toBeFocused();
	});
});
