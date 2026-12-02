import { expect, type Page, test } from '@af/integration-testing';

const featureFlag = 'platform-dst-top-layer';

/**
 * Tab and Shift+Tab in an uncontrolled `PopupSelect` close it, and focus moves on from the trigger to
 * the control after or before it, as on the legacy path. The popup has no role then, so no focus
 * wrap keeps the Tab in it: `PopupSelect` closes and focuses the trigger, and the browser (or the
 * focus wrap of a modal dialog around the trigger) moves focus on.
 */

type TRow = {
	name: string;
	id: 'page' | 'wrapper' | 'modal';
};

const rows: TRow[] = [
	{ name: 'a trigger that takes focus', id: 'page' },
	{ name: 'a div around the trigger button', id: 'wrapper' },
	{ name: 'a trigger in a modal dialog', id: 'modal' },
];

async function openPopup({ page, id }: { page: Page; id: TRow['id'] }) {
	if (id === 'modal') {
		await page.getByTestId('open-modal').click();
		await expect(page.getByTestId('modal')).toBeVisible();
	}
	await page.getByTestId(`${id}-trigger`).click();
	await expect(page.getByTestId(`${id}-popup--menu`)).toBeVisible();
	// Initial focus is in the popup.
	await expect(page.locator('input[role="combobox"]').last()).toBeFocused();
}

test.describe('PopupSelect top-layer: Tab out', () => {
	test.beforeEach(async ({ page, skipAxeCheck }) => {
		skipAxeCheck();
		// No animations, so the popup is visible as soon as it opens, and gone when it closes.
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.visitExample<
			typeof import('../../../../../../examples/102-testing-popup-select-tab-out.tsx')
		>('design-system', 'select', 'testing-popup-select-tab-out', { featureFlag });
	});

	for (const row of rows) {
		test(`Tab closes the popup and focuses the control after ${row.name}`, async ({ page }) => {
			await openPopup({ page, id: row.id });

			await page.keyboard.press('Tab');

			await expect(page.getByTestId(`${row.id}-popup--menu`)).toBeHidden();
			await expect(page.getByTestId(`${row.id}-after`)).toBeFocused();
		});

		test(`Shift+Tab closes the popup and focuses the control before ${row.name}`, async ({
			page,
		}) => {
			await openPopup({ page, id: row.id });

			await page.keyboard.press('Shift+Tab');

			await expect(page.getByTestId(`${row.id}-popup--menu`)).toBeHidden();
			await expect(page.getByTestId(`${row.id}-before`)).toBeFocused();
		});
	}

	test('Tab on a footer control closes the popup and focuses the control after the trigger', async ({
		page,
	}) => {
		await page.getByTestId('footer-trigger').click();
		await expect(page.getByTestId('footer-popup--menu')).toBeVisible();
		await page.getByTestId('footer-footer').focus();

		await page.keyboard.press('Tab');

		await expect(page.getByTestId('footer-popup--menu')).toBeHidden();
		await expect(page.getByTestId('footer-after')).toBeFocused();
	});

	test('Tab does not move focus into the popup while it animates out', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'no-preference' });
		await openPopup({ page, id: 'page' });

		await page.keyboard.press('Tab');

		await expect(page.getByTestId('page-after')).toBeFocused();
		await expect(page.getByTestId('page-popup--menu')).toBeHidden();
	});

	test('the popup has no role, so no focus wrap takes the Tab', async ({ page }) => {
		await openPopup({ page, id: 'page' });

		await expect(page.getByTestId('page-popup--content')).not.toHaveAttribute('role');
	});

	test('a reopen while the popup animates out moves focus into the popup again', async ({
		page,
	}) => {
		await page.emulateMedia({ reducedMotion: 'no-preference' });
		await openPopup({ page, id: 'page' });

		// Escape returns focus to the trigger, and ArrowDown on the trigger opens the popup again.
		await page.keyboard.press('Escape');
		await page.keyboard.press('ArrowDown');

		await expect(page.getByTestId('page-popup--menu')).toBeVisible();
		await expect(page.locator('input[role="combobox"]').last()).toBeFocused();
	});
});
