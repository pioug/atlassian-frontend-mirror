import { expect, type Page, test } from '@af/integration-testing';

/**
 * A legacy AUI layer that shows while a `Dialog` is open. AUI shows it as a child of `<body>`, where
 * the modal `<dialog>` makes it inert and paints over it. `hostAuiLayersOverModalDialog` moves it
 * into a modal `<dialog>` of its own, above the open one.
 *
 * The fixture uses a fake AUI that keeps the order of the real one (see
 * `examples-utils/fake-aui.tsx`): `auiVersion=6` acts as AUI 6 and 7, `auiVersion=9` as AUI 9.
 *
 * Layers open by keyboard, so the trigger is the element that had focus at open in every browser.
 * The menu tests also open by pointer, because WebKit gives another result there.
 */

type TAuiVersion = '6' | '9';
type TInput = 'keyboard' | 'pointer';
type TMenuItem = 'menu-legacy-item' | 'menu-legacy-item-later';

async function visit({
	page,
	auiVersion,
	hasHosting = true,
}: {
	page: Page;
	auiVersion: TAuiVersion;
	hasHosting?: boolean;
}): Promise<void> {
	await page.visitExample<typeof import('../../examples/186-testing-aui-layer-over-dialog.tsx')>(
		'design-system',
		'top-layer',
		'testing-aui-layer-over-dialog',
		{
			auiVersion,
			...(hasHosting ? {} : { hosting: 'off' }),
		},
	);
}

async function pressWithKeyboard({ page, testId }: { page: Page; testId: string }): Promise<void> {
	await page.getByTestId(testId).focus();
	await page.keyboard.press('Enter');
}

async function openLegacyOverDialog({ page }: { page: Page }): Promise<void> {
	await pressWithKeyboard({ page, testId: 'dialog-trigger' });
	await expect(page.getByTestId('dialog')).toBeVisible();
	await pressWithKeyboard({ page, testId: 'legacy-trigger' });
}

// Whether a pointer at the centre of the element reaches it: it is not inert and not covered.
async function isReachedByPointer({
	page,
	testId,
}: {
	page: Page;
	testId: string;
}): Promise<boolean> {
	return page.getByTestId(testId).evaluate((element) => {
		const rect = element.getBoundingClientRect();
		const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
		return hit === element;
	});
}

const host = 'dialog[data-top-layer-aui-layer-host]';

// Opens the dialog, opens its menu, and chooses the item that shows the legacy layer.
async function openLegacyFromMenu({
	page,
	item,
	input,
}: {
	page: Page;
	item: TMenuItem;
	input: TInput;
}): Promise<void> {
	await pressWithKeyboard({ page, testId: 'dialog-trigger' });
	await expect(page.getByTestId('dialog')).toBeVisible();
	if (input === 'pointer') {
		await page.getByTestId('menu-trigger').click();
		await expect(page.getByTestId('menu')).toBeVisible();
		await page.getByTestId(item).click();
		return;
	}
	await pressWithKeyboard({ page, testId: 'menu-trigger' });
	// The menu gives focus to its first item.
	await expect(page.getByTestId('menu-legacy-item')).toBeFocused();
	if (item === 'menu-legacy-item-later') {
		await page.keyboard.press('ArrowDown');
		await expect(page.getByTestId(item)).toBeFocused();
	}
	await page.keyboard.press('Enter');
}

