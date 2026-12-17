import { expect, type Page, test } from '@af/integration-testing';

/**
 * A modal `Dialog` returns focus to its opener in a microtask after the commit that hides it. A
 * focus return inside React's commit is lost for React: `onFocus` does not run, and a component
 * that tracks focus in state (for example `react-select`) shows no focus style.
 *
 * The opener in the fixture counts its React `onFocus` and `onBlur` calls: 1 focus and 1 blur at the
 * open, then 2 focuses and still 1 blur after the return.
 *
 * See `notes/decisions/focus-return-after-the-commit.md`.
 */

// Only the font stylesheet, not the whole domain: in CI, the examples did not load with the whole
// domain blocked.
const fontStylesheet = /atl-paas\.net\/assets\/font-rules\//;

async function visit({ page }: { page: Page }): Promise<void> {
	// WebKit does not update styles in `focus()` while a stylesheet loads, so an element that was
	// inert behind the modal does not take focus. The examples site loads a font stylesheet from a
	// CDN. Block it, so that the tests do not depend on the network.
	await page.route(fontStylesheet, (route) => route.abort());
	await page.visitExample<
		typeof import('../../examples/182-testing-dialog-focus-return-timing.tsx')
	>('design-system', 'top-layer', 'testing-dialog-focus-return-timing');
}

// From the keyboard, so the pressed element has focus in every browser.
async function press({ page, testId }: { page: Page; testId: string }): Promise<void> {
	await page.getByTestId(testId).press('Enter');
}

async function open({ page }: { page: Page }): Promise<void> {
	await press({ page, testId: 'opener' });
	await expect(page.getByTestId('content')).toBeVisible();
	await expect(page.getByTestId('opener-focus-count')).toHaveText('1');
	await expect(page.getByTestId('opener-blur-count')).toHaveText('1');
}

// React sees one focus for the return, and no blur: the opener blurred once, at the open.
async function expectFocusReturnSeenByReact({
	page,
	focusCount = '2',
	blurCount = '1',
}: {
	page: Page;
	focusCount?: string;
	blurCount?: string;
}): Promise<void> {
	await expect(page.getByTestId('opener')).toBeFocused();
	await expect(page.getByTestId('opener-focus-count')).toHaveText(focusCount);
	await expect(page.getByTestId('opener-blur-count')).toHaveText(blurCount);
	await expect(page.getByTestId('opener-is-focused')).toHaveText('true');
}

test.beforeEach(async ({ page }) => {
	await visit({ page });
});

test.describe('React sees the focus return', () => {
	const closeButtons = [
		{ testId: 'close', name: '`isOpen` turns `false`' },
		{ testId: 'unmount', name: 'the dialog unmounts while it is open' },
		{ testId: 'close-in-timeout', name: '`isOpen` turns `false` in a timer' },
		{ testId: 'close-in-promise', name: '`isOpen` turns `false` in a promise' },
	] as const;

	for (const { testId, name } of closeButtons) {
		test(name, async ({ page }) => {
			await open({ page });

			await press({ page, testId });

			await expect(page.getByTestId('dialog')).toBeHidden();
			await expectFocusReturnSeenByReact({ page });
		});
	}

	test('Escape', async ({ page }) => {
		await open({ page });

		await page.keyboard.press('Escape');

		await expect(page.getByTestId('dialog')).toBeHidden();
		await expectFocusReturnSeenByReact({ page });
	});
});

test.describe('exit', () => {
	for (const testId of ['close', 'close-in-timeout', 'close-in-promise'] as const) {
		test(`${testId}: onExitFinish runs once, and focus returns`, async ({ page }) => {
			await page.getByTestId('is-animated').check();
			await open({ page });

			await press({ page, testId });

			await expect(page.getByTestId('dialog')).toBeHidden();
			await expect(page.getByTestId('exit-count')).toHaveText('1');
			await expectFocusReturnSeenByReact({ page });
		});

		/**
		 * `Dialog` reads the exit animations at the closed `toggle`, to know when the exit ends. So the
		 * exit styles must commit before that task, also for a close outside a React event (a timer).
		 */
		test(`${testId}: the exit animation has started at the closed toggle`, async ({
			page,
			browserName,
		}) => {
			test.fixme(
				browserName === 'firefox' || browserName === 'webkit',
				'Firefox and WebKit do not support allow-discrete for display, so exit animations do not run',
			);
			await page.getByTestId('is-animated').check();
			await open({ page });
			// The entry animation has ended, so the only animation at the close is the exit.
			await expect
				.poll(() => page.evaluate(() => document.querySelector('dialog')?.getAnimations().length))
				.toBe(0);

			await press({ page, testId });

			await expect(page.getByTestId('has-exit-animation-at-toggle')).toHaveText('true');
			await expect(page.getByTestId('dialog')).toBeHidden();
			await expect(page.getByTestId('exit-count')).toHaveText('1');
		});
	}
});

