/* eslint-disable testing-library/prefer-screen-queries -- Playwright `page` locators, not RTL `render` */

import { expect, test, type Page } from '@af/integration-testing';

// Off the top layer. Browser tests run with the top-layer gates on by default, and the legacy
// tooltip follows `platform-dst-top-layer` too, so turn both off. The top-layer twins are in
// `ff-testing/platform-dst-top-layer/`.
const featureFlag = 'platform-dst-top-layer=false,platform-dst-top-layer-tooltip=false';

async function visitLayersExample({ page }: { page: Page }): Promise<void> {
	await page.visitExample<
		typeof import('../../../examples/23-flag-keyboard-dismiss-with-layers.tsx')
	>('design-system', 'flag', 'flag-keyboard-dismiss-with-layers', { featureFlag });
}

// A flag dismissal is a state change after the `keydown`. Two frames let one that was going to
// happen show before a test checks that it did not.
async function waitForTwoFrames({ page }: { page: Page }): Promise<void> {
	await page.evaluate(
		() =>
			new Promise<void>((resolve) => {
				requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
			}),
	);
}

async function waitForFiniteAnimations({ page }: { page: Page }): Promise<void> {
	await page.evaluate(() =>
		Promise.all(
			document
				.getAnimations()
				.filter((animation) => animation.effect?.getComputedTiming().iterations !== Infinity)
				.map((animation) => animation.finished.catch(() => undefined)),
		),
	);
}

// The tooltip shows on focus only when the focus is visible, so use the keyboard, not a click.
async function showFlagAndFocusTooltipTrigger({ page }: { page: Page }): Promise<void> {
	await page.getByRole('button', { name: 'Show flag', exact: true }).focus();
	await page.keyboard.press('Enter');
	await expect(page.getByTestId('layers-flag-1')).toBeVisible();
	await page.keyboard.press('Tab');
	await expect(page.getByRole('button', { name: 'Tooltip trigger' })).toBeFocused();
}

test.describe('Flag keyboard dismissal with a layer open', () => {
	test('Escape dismisses a flag on its own', async ({ page }) => {
		await visitLayersExample({ page });
		await page.getByRole('button', { name: 'Show flag', exact: true }).click();
		await expect(page.getByTestId('layers-flag-1')).toBeVisible();

		await page.keyboard.press('Escape');

		await expect(page.getByText('Open flags: 0')).toBeVisible();
		await expect(page.getByTestId('layers-flag-1')).toBeHidden();
	});

	test('one Escape closes a tooltip and dismisses the flag', async ({ page }) => {
		await visitLayersExample({ page });
		await showFlagAndFocusTooltipTrigger({ page });
		await expect(page.getByTestId('layers-tooltip')).toBeVisible();

		await page.keyboard.press('Escape');

		await expect(page.getByTestId('layers-tooltip')).toBeHidden();
		await expect(page.getByText('Open flags: 0')).toBeVisible();
	});

	// The legacy popup claims the Escape that closes it (`preventDefault()`), so the flag stays.
	test('Escape closes a popup that opened after the flag, and the next Escape dismisses the flag', async ({
		page,
	}) => {
		await visitLayersExample({ page });
		await page.getByRole('button', { name: 'Show flag', exact: true }).click();
		await expect(page.getByTestId('layers-flag-1')).toBeVisible();
		await page.getByRole('button', { name: 'Open popup' }).click();
		const popupContent = page.getByRole('button', { name: 'Show flag from popup' });
		await expect(popupContent).toBeVisible();
		// The popup starts to listen for Escape in a timer after it opens. Its 150ms enter animation
		// ends later, so wait for it: an Escape before the timer goes past the popup to the flag.
		await waitForFiniteAnimations({ page });

		await page.keyboard.press('Escape');

		await expect(popupContent).toBeHidden();
		await waitForTwoFrames({ page });
		await expect(page.getByText('Open flags: 1')).toBeVisible();

		await page.keyboard.press('Escape');

		await expect(page.getByText('Open flags: 0')).toBeVisible();
		await expect(page.getByTestId('layers-flag-1')).toBeHidden();
	});

	test('Escape closes a popup that opened before the flag, and the next Escape dismisses the flag', async ({
		page,
	}) => {
		await visitLayersExample({ page });
		await page.getByRole('button', { name: 'Open popup' }).click();
		const popupContent = page.getByRole('button', { name: 'Show flag from popup' });
		await popupContent.click();
		await expect(page.getByTestId('layers-flag-1')).toBeVisible();
		await expect(popupContent).toBeVisible();

		await page.keyboard.press('Escape');

		await expect(popupContent).toBeHidden();
		await waitForTwoFrames({ page });
		await expect(page.getByText('Open flags: 1')).toBeVisible();

		await page.keyboard.press('Escape');

		await expect(page.getByText('Open flags: 0')).toBeVisible();
		await expect(page.getByTestId('layers-flag-1')).toBeHidden();
	});

	test('one Escape closes a modal opened after the flag and dismisses the flag', async ({
		page,
	}) => {
		await visitLayersExample({ page });
		await page.getByRole('button', { name: 'Show flag', exact: true }).click();
		await expect(page.getByTestId('layers-flag-1')).toBeVisible();
		await page.getByRole('button', { name: 'Open modal' }).click();
		await expect(page.getByRole('dialog', { name: 'Modal' })).toBeVisible();

		await page.keyboard.press('Escape');

		await expect(page.getByRole('dialog', { name: 'Modal' })).toBeHidden();
		await expect(page.getByText('Open flags: 0')).toBeVisible();
	});

	test('one Escape closes a modal and dismisses a flag shown from it', async ({ page }) => {
		await visitLayersExample({ page });
		await page.getByRole('button', { name: 'Open modal' }).click();
		await page.getByRole('button', { name: 'Show flag from modal' }).click();
		await expect(page.getByTestId('layers-flag-1')).toBeVisible();

		await page.keyboard.press('Escape');

		await expect(page.getByRole('dialog', { name: 'Modal' })).toBeHidden();
		await expect(page.getByText('Open flags: 0')).toBeVisible();
	});
});
