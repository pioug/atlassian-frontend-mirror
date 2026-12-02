import { expect, type Page, test } from '@af/integration-testing';

/**
 * When a modal closes, focus returns to its opener, and a component that tracks focus in React state
 * sees the return. The top-layer `Dialog` returns focus after the React commit that hides it: a
 * focus return inside the commit is lost for React, so `react-select` showed no focus style.
 *
 * Each case runs on the top-layer path and on the legacy path. The modal closes through
 * `ModalTransition` (`transition`), or it unmounts while it is open (`unmount`).
 *
 * See `platform/packages/design-system/top-layer/notes/decisions/focus-return-after-the-commit.md`.
 */

const paths = [
	{ name: 'top layer', featureFlag: 'platform-dst-top-layer' },
	{ name: 'legacy', featureFlag: 'platform-dst-top-layer=false' },
] as const;

const scenarios = ['unmount', 'transition'] as const;

const closeActions = [
	{
		name: 'Cancel',
		async close({ page, testId }: { page: Page; testId: string }): Promise<void> {
			await page.getByTestId(`${testId}-cancel`).press('Enter');
		},
	},
	{
		name: 'Escape',
		async close({ page }: { page: Page; testId: string }): Promise<void> {
			await page.keyboard.press('Escape');
		},
	},
] as const;

// Only the font stylesheet, not the whole domain: in CI, the examples did not load with the whole
// domain blocked.
const fontStylesheet = /atl-paas\.net\/assets\/font-rules\//;

async function visit({
	page,
	featureFlag,
}: {
	page: Page;
	featureFlag: string | undefined;
}): Promise<void> {
	// WebKit does not update styles in `focus()` while a stylesheet loads, so an element that was
	// inert behind the modal does not take focus. The examples site loads a font stylesheet from a
	// CDN. Block it, so that the tests do not depend on the network.
	await page.route(fontStylesheet, (route) => route.abort());
	await page.visitExample<
		typeof import('../../../../../examples/111-testing-focus-return-timing.tsx')
	>('design-system', 'modal-dialog', 'testing-focus-return-timing', {
		...(featureFlag ? { featureFlag } : {}),
		'react-18-mode': 'modern',
	});
}

for (const path of paths) {
	for (const testId of scenarios) {
		for (const closeAction of closeActions) {
			test.describe(`ModalDialog focus return (${path.name}, ${testId}, ${closeAction.name})`, () => {
				test('a select opener shows its focus style', async ({ page }) => {
					await visit({ page, featureFlag: path.featureFlag });
					const input = page.locator(`#${testId}-select-input`);
					// Choose an option from the keyboard: the modal opens with focus on the select input.
					await input.focus();
					await page.keyboard.press('ArrowDown');
					await page.keyboard.press('Enter');
					await expect(page.getByTestId(`${testId}-modal`)).toBeVisible();
					await expect(page.locator(`.${testId}-select__control--is-focused`)).toHaveCount(0);

					await closeAction.close({ page, testId });

					await expect(page.getByTestId(`${testId}-modal`)).toBeHidden();
					await expect(input).toBeFocused();
					await expect(page.locator(`.${testId}-select__control--is-focused`)).toHaveCount(1);
				});

				test('React onFocus runs on a button opener', async ({ page }) => {
					await visit({ page, featureFlag: path.featureFlag });
					const button = page.getByTestId(`${testId}-button`);
					await button.press('Enter');
					await expect(page.getByTestId(`${testId}-modal`)).toBeVisible();
					await expect(page.getByTestId(`${testId}-button-focus-count`)).toHaveText('1');

					await closeAction.close({ page, testId });

					await expect(page.getByTestId(`${testId}-modal`)).toBeHidden();
					await expect(button).toBeFocused();
					await expect(page.getByTestId(`${testId}-button-focus-count`)).toHaveText('2');
				});
			});
		}
	}
}

/**
 * A gap of the browser, not of React. In Chromium, after a mouse press on a button in a `<dialog>`,
 * the native `close()` gives a text field focus with no caret, so typed keys are lost. A plain
 * `<dialog>` with no React does the same. Firefox and WebKit keep the caret.
 *
 * The top-layer `Dialog` calls `blur()` on the opener in the commit and `focus()` after it, so that
 * React sees the focus return. That also puts the caret back. These tests pin it: without the focus
 * return after the commit, the top-layer mouse cases fail in Chromium (the field has focus, and the
 * typed keys are lost). Firefox and WebKit keep the caret. The legacy path has no `<dialog>`, so it
 * passes in every browser.
 *
 * In the Playwright build of WebKit, the top-layer `transition` cases also need the change, for
 * another reason: without it, focus does not return to the field after the exit.
 */
for (const path of paths) {
	for (const testId of scenarios) {
		test.describe(`ModalDialog focus return (${path.name}, ${testId}): typed keys reach a text field opener`, () => {
			// The field has focus and some text, and a key opens the modal. So the field is the opener.
			async function openFromTextField({ page }: { page: Page }): Promise<void> {
				await visit({ page, featureFlag: path.featureFlag });
				await page.getByTestId(`${testId}-textfield`).focus();
				await page.keyboard.type('ab');
				await page.keyboard.press('F8');
				await expect(page.getByTestId(`${testId}-modal`)).toBeVisible();
			}

			async function expectTypedKeysInTextField({ page }: { page: Page }): Promise<void> {
				const textField = page.getByTestId(`${testId}-textfield`);
				await expect(textField).toBeFocused();
				await page.keyboard.type('cd');
				await expect(textField).toHaveValue('abcd');
			}

			test('after a mouse press on Cancel', async ({ page }) => {
				await openFromTextField({ page });

				await page.getByTestId(`${testId}-cancel`).click();

				await expect(page.getByTestId(`${testId}-modal`)).toBeHidden();
				await expectTypedKeysInTextField({ page });
			});

			// The control: a close from the keyboard keeps the caret in every browser.
			test('after Cancel from the keyboard', async ({ page }) => {
				await openFromTextField({ page });

				await page.getByTestId(`${testId}-cancel`).press('Enter');

				await expect(page.getByTestId(`${testId}-modal`)).toBeHidden();
				await expectTypedKeysInTextField({ page });
			});
		});
	}
}