test.describe('open again', () => {
	// The dialog closes and shows again, and takes initial focus again. The show returns the waiting
	// focus first, so focus passes through the opener, and React sees it.
	test('a close and an open in one task: the dialog closes, shows again, and takes initial focus', async ({
		page,
	}) => {
		await open({ page });

		await press({ page, testId: 'close-and-reopen' });

		await expect(page.getByTestId('close')).toBeFocused();
		await expect(page.locator('dialog[open]')).toHaveCount(1);
		await expect(page.getByTestId('opener-focus-count')).toHaveText('2');
		await expect(page.getByTestId('opener-is-focused')).toHaveText('false');
		await expect(page.getByTestId('exit-count')).toHaveText('0');

		// The next close is a normal one.
		await press({ page, testId: 'close' });
		await expect(page.getByTestId('dialog')).toBeHidden();
		await expectFocusReturnSeenByReact({ page, focusCount: '3', blurCount: '2' });
	});

	test('an open during the exit: the dialog shows again, and the next close returns focus', async ({
		page,
	}) => {
		await page.getByTestId('is-animated').check();
		await open({ page });

		await press({ page, testId: 'close-and-reopen-during-exit' });

		// Focus returned at the close, then the dialog opened again.
		await expect(page.getByTestId('opener-focus-count')).toHaveText('2');
		await expect(page.getByTestId('content')).toBeVisible();
		await expect(page.locator('dialog[open]')).toHaveCount(1);
		await expect(page.getByTestId('opener-is-focused')).toHaveText('false');

		await press({ page, testId: 'close' });
		await expect(page.getByTestId('dialog')).toBeHidden();
		await expectFocusReturnSeenByReact({ page, focusCount: '3', blurCount: '2' });
	});
});

test.describe('another dialog opens in the commit that closes the dialog', () => {
	// The dialog that shows runs the waiting focus return first, in the body of its layout effect,
	// where React sees focus events. So focus passes through the first opener, and the other dialog
	// records it as the element to return focus to.
	test('the first dialog closes, and the other one returns focus to the first opener', async ({
		page,
	}) => {
		await open({ page });

		await press({ page, testId: 'close-and-open-other' });

		await expect(page.getByTestId('other-dialog')).toBeVisible();
		await expect(page.getByTestId('dialog')).toBeHidden();
		await expect(page.locator('dialog[open]')).toHaveCount(1);
		await expect(page.getByTestId('close-other')).toBeFocused();
		await expect(page.getByTestId('opener-focus-count')).toHaveText('2');
		await expect(page.getByTestId('opener-is-focused')).toHaveText('false');

		await press({ page, testId: 'close-other' });

		await expect(page.getByTestId('other-dialog')).toBeHidden();
		await expectFocusReturnSeenByReact({ page, focusCount: '3', blurCount: '2' });
	});
});

test.describe('the dialog closes below another open dialog', () => {
	// The opener is inert behind the other dialog, so the native close does not move focus. `Dialog`
	// parks only focus that the close moved: the focused button gets no blur and no second focus.
	test('focus stays in the other dialog, with no blur and no new focus', async ({ page }) => {
		await open({ page });
		await press({ page, testId: 'open-other' });
		await expect(page.getByTestId('other-dialog')).toBeVisible();

		await press({ page, testId: 'close-first-from-other' });

		await expect(page.getByTestId('dialog')).toBeHidden();
		await expect(page.getByTestId('other-dialog')).toBeVisible();
		await expect(page.locator('dialog[open]')).toHaveCount(1);
		await expect(page.getByTestId('close-first-from-other')).toBeFocused();
		await expect(page.getByTestId('close-first-from-other-native-focus-count')).toHaveText('1');
		await expect(page.getByTestId('close-first-from-other-native-blur-count')).toHaveText('0');
	});
});

test.describe('layers in the dialog', () => {
	test('an inner dialog returns focus to its opener in the outer dialog', async ({ page }) => {
		await open({ page });
		await press({ page, testId: 'inner-opener' });
		await expect(page.getByTestId('inner-dialog')).toBeVisible();

		await press({ page, testId: 'close-inner' });

		await expect(page.getByTestId('inner-dialog')).toBeHidden();
		await expect(page.getByTestId('inner-opener')).toBeFocused();
		await expect(page.getByTestId('inner-opener-focus-count')).toHaveText('2');
		await expect(page.getByTestId('content')).toBeVisible();
	});

	test('the outer dialog closes the inner one, and returns focus to its own opener', async ({
		page,
	}) => {
		await open({ page });
		await press({ page, testId: 'inner-opener' });
		await expect(page.getByTestId('inner-dialog')).toBeVisible();

		await press({ page, testId: 'close-outer-from-inner' });

		await expect(page.locator('dialog[open]')).toHaveCount(0);
		await expectFocusReturnSeenByReact({ page });
	});

	for (const testId of ['close-dialog-from-popover', 'close-both-from-popover'] as const) {
		test(`${testId}: the dialog closes with an open popover in it`, async ({ page }) => {
			await open({ page });
			await press({ page, testId: 'popover-opener' });
			await expect(page.getByTestId('popover')).toBeVisible();

			await press({ page, testId });

			await expect(page.getByTestId('dialog')).toBeHidden();
			await expect(page.getByTestId('popover')).toBeHidden();
			await expectFocusReturnSeenByReact({ page });
		});
	}
});

