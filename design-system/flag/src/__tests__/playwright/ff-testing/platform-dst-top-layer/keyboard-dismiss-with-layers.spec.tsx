/* eslint-disable testing-library/prefer-screen-queries -- Playwright `page` locators, not RTL `render` */

import { expect, test, type Page } from '@af/integration-testing';

// The top-layer tooltip has its own gate.
const featureFlag = 'platform-dst-top-layer,platform-dst-top-layer-tooltip';

async function visitLayersExample({ page }: { page: Page }): Promise<void> {
	await page.visitExample<
		typeof import('../../../../../examples/23-flag-keyboard-dismiss-with-layers.tsx')
	>('design-system', 'flag', 'flag-keyboard-dismiss-with-layers', { featureFlag });
}

async function visitInputExample({ page }: { page: Page }): Promise<void> {
	await page.visitExample<
		typeof import('../../../../../examples/22-flag-keyboard-dismiss-from-input.tsx')
	>('design-system', 'flag', 'flag-keyboard-dismiss-from-input', { featureFlag });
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

// Waits for the finite animations on the page to end, so the accessibility audit after the test
// reads the final colours of a flag that is still animating in.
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

// New flags go first, so flag 2 is the first flag: the one that Escape dismisses.
async function showTwoFlags({ page }: { page: Page }): Promise<void> {
	const showFlag = page.getByRole('button', { name: 'Show flag', exact: true });
	await showFlag.click();
	await expect(page.getByTestId('layers-flag-1')).toBeVisible();
	await showFlag.click();
	await expect(page.getByTestId('layers-flag-2')).toBeVisible();
	await expect(page.getByText('Open flags: 2')).toBeVisible();
}

test.describe('Flag top-layer — Escape with a layer open', () => {
	test('Escape dismisses a flag on its own: the manual flag host does not take Escape', async ({
		page,
	}) => {
		await visitLayersExample({ page });
		await page.getByRole('button', { name: 'Show flag', exact: true }).click();
		await expect(page.getByTestId('layers-flag-1')).toBeVisible();

		await page.keyboard.press('Escape');

		await expect(page.getByText('Open flags: 0')).toBeVisible();
		await expect(page.getByTestId('layers-flag-1')).toBeHidden();
	});

	test('Escape closes a tooltip first, and the next Escape dismisses the flag', async ({
		page,
	}) => {
		await visitLayersExample({ page });
		await showFlagAndFocusTooltipTrigger({ page });
		await expect(page.getByTestId('layers-tooltip')).toBeVisible();

		await page.keyboard.press('Escape');

		await expect(page.getByTestId('layers-tooltip')).toBeHidden();
		await waitForTwoFrames({ page });
		await expect(page.getByText('Open flags: 1')).toBeVisible();

		await page.keyboard.press('Escape');

		await expect(page.getByText('Open flags: 0')).toBeVisible();
		await expect(page.getByTestId('layers-flag-1')).toBeHidden();
	});

	test('Escape closes a popup that opened after the flag first', async ({ page }) => {
		await visitLayersExample({ page });
		await page.getByRole('button', { name: 'Show flag', exact: true }).click();
		await expect(page.getByTestId('layers-flag-1')).toBeVisible();
		await page.getByRole('button', { name: 'Open popup' }).click();
		const popupContent = page.getByRole('button', { name: 'Show flag from popup' });
		await expect(popupContent).toBeVisible();

		await page.keyboard.press('Escape');

		await expect(popupContent).toBeHidden();
		await waitForTwoFrames({ page });
		await expect(page.getByText('Open flags: 1')).toBeVisible();

		await page.keyboard.press('Escape');

		await expect(page.getByText('Open flags: 0')).toBeVisible();
		await expect(page.getByTestId('layers-flag-1')).toBeHidden();
	});

	test('Escape closes a popup that opened before the flag first', async ({ page }) => {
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

	test('Escape closes a modal over the flag first', async ({ page }) => {
		await visitLayersExample({ page });
		await page.getByRole('button', { name: 'Show flag', exact: true }).click();
		await expect(page.getByTestId('layers-flag-1')).toBeVisible();
		await page.getByRole('button', { name: 'Open modal' }).click();
		await expect(page.getByRole('dialog', { name: 'Modal' })).toBeVisible();

		await page.keyboard.press('Escape');

		await expect(page.getByRole('dialog', { name: 'Modal' })).toBeHidden();
		await waitForTwoFrames({ page });
		await expect(page.getByText('Open flags: 1')).toBeVisible();

		await page.keyboard.press('Escape');

		await expect(page.getByText('Open flags: 0')).toBeVisible();
		await expect(page.getByTestId('layers-flag-1')).toBeHidden();
	});

	test('Escape closes a modal with the flag inside it first', async ({ page }) => {
		await visitLayersExample({ page });
		await page.getByRole('button', { name: 'Open modal' }).click();
		await page.getByRole('button', { name: 'Show flag from modal' }).click();
		await expect(page.getByTestId('layers-flag-1')).toBeVisible();

		await page.keyboard.press('Escape');

		await expect(page.getByRole('dialog', { name: 'Modal' })).toBeHidden();
		await waitForTwoFrames({ page });
		await expect(page.getByText('Open flags: 1')).toBeVisible();

		await page.keyboard.press('Escape');

		await expect(page.getByText('Open flags: 0')).toBeVisible();
		await expect(page.getByTestId('layers-flag-1')).toBeHidden();
	});

	test('Escape closes a menu first, and the next Escape dismisses the flag', async ({ page }) => {
		await visitLayersExample({ page });
		await page.getByRole('button', { name: 'Show flag', exact: true }).click();
		await expect(page.getByTestId('layers-flag-1')).toBeVisible();
		await page.getByRole('button', { name: 'Open menu' }).click();
		const menuItem = page.getByRole('menuitem', { name: 'Menu item' });
		await expect(menuItem).toBeVisible();

		await page.keyboard.press('Escape');

		await expect(menuItem).toBeHidden();
		await waitForTwoFrames({ page });
		await expect(page.getByText('Open flags: 1')).toBeVisible();

		await page.keyboard.press('Escape');

		await expect(page.getByText('Open flags: 0')).toBeVisible();
		await expect(page.getByTestId('layers-flag-1')).toBeHidden();
	});
});

test.describe('Flag top-layer — Escape with two flags', () => {
	test('each Escape dismisses one flag, the newest first', async ({ page }) => {
		await visitLayersExample({ page });
		await showTwoFlags({ page });

		await page.keyboard.press('Escape');

		await expect(page.getByTestId('layers-flag-2')).toBeHidden();
		await waitForTwoFrames({ page });
		await expect(page.getByText('Open flags: 1')).toBeVisible();
		await expect(page.getByTestId('layers-flag-1')).toBeVisible();

		await page.keyboard.press('Escape');

		await expect(page.getByText('Open flags: 0')).toBeVisible();
		await expect(page.getByTestId('layers-flag-1')).toBeHidden();
	});

	test('a held Escape dismisses one flag', async ({ page }) => {
		await visitLayersExample({ page });
		await showTwoFlags({ page });

		// A `down` for a key that is already down is a repeat of that key.
		await page.keyboard.down('Escape');
		await page.keyboard.down('Escape');
		await page.keyboard.down('Escape');
		await page.keyboard.up('Escape');

		await expect(page.getByTestId('layers-flag-2')).toBeHidden();
		await waitForTwoFrames({ page });
		await expect(page.getByText('Open flags: 1')).toBeVisible();

		await page.keyboard.press('Escape');

		await expect(page.getByText('Open flags: 0')).toBeVisible();
		await expect(page.getByTestId('layers-flag-1')).toBeHidden();
	});
});

test.describe('Flag top-layer — Escape from an input', () => {
	test('an Escape that the input does not handle dismisses the flag', async ({ page }) => {
		await visitInputExample({ page });
		await page.getByRole('radio', { name: 'Plain — the input does not handle Escape' }).check();
		const input = page.getByRole('textbox', { name: 'Summary' });
		await input.fill('Edited summary');
		await expect(page.getByTestId('keyboard-dismiss-flag')).toBeVisible();

		await page.keyboard.press('Escape');

		await expect(page.getByText(/^Flag: closed\./)).toBeVisible();
		await expect(page.getByTestId('keyboard-dismiss-flag')).toBeHidden();
		await expect(input).toBeFocused();
		await expect(input).toHaveValue('Edited summary');
	});

	test('an Escape that the input prevents leaves the flag', async ({ page }) => {
		await visitInputExample({ page });
		await page
			.getByRole('radio', { name: 'Prevent default — the input keeps Escape ownership' })
			.check();
		const input = page.getByRole('textbox', { name: 'Summary' });
		await input.fill('Edited summary');
		await expect(page.getByTestId('keyboard-dismiss-flag')).toBeVisible();

		await page.keyboard.press('Escape');

		await waitForTwoFrames({ page });
		await expect(page.getByText(/^Flag: open\./)).toBeVisible();
		await expect(input).toBeFocused();
		await waitForFiniteAnimations({ page });
	});

	test('an Escape that the input stops before the document leaves the flag', async ({ page }) => {
		// Off the top layer this mode dismisses the flag: the listener there is a capture listener.
		// On the top layer, flags follow the top-layer listener order: a `document` listener does
		// not hear an Escape that a React handler stopped.
		await visitInputExample({ page });
		const input = page.getByRole('textbox', { name: 'Summary' });
		await input.fill('Edited summary');
		await expect(page.getByTestId('keyboard-dismiss-flag')).toBeVisible();

		await page.keyboard.press('Escape');

		await waitForTwoFrames({ page });
		await expect(page.getByText(/^Flag: open\./)).toBeVisible();
		await expect(input).toBeFocused();
		await waitForFiniteAnimations({ page });
	});
});
