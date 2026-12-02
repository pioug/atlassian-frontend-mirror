/* eslint-disable testing-library/prefer-screen-queries -- These are Playwright page locators, not Testing Library render queries. */

import { expect, type Page, test as it } from '@af/integration-testing';

it.afterEach(async ({ page }) => {
	// Automatic accessibility checks need running timers during page teardown.
	await page.clock.resume();
});

// TODO(top-layer): with `platform-dst-motion-uplift-popup` on (production), legacy Popup puts its
// focus trap on the motion container, which cannot take focus, so focus does not move into the popup
// on open. The top layer should fix this.
const legacyOpenFocusLost = 'Legacy Popup does not move focus into itself on open';

const variants = [
	{ name: 'legacy popup', topLayer: false, isModal: false },
	{ name: 'top-layer', topLayer: true, isModal: false },
	// Below `sm`, the top-layer flyout is a modal `<dialog>` (`UNSAFE_modal-below-sm`).
	{ name: 'top-layer modal below sm', topLayer: true, isModal: true },
];

for (const { name, topLayer, isModal } of variants) {
	it.describe(`FlyoutHeader with ${name}`, () => {
		if (isModal) {
			it.use({ viewport: { width: 393, height: 727 } });
		}

		it('should focus Close after loading without controls and restore the trigger on Close', async ({
			page,
		}) => {
			it.fixme(!topLayer, legacyOpenFocusLost);
			const { trigger, dialog, closeButton, initialFocus } = await setupComponent(page, {
				topLayer,
				isModal,
			});

			await expect(initialFocus).toBeFocused();
			await expect(closeButton).toBeHidden();
			await page.clock.runFor(1000);

			await expect(closeButton).toBeFocused();
			await expect(dialog).toHaveAccessibleName('Recent');
			await closeButton.click();
			await page.clock.runFor(100);
			await expect(dialog).toBeHidden();
			await expect(trigger).toBeFocused();
		});

		it('should focus the expected control when the delayed header arrives', async ({ page }) => {
			it.fixme(!topLayer, legacyOpenFocusLost);
			const { trigger, dialog, closeButton, initialFocus, loadedFocus } = await setupComponent(
				page,
				{ topLayer, isModal, showSearchWhileLoading: true },
			);

			// No click, Tab, or focus call on Search: this must exercise popup-assigned focus.
			await expect(initialFocus).toBeFocused();
			await expect(closeButton).toBeHidden();
			await page.clock.runFor(1000);

			await expect(closeButton).toBeVisible();
			await expect(loadedFocus).toBeFocused();
			await closeButton.click();
			await page.clock.runFor(100);
			await expect(dialog).toBeHidden();
			await expect(trigger).toBeFocused();
		});

		it('should preserve typing across header loading and restore the trigger on Escape', async ({
			page,
		}) => {
			const { trigger, dialog, closeButton, search } = await setupComponent(page, {
				topLayer,
				isModal,
				showSearchWhileLoading: true,
			});

			await search.click();
			await page.keyboard.type('kan');
			await expect(closeButton).toBeHidden();
			await page.clock.runFor(1000);

			await expect(closeButton).toBeVisible();
			await expect(search).toBeFocused();
			await expect(search).toHaveValue('kan');
			await page.keyboard.type('ban');
			await expect(search).toBeFocused();
			await expect(search).toHaveValue('kanban');

			await page.keyboard.press('Escape');
			await page.clock.runFor(100);
			await expect(dialog).toBeHidden();
			await expect(trigger).toBeFocused();
		});
	});
}

async function setupComponent(
	page: Page,
	{
		topLayer,
		isModal,
		showSearchWhileLoading = false,
	}: {
		/** The viewport is below `sm`, so the top-layer flyout is a modal `<dialog>`. */
		isModal: boolean;
		/** Keeps Search mounted while the header loads. */
		showSearchWhileLoading?: boolean;
		/** Selects the popup implementation under test. */
		topLayer: boolean;
	},
) {
	await page.visitExample<
		typeof import('../../../../../examples/flyout-menu-item-lazy-loaded-content-focus.tsx')
	>('navigation', 'side-nav-items', 'flyout-menu-item-lazy-loaded-content-focus', {
		featureFlag: topLayer ? 'platform-dst-top-layer' : 'platform-dst-top-layer=false',
		showSearchWhileLoading: String(showSearchWhileLoading),
	});

	// Control the example's one-second load without racing user interaction against real time.
	await page.clock.install({ time: '2026-01-01T00:00:00Z' });
	await page.clock.pauseAt('2026-01-01T00:00:01Z');
	const trigger = page.getByRole('button', { name: 'Toggle flyout' });
	const dialog = page.getByRole('dialog', { name: 'Recent' });
	const closeButton = page.getByRole('button', { name: 'Close menu' });
	const search = page.getByRole('textbox', { name: 'Search recent items' });

	await trigger.focus();
	await page.keyboard.press('Enter');
	await page.clock.runFor(100);
	await expect(dialog).toBeVisible();

	function getInitialFocus() {
		if (!topLayer) {
			return dialog;
		}
		if (showSearchWhileLoading) {
			return search;
		}
		// With no control to focus, a modal `<dialog>` takes focus itself. The popover leaves it on
		// the trigger.
		return isModal ? dialog : trigger;
	}

	return {
		trigger,
		dialog,
		closeButton,
		search,
		initialFocus: getInitialFocus(),
		// Legacy initially focuses its container; top-layer initially focuses Search.
		loadedFocus: topLayer && showSearchWhileLoading ? search : closeButton,
	};
}