test.describe('no opener, or focus lost', () => {
	for (const testId of ['close', 'unmount'] as const) {
		test(`${testId}: an opener that was removed leaves focus on the body`, async ({ page }) => {
			const errors: Error[] = [];
			page.on('pageerror', (error) => errors.push(error));
			await open({ page });
			await press({ page, testId: 'remove-opener' });
			await expect(page.getByTestId('opener')).toHaveCount(0);

			await press({ page, testId });

			await expect(page.getByTestId('dialog')).toBeHidden();
			await expect(page.locator('body')).toBeFocused();
			expect(errors).toEqual([]);
		});
	}

	// The browser's doing: the native `close()` of a modal dialog returns focus in any case.
	test('focus lost in the dialog, then Escape: the native close returns focus to the opener', async ({
		page,
	}) => {
		await open({ page });
		await press({ page, testId: 'remove-focused' });
		await expect(page.locator('body')).toBeFocused();

		await page.keyboard.press('Escape');

		await expect(page.getByTestId('dialog')).toBeHidden();
		await expectFocusReturnSeenByReact({ page });
	});

	// The native close returns focus in any case, also for a dialog that unmounts while it is open.
	test('focus lost in the dialog, then an unmount: focus returns to the opener', async ({
		page,
	}) => {
		await open({ page });

		await press({ page, testId: 'remove-focused-then-unmount' });

		await expect(page.getByTestId('dialog')).toBeHidden();
		await expectFocusReturnSeenByReact({ page });
	});

	// Focus that a mouse user leaves on the `<dialog>` itself is in the dialog, so it returns.
	for (const testId of ['close', 'unmount'] as const) {
		test(`${testId}: a mouse press on text, then on the button, returns focus to the opener`, async ({
			page,
		}) => {
			await open({ page });
			// A press on text puts focus on the `<dialog>`.
			await page.getByTestId('text').click();
			await expect(page.getByTestId('dialog')).toBeFocused();

			// A mouse press on a button focuses it. In WebKit, focus stays on the `<dialog>`.
			await page.getByTestId(testId).click();

			await expect(page.getByTestId('dialog')).toBeHidden();
			await expectFocusReturnSeenByReact({ page });
		});
	}
});

/**
 * A gap of the browser, not of React. In Chromium, after a mouse press on a button in a `<dialog>`,
 * the native `close()` gives a text field focus with no caret, so typed keys are lost. A plain
 * `<dialog>` with no React does the same. Firefox and WebKit keep the caret.
 *
 * `Dialog` calls `blur()` on the opener in the commit and `focus()` after it, so that React sees the
 * focus return. That also puts the caret back. These tests pin it: without the focus return after
 * the commit, the mouse cases fail in Chromium (the field has focus, and the typed keys are lost),
 * and pass in Firefox and WebKit.
 */
test.describe('typed keys reach a text field opener', () => {
	const fields = ['text-opener', 'textarea-opener'] as const;
	const closeButtons = [
		{ testId: 'close', name: '`isOpen` turns `false`' },
		{ testId: 'unmount', name: 'the dialog unmounts while it is open' },
	] as const;

	// The field has focus and some text, and a key opens the dialog. So the field is the opener.
	async function openFromField({
		page,
		fieldTestId,
	}: {
		page: Page;
		fieldTestId: (typeof fields)[number];
	}): Promise<void> {
		await page.getByTestId(fieldTestId).focus();
		await page.keyboard.type('ab');
		await page.keyboard.press('F8');
		await expect(page.getByTestId('content')).toBeVisible();
	}

	async function expectTypedKeysInField({
		page,
		fieldTestId,
	}: {
		page: Page;
		fieldTestId: (typeof fields)[number];
	}): Promise<void> {
		await expect(page.getByTestId(fieldTestId)).toBeFocused();
		await page.keyboard.type('cd');
		await expect(page.getByTestId(fieldTestId)).toHaveValue('abcd');
	}

	for (const fieldTestId of fields) {
		for (const { testId, name } of closeButtons) {
			test(`${fieldTestId}, a mouse press on the button: ${name}`, async ({ page }) => {
				await openFromField({ page, fieldTestId });

				await page.getByTestId(testId).click();

				await expect(page.getByTestId('dialog')).toBeHidden();
				await expectTypedKeysInField({ page, fieldTestId });
			});

			// The control: a close from the keyboard keeps the caret in every browser.
			test(`${fieldTestId}, the button from the keyboard: ${name}`, async ({ page }) => {
				await openFromField({ page, fieldTestId });

				await press({ page, testId });

				await expect(page.getByTestId('dialog')).toBeHidden();
				await expectTypedKeysInField({ page, fieldTestId });
			});
		}
	}
});

