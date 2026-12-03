import { expect, type Locator, type Page, test } from '@af/integration-testing';

test.describe('menu item - actions on hover', () => {
	for (const topLayer of [false, true]) {
		test(`should return focus to dropdown trigger inside actions on hover (top layer: ${topLayer})`, async ({
			page,
		}) => {
			await page.visitExample<
				typeof import('../../../../../examples/menu-item-actions-on-hover.tsx')
			>('navigation', 'side-nav-items', 'menu-item-actions-on-hover', {
				...(topLayer
					? { featureFlag: 'platform-dst-top-layer' }
					: { 'fg--platform-dst-top-layer': 'disabled' }),
			});
			const menuItem = page.getByTestId('button-menu-item-with-hover-actions');
			const trigger = page.getByTestId('button-menu-item-with-hover-actions--more-action');
			const firstItem = page.getByRole('menuitem', { name: 'Manage starred' });

			await menuItem.press('Tab');
			await expect(trigger).toBeFocused();
			await trigger.press('Enter');
			await expect(firstItem).toBeFocused();
			// Verify the runner actually rendered the requested implementation.
			await expect(page.locator('[popover]').filter({ has: firstItem })).toHaveCount(
				topLayer ? 1 : 0,
			);
			await closeMenuWithEscape({ page, menuItem: firstItem, isTopLayer: topLayer });
			await expect(firstItem).toBeHidden();
			await expect(trigger).toBeFocused();
		});
	}

	test('should return focus to popup trigger inside actions on hover', async ({ page }) => {
		await page.visitExample<
			typeof import('../../../../../examples/menu-item-actions-on-hover.tsx')
		>('navigation', 'side-nav-items', 'menu-item-actions-on-hover');

		const buttonMenuItemWithPopup = page.getByTestId('button-menu-item-with-popup');
		await buttonMenuItemWithPopup.focus();

		// Press tab to focus on the actions on hover
		await page.keyboard.press('Tab');

		const popupTrigger = page.getByTestId('button-menu-item-with-popup--add-action');
		await expect(popupTrigger).toBeFocused();

		// Press enter to open the popup
		await page.keyboard.press('Enter');

		const firstItemInPopup = page.getByRole('button', { name: 'Menu item 1' });
		await expect(firstItemInPopup).toBeFocused();

		// Press escape to close the popup
		await page.keyboard.press('Escape');

		// Focus should be returned to the popup trigger
		await expect(popupTrigger).toBeFocused();
	});

	test('should focus on interactive elements inside actions on hover when tabbing backwards', async ({
		page,
	}) => {
		await page.visitExample<
			typeof import('../../../../../examples/menu-item-actions-on-hover.tsx')
		>('navigation', 'side-nav-items', 'menu-item-actions-on-hover');

		// Focus on the last menu item
		const lastMenuItem = page.getByTestId('button-menu-item-with-popup-portalled-popup');
		await lastMenuItem.focus();

		// Press shift+tab to tab backwards, to the menu item above
		await page.keyboard.press('Shift+Tab');

		// The interactive element inside the menu item above `lastMenuItem` should now be focused
		const secondLastMenuItemActionsOnHover = page.getByTestId(
			'button-menu-item-with-popup--add-action',
		);
		await expect(secondLastMenuItemActionsOnHover).toBeFocused();
	});
});

/**
 * The top-layer menu closes on the first Escape, so that path presses it once.
 *
 * The legacy Popup binds its Escape listener in a timeout after it opens, which can land after
 * the first item has focus. An Escape sent before that is ignored, so that path presses until
 * the menu closes.
 */
async function closeMenuWithEscape({
	page,
	menuItem,
	isTopLayer,
}: {
	isTopLayer: boolean;
	menuItem: Locator;
	page: Page;
}): Promise<void> {
	if (isTopLayer) {
		await menuItem.press('Escape');
		return;
	}

	await expect(async () => {
		await page.keyboard.press('Escape');
		await expect(menuItem).toBeHidden({ timeout: 1_000 });
	}).toPass({ timeout: 10_000 });
}