(['6', '9'] as const).forEach((auiVersion) => {
	test.describe(`AUI ${auiVersion}`, () => {
		test('a legacy layer shows above an open dialog, takes focus, and takes input', async ({
			page,
		}) => {
			await visit({ page, auiVersion });

			await openLegacyOverDialog({ page });

			await expect(page.getByTestId('legacy-layer')).toBeVisible();
			await expect(page.getByTestId('legacy-field')).toBeFocused();
			// Playwright fails a click on an element that is inert or covered.
			await page.getByTestId('legacy-field').click();
			await page.keyboard.type('abc');
			await expect(page.getByTestId('legacy-field')).toHaveValue('abc');
			// The dialog is under the legacy layer and its blanket.
			expect(await isReachedByPointer({ page, testId: 'dialog-button' })).toBe(false);
		});

		test('Escape closes only the legacy layer and returns focus to its opener; the next Escape closes the dialog', async ({
			page,
		}) => {
			await visit({ page, auiVersion });
			await openLegacyOverDialog({ page });
			await expect(page.getByTestId('legacy-field')).toBeFocused();

			await page.keyboard.press('Escape');

			await expect(page.getByTestId('legacy-layer')).toBeHidden();
			await expect(page.locator(host)).toHaveCount(0);
			await expect(page.getByTestId('dialog')).toBeVisible();
			await expect(page.getByTestId('legacy-trigger')).toBeFocused();

			await page.keyboard.press('Escape');

			await expect(page.getByTestId('dialog')).toBeHidden();
		});

		test("the legacy layer's own control closes it, focus returns to its opener, and the dialog takes input again", async ({
			page,
		}) => {
			await visit({ page, auiVersion });
			await openLegacyOverDialog({ page });
			await expect(page.getByTestId('legacy-layer')).toBeVisible();

			await page.getByTestId('legacy-close').click();

			await expect(page.getByTestId('legacy-layer')).toBeHidden();
			await expect(page.locator(host)).toHaveCount(0);
			await expect(page.getByTestId('dialog')).toBeVisible();
			// The opener is still in the page, so the close of the host returns focus to it.
			await expect(page.getByTestId('legacy-trigger')).toBeFocused();
			await page.getByTestId('dialog-button').click();
		});

		test('a press on the blanket closes the legacy layer and not the dialog', async ({ page }) => {
			await visit({ page, auiVersion });
			await openLegacyOverDialog({ page });
			await expect(page.getByTestId('legacy-layer')).toBeVisible();
			// A corner of the viewport: outside the legacy layer and the dialog.
			const viewport = page.viewportSize() ?? { width: 800, height: 600 };

			await page.mouse.click(viewport.width - 10, viewport.height - 10);

			await expect(page.getByTestId('legacy-layer')).toBeHidden();
			await expect(page.getByTestId('dialog')).toBeVisible();
			await expect(page.getByTestId('legacy-trigger')).toBeFocused();
		});

		test('the legacy layer stays usable when the dialog under it closes', async ({ page }) => {
			await visit({ page, auiVersion });
			await openLegacyOverDialog({ page });
			await expect(page.getByTestId('legacy-layer')).toBeVisible();

			await page.getByTestId('legacy-close-dialog').click();

			await expect(page.getByTestId('dialog')).toBeHidden();
			await expect(page.getByTestId('legacy-layer')).toBeVisible();
			await page.getByTestId('legacy-field').click();
			await page.keyboard.type('abc');
			await expect(page.getByTestId('legacy-field')).toHaveValue('abc');

			await page.getByTestId('legacy-close').click();

			// No modal is left: the page takes a click.
			await expect(page.getByTestId('legacy-layer')).toBeHidden();
			await expect(page.locator(host)).toHaveCount(0);
			await page.getByTestId('outside').click();
		});

		test('the host draws nothing: its backdrop is clear and the blanket of the legacy layer covers the dialog', async ({
			page,
		}) => {
			await visit({ page, auiVersion });
			await openLegacyOverDialog({ page });
			await expect(page.getByTestId('legacy-layer')).toBeVisible();

			const hostFacts = await page.locator(host).evaluate((element) => {
				const rect = element.getBoundingClientRect();
				return {
					backdrop: getComputedStyle(element, '::backdrop').backgroundColor,
					width: rect.width,
					height: rect.height,
				};
			});
			expect(hostFacts).toEqual({ backdrop: 'rgba(0, 0, 0, 0)', width: 0, height: 0 });
			const elementOverDialog = await page.getByTestId('dialog-button').evaluate((element) => {
				const rect = element.getBoundingClientRect();
				const hit = document.elementFromPoint(
					rect.left + rect.width / 2,
					rect.top + rect.height / 2,
				);
				return hit?.className ?? null;
			});
			expect(elementOverDialog).toBe('aui-blanket');
		});

		test('a legacy dialog that opens from a hosted legacy dialog gets a host of its own and takes focus; each Escape closes one layer', async ({
			page,
		}) => {
			await visit({ page, auiVersion });
			await openLegacyOverDialog({ page });
			await expect(page.getByTestId('legacy-field')).toBeFocused();

			await pressWithKeyboard({ page, testId: 'legacy-open-nested' });

			await expect(page.getByTestId('nested-legacy-layer')).toBeVisible();
			await expect(page.getByTestId('nested-legacy-field')).toBeFocused();
			await expect(page.locator(host)).toHaveCount(2);
			await page.getByTestId('nested-legacy-field').click();
			await page.keyboard.type('abc');
			await expect(page.getByTestId('nested-legacy-field')).toHaveValue('abc');
			// The first legacy layer is under the nested one and its blanket.
			expect(await isReachedByPointer({ page, testId: 'legacy-field' })).toBe(false);

			await page.keyboard.press('Escape');

			await expect(page.getByTestId('nested-legacy-layer')).toBeHidden();
			await expect(page.locator(host)).toHaveCount(1);
			await expect(page.getByTestId('legacy-open-nested')).toBeFocused();
			await page.getByTestId('legacy-field').click();

			await page.keyboard.press('Escape');

			await expect(page.getByTestId('legacy-layer')).toBeHidden();
			await expect(page.locator(host)).toHaveCount(0);
			await expect(page.getByTestId('legacy-trigger')).toBeFocused();

			await page.keyboard.press('Escape');

			await expect(page.getByTestId('dialog')).toBeHidden();
		});

		test('a legacy layer with no dialog open stays in <body>', async ({ page }) => {
			await visit({ page, auiVersion });

			await pressWithKeyboard({ page, testId: 'page-legacy-trigger' });

			await expect(page.getByTestId('legacy-layer')).toBeVisible();
			await expect(page.getByTestId('legacy-field')).toBeFocused();
			await expect(page.locator(host)).toHaveCount(0);
			await expect(page.locator('body > [data-testid="legacy-layer"]')).toHaveCount(1);
		});

		test('without hosting, a legacy layer over a dialog is inert', async ({ page }) => {
			await visit({ page, auiVersion, hasHosting: false });

			await openLegacyOverDialog({ page });

			await expect(page.locator('body > [data-testid="legacy-layer"]')).toHaveCount(1);
			await expect(page.locator(host)).toHaveCount(0);
			expect(await isReachedByPointer({ page, testId: 'legacy-field' })).toBe(false);
			await expect(page.getByTestId('legacy-trigger')).toBeFocused();
		});

		/**
		 * The opener is a menu item that closes its menu, as in a product menu. The menu is set up as
		 * `DropdownMenu` (see `ActionsMenu` in the fixture): a press on an item gives focus to the menu
		 * trigger and closes the menu. So the item is gone when the legacy layer closes.
		 *
		 * Measured on 2026-12-09: focus returns to where the menu left it, in every case. That is the
		 * menu trigger, but for a pointer in WebKit. WebKit does not give focus to a button on a
		 * press: the press on the item (a `<button>` that does not cancel `mousedown`, as a
		 * `DropdownItem`) moves focus to the `<dialog>`, so the menu leaves it there, also with no
		 * legacy layer.
		 */
		(
			[
				{ item: 'menu-legacy-item', when: 'in the press' },
				{ item: 'menu-legacy-item-later', when: 'in a later task' },
			] as const
		).forEach(({ item, when }) => {
			test(`a menu item that closes its menu shows the legacy layer ${when}: by keyboard, Escape returns focus to the menu trigger`, async ({
				page,
			}) => {
				await visit({ page, auiVersion });

				await openLegacyFromMenu({ page, item, input: 'keyboard' });

				await expect(page.getByTestId('legacy-layer')).toBeVisible();
				await expect(page.getByTestId('menu')).toBeHidden();
				await expect(page.getByTestId('legacy-field')).toBeFocused();

				await page.keyboard.press('Escape');

				await expect(page.getByTestId('legacy-layer')).toBeHidden();
				await expect(page.locator(host)).toHaveCount(0);
				await expect(page.getByTestId('dialog')).toBeVisible();
				await expect(page.getByTestId('menu-trigger')).toBeFocused();
			});

			test(`a menu item that closes its menu shows the legacy layer ${when}: by pointer, the layer's own control returns focus to where the menu left it`, async ({
				page,
				browserName,
			}) => {
				await visit({ page, auiVersion });

				await openLegacyFromMenu({ page, item, input: 'pointer' });

				await expect(page.getByTestId('legacy-layer')).toBeVisible();
				await expect(page.getByTestId('menu')).toBeHidden();
				await expect(page.getByTestId('legacy-field')).toBeFocused();

				await page.getByTestId('legacy-close').click();

				await expect(page.getByTestId('legacy-layer')).toBeHidden();
				await expect(page.locator(host)).toHaveCount(0);
				await expect(page.getByTestId('dialog')).toBeVisible();
				// WebKit: the press on the item moved focus to the `<dialog>` before the menu closed.
				await expect(
					page.getByTestId(browserName === 'webkit' ? 'dialog' : 'menu-trigger'),
				).toBeFocused();
			});
		});
	});
});