test.describe('the page behind the dialog', () => {
	test('the dialog has closed before the next task', async ({ page }) => {
		await open({ page });

		await press({ page, testId: 'close' });

		await expect(page.getByTestId('open-in-next-task')).toHaveText('false');
	});

	// The dialog closes in the commit, so the page is not inert in the effects of that commit.
	// `Dialog` does not take the focus back.
	test('a focus() call outside the dialog, in an effect of the commit that closes it, keeps focus', async ({
		page,
	}) => {
		await page.getByTestId('should-focus-outside-in-effect').check();
		await open({ page });

		await press({ page, testId: 'close' });

		await expect(page.getByTestId('dialog')).toBeHidden();
		await expect(page.getByTestId('outside')).toBeFocused();
		await expect(page.getByTestId('opener-focus-count')).toHaveText('1');
	});

	test('a focus() call in an effect of the commit that unmounts the dialog keeps focus', async ({
		page,
	}) => {
		await page.getByTestId('should-focus-outside-in-effect').check();
		await open({ page });

		await press({ page, testId: 'unmount' });

		await expect(page.getByTestId('dialog')).toBeHidden();
		await expect(page.getByTestId('outside')).toBeFocused();
		await expect(page.getByTestId('opener-focus-count')).toHaveText('1');
	});
});

test.describe('React shows the dialog again', () => {
	/**
	 * StrictMode runs the effects of a mount twice. The second run closes the dialog and shows it
	 * again, so focus goes to the opener and back, and the opener counts more focuses and blurs. The
	 * tests read the counts after the open, and check that the close adds one focus and no blur.
	 */
	async function openInStrictMode({
		page,
	}: {
		page: Page;
	}): Promise<{ focusCount: number; blurCount: number }> {
		await page.getByTestId('is-strict-mode').check();
		await press({ page, testId: 'opener' });
		await expect(page.getByTestId('content')).toBeVisible();
		await expect(page.locator('dialog[open]')).toHaveCount(1);
		await expect(page.getByTestId('close')).toBeFocused();
		await expect(page.getByTestId('opener-is-focused')).toHaveText('false');
		return {
			focusCount: Number(await page.getByTestId('opener-focus-count').innerText()),
			blurCount: Number(await page.getByTestId('opener-blur-count').innerText()),
		};
	}

	for (const testId of ['close', 'unmount'] as const) {
		test(`StrictMode, ${testId}: a dialog that mounts open is open with focus inside, and returns focus`, async ({
			page,
		}) => {
			const { focusCount, blurCount } = await openInStrictMode({ page });

			await press({ page, testId });

			await expect(page.getByTestId('dialog')).toBeHidden();
			await expectFocusReturnSeenByReact({
				page,
				focusCount: String(focusCount + 1),
				blurCount: String(blurCount),
			});
		});
	}

	// React hides the dialog while its content suspends, then shows it again.
	test('Suspense: the dialog shows again with focus where it was, and returns focus when it closes', async ({
		page,
	}) => {
		await open({ page });
		// The fallback shows for only `suspendTime` (300 ms), and a slow press can outlast it. So the
		// page marks the body when the fallback shows, and the test checks the mark.
		await page.evaluate(() => {
			const observer = new MutationObserver(() => {
				if (document.querySelector('[data-testid="fallback"]')) {
					document.body.setAttribute('data-has-shown-fallback', 'true');
					observer.disconnect();
				}
			});
			observer.observe(document.body, { childList: true, subtree: true });
		});

		await press({ page, testId: 'suspend' });

		await expect(page.locator('body')).toHaveAttribute('data-has-shown-fallback', 'true');
		await expect(page.getByTestId('fallback')).toHaveCount(0);
		await expect(page.getByTestId('content')).toBeVisible();
		await expect(page.locator('dialog[open]')).toHaveCount(1);
		await expect(page.getByTestId('suspend')).toBeFocused();

		await press({ page, testId: 'close' });
		await expect(page.getByTestId('dialog')).toBeHidden();
		await expect(page.getByTestId('opener')).toBeFocused();
		await expect(page.getByTestId('opener-is-focused')).toHaveText('true');
	});
});
