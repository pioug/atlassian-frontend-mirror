import { expect, type Page, test } from '@af/integration-testing';

/**
 * The initial focus of a modal `Dialog` (`internal/set-dialog-initial-focus.tsx`).
 *
 * `showModal()` sets the initial focus, and it stays. One browser choice does not count: Chrome
 * focuses a scroll container that comes before the first control. Focus then moves to the first
 * `[autofocus]` element, else the first focusable element, as in Firefox and WebKit.
 *
 * See `notes/decisions/react-autofocus-and-focus-on-open.md`.
 */

type TBrowserName = 'chromium' | 'firefox' | 'webkit';

// The `data-testid` of the focused element: one for every engine, or one for each engine.
type TExpectedFocus = string | Readonly<Record<TBrowserName, string>>;

type TCase = { variant: string; focus: TExpectedFocus };

async function visit({ page }: { page: Page }) {
	await page.visitExample<typeof import('../../examples/181-testing-dialog-initial-focus.tsx')>(
		'design-system',
		'top-layer',
		'testing-dialog-initial-focus',
	);
}

// From the keyboard, so the trigger has focus before the open in every browser.
async function open({ page, variant }: { page: Page; variant: string }) {
	await page.getByTestId(`open-${variant}`).press('Enter');
	await expect(page.getByTestId('content')).toBeVisible();
}

function getFocusTestId({
	browserName,
	focus,
}: {
	browserName: TBrowserName;
	focus: TExpectedFocus;
}): string {
	if (typeof focus === 'string') {
		return focus;
	}
	return focus[browserName];
}

// The elements in the layer that took focus, in order.
async function getFocusLog({ page }: { page: Page }): Promise<string[]> {
	const log = await page.getByTestId('focus-log').textContent();
	return (log ?? '').split(' ').filter(Boolean);
}

// Chrome focuses the scroll container in `showModal()`. Firefox and WebKit do not.
const focusLogOfScrollField: Readonly<Record<TBrowserName, readonly string[]>> = {
	chromium: ['scroller', 'field'],
	firefox: ['field'],
	webkit: ['field'],
};

// The content calls `focus()` on a scroll container with no `tabindex`, after `showModal()`. Chrome
// has focus there already. Firefox honours the call. WebKit does not.
const focusLogOfFocusCallWithNoTabindex: Readonly<Record<TBrowserName, readonly string[]>> = {
	chromium: ['scroller', 'field'],
	firefox: ['field', 'scroller', 'field'],
	webkit: ['field'],
};

// With nothing focusable, focus stays where the browser put it.
const focusWithNothingFocusable: TExpectedFocus = {
	chromium: 'scroller',
	firefox: 'layer',
	webkit: 'layer',
};

test.describe('Dialog initial focus: a scroll container before the first control', () => {
	test('scroll-field', async ({ page }) => {
		await visit({ page });

		await open({ page, variant: 'scroll-field' });

		await expect(page.getByTestId('field')).toBeFocused();
	});

	// The StrictMode cleanup hides the dialog, and the dialog shows again.
	test('scroll-field in StrictMode', async ({ page }) => {
		await visit({ page });
		await page.getByTestId('is-strict-mode').check();

		await open({ page, variant: 'scroll-field' });

		await expect(page.getByTestId('field')).toBeFocused();
	});

	const textOnlyCases: readonly TCase[] = [
		{ variant: 'scroll-text-footer-button', focus: 'close' },
		{ variant: 'scroll-text-only', focus: focusWithNothingFocusable },
	];

	// These tests skip the axe check. The case under test is a scroll container with text only and
	// no `tabindex`, which axe reports (`scrollable-region-focusable`).
	for (const { variant, focus } of textOnlyCases) {
		test(`${variant}`, async ({ page, browserName, skipAxeCheck }) => {
			skipAxeCheck();
			await visit({ page });

			await open({ page, variant });

			await expect(page.getByTestId(getFocusTestId({ browserName, focus }))).toBeFocused();
		});

		test(`${variant} in StrictMode`, async ({ page, browserName, skipAxeCheck }) => {
			skipAxeCheck();
			await visit({ page });
			await page.getByTestId('is-strict-mode').check();

			await open({ page, variant });

			await expect(page.getByTestId(getFocusTestId({ browserName, focus }))).toBeFocused();
		});
	}

	test('focus moves to the field once', async ({ page, browserName }) => {
		await visit({ page });

		await open({ page, variant: 'scroll-field' });

		await expect(page.getByTestId('field')).toBeFocused();
		expect(await getFocusLog({ page })).toEqual(focusLogOfScrollField[browserName]);
	});

	test('a reopen focuses the field again', async ({ page }) => {
		await visit({ page });
		await open({ page, variant: 'scroll-field' });
		await expect(page.getByTestId('field')).toBeFocused();
		await page.keyboard.press('Escape');
		await expect(page.getByTestId('content')).toBeHidden();

		await open({ page, variant: 'scroll-field' });

		await expect(page.getByTestId('field')).toBeFocused();
	});

	// The `<dialog>` stays mounted, so `showModal()` runs again on the same element.
	test('a reopen during the exit focuses the field again', async ({ page }) => {
		await visit({ page });
		await open({ page, variant: 'scroll-reopen-during-exit' });
		await expect(page.getByTestId('field')).toBeFocused();
		// Marks the host, to check that the reopen keeps the same element.
		await page.getByTestId('layer').evaluate((element) => {
			element.setAttribute('data-test-first-host', '');
		});

		await page.getByTestId('reopen-during-exit').press('Enter');

		await expect(page.getByTestId('content')).toBeVisible();
		await expect(page.getByTestId('layer')).toHaveAttribute('data-test-first-host', '');
		await expect(page.getByTestId('field')).toBeFocused();
	});

	test('a field that mounts after the open does not take focus', async ({ page, browserName }) => {
		await visit({ page });
		const focused = page.getByTestId(
			getFocusTestId({ browserName, focus: focusWithNothingFocusable }),
		);
		await open({ page, variant: 'scroll-late-field' });
		await expect(focused).toBeFocused();

		await expect(page.getByTestId('late-field')).toBeVisible();

		await expect(focused).toBeFocused();
	});
});

test.describe('Dialog initial focus: focus that the content takes stays', () => {
	const cases: readonly TCase[] = [
		{ variant: 'scroll-react-autofocus', focus: 'target' },
		{ variant: 'scroll-heading-ref-callback', focus: 'target' },
		{ variant: 'scroll-heading-layout-effect', focus: 'target' },
		{ variant: 'scroll-container-focus-call', focus: 'scroller' },
		// Focus is in a shadow root, so the host is the active element. The host is a scroll container
		// with no `tabindex`, and focus stays in its shadow root.
		{ variant: 'shadow-root-focus-call', focus: 'shadow-host' },
	];

	for (const { variant, focus } of cases) {
		test(`${variant}`, async ({ page, browserName }) => {
			await visit({ page });

			await open({ page, variant });

			await expect(page.getByTestId(getFocusTestId({ browserName, focus }))).toBeFocused();
		});
	}

	test('focus moves to a React `autoFocus` field once', async ({ page }) => {
		await visit({ page });

		await open({ page, variant: 'scroll-react-autofocus' });

		await expect(page.getByTestId('target')).toBeFocused();
		const targetFocusCount = (await getFocusLog({ page })).filter(
			(testId) => testId === 'target',
		).length;
		expect(targetFocusCount).toBe(1);
	});

	test('scroll-react-autofocus in StrictMode', async ({ page }) => {
		await visit({ page });
		await page.getByTestId('is-strict-mode').check();

		await open({ page, variant: 'scroll-react-autofocus' });

		await expect(page.getByTestId('target')).toBeFocused();
	});
});

test.describe('Dialog initial focus: a `focus()` call on a scroll container with no `tabindex`', () => {
	// `Dialog` cannot tell the call from Chrome's own focus on the scroll container, so it does not
	// count in any browser. Content that wants focus there sets a `tabindex`.
	test('the call does not count, and the field takes focus', async ({ page, browserName }) => {
		await visit({ page });

		await open({ page, variant: 'scroll-container-focus-call-no-tabindex' });

		await expect(page.getByTestId('field')).toBeFocused();
		expect(await getFocusLog({ page })).toEqual(focusLogOfFocusCallWithNoTabindex[browserName]);
	});
});

test.describe('Dialog initial focus: a nested layer that mounts open with the dialog', () => {
	/**
	 * The nested layer comes before the first control of the dialog. The dialog takes its initial
	 * focus first: its own first control, not one in the nested layer, which is still closed. Then the
	 * nested layer shows and takes its initial focus.
	 */
	const cases: readonly {
		variant: string;
		focusLog: Readonly<Record<TBrowserName, readonly string[]>>;
	}[] = [
		{
			variant: 'scroll-nested-dialog',
			focusLog: {
				chromium: ['scroller', 'field', 'nested-scroller', 'nested-field'],
				firefox: ['field', 'nested-field'],
				webkit: ['field', 'nested-field'],
			},
		},
		{
			variant: 'scroll-nested-popover',
			focusLog: {
				chromium: ['scroller', 'field', 'nested-field'],
				firefox: ['field', 'nested-field'],
				webkit: ['field', 'nested-field'],
			},
		},
	];

	for (const { variant, focusLog } of cases) {
		test(`${variant}: the nested layer takes focus on its first control`, async ({ page }) => {
			await visit({ page });

			await open({ page, variant });

			await expect(page.getByTestId('nested-content')).toBeVisible();
			await expect(page.getByTestId('nested-field')).toBeFocused();
		});

		test(`${variant}: the dialog takes focus on its own first control first`, async ({
			page,
			browserName,
		}) => {
			// Not from the `Dialog` code: a copy of this DOM with a `display: none` element in place of
			// the nested layer, shown with a native `showModal()` call, can do the same. Measured
			// 2026-11-27: this check fails in 30 of 30 runs, with and without the initial focus rule.
			test.fixme(
				browserName === 'webkit',
				'Playwright WebKit: `showModal()` leaves focus on the body when a closed layer with a control comes before the first control',
			);
			await visit({ page });

			await open({ page, variant });

			await expect(page.getByTestId('nested-field')).toBeFocused();
			expect(await getFocusLog({ page })).toEqual(focusLog[browserName]);
		});
	}
});

test.describe('Dialog initial focus: the `[autofocus]` attribute', () => {
	const cases: readonly TCase[] = [
		{ variant: 'scroll-autofocus-attribute', focus: 'target' },
		{ variant: 'scroll-autofocus-attribute-ref-callback', focus: 'target' },
	];

	for (const { variant, focus } of cases) {
		test(`${variant}`, async ({ page, browserName }) => {
			await visit({ page });

			await open({ page, variant });

			await expect(page.getByTestId(getFocusTestId({ browserName, focus }))).toBeFocused();
		});
	}

	test('an attribute set after the open does not take focus', async ({ page }) => {
		await visit({ page });
		await open({ page, variant: 'scroll-autofocus-attribute-late' });
		await expect(page.getByTestId('field')).toBeFocused();

		await expect(page.getByTestId('target')).toHaveAttribute('autofocus', '');

		await expect(page.getByTestId('field')).toBeFocused();
	});
});

// Chrome makes a scroll container with no control in it a Tab stop, so the focus wrap does too.
// WebKit does not focus it, so Tab moves on.
test.describe('Dialog focus wrap: a scroll container with text only is a Tab stop', () => {
	function getFocusOnScroller({ browserName }: { browserName: TBrowserName }): string {
		return browserName === 'webkit' ? 'close' : 'scroller';
	}

	test('scroll-text-footer-button', async ({ page, browserName, skipAxeCheck }) => {
		test.fixme(browserName === 'firefox', 'Not yet run in Firefox');
		skipAxeCheck();
		const focusOnScroller = getFocusOnScroller({ browserName });
		await visit({ page });
		await open({ page, variant: 'scroll-text-footer-button' });
		await expect(page.getByTestId('close')).toBeFocused();

		await page.keyboard.press('Shift+Tab');
		await expect(page.getByTestId(focusOnScroller)).toBeFocused();

		// A keyboard user can scroll the text once the scroll container has focus.
		await page.keyboard.press('PageDown');
		await expect
			.poll(() => page.getByTestId('scroller').evaluate((element) => element.scrollTop > 0))
			.toBe(focusOnScroller === 'scroller');

		await page.keyboard.press('Tab');
		await expect(page.getByTestId('close')).toBeFocused();

		await page.keyboard.press('Tab');
		await expect(page.getByTestId(focusOnScroller)).toBeFocused();
	});
});

test.describe('Dialog initial focus: the focus of the browser stays', () => {
	const cases: readonly TCase[] = [
		{ variant: 'no-scroll', focus: 'first' },
		{ variant: 'links-only', focus: 'first' },
		// Chrome and WebKit focus an element with `tabindex="-1"`. Firefox focuses the `<dialog>`.
		{
			variant: 'negative-tabindex-only',
			focus: { chromium: 'negative-tabindex', firefox: 'layer', webkit: 'negative-tabindex' },
		},
		{ variant: 'nothing-focusable', focus: 'layer' },
		// A `<summary>` is not in our list of focusable elements, and it is not a scroll container.
		{ variant: 'summary-first', focus: 'summary' },
		// A scroll container with a `tabindex` attribute is a Tab stop in every browser.
		{ variant: 'scroll-container-tabindex', focus: 'scroller' },
	];

	for (const { variant, focus } of cases) {
		test(`${variant}`, async ({ page, browserName }) => {
			await visit({ page });

			await open({ page, variant });

			await expect(page.getByTestId(getFocusTestId({ browserName, focus }))).toBeFocused();
		});
	}
});

test.describe('Popover initial focus does not change', () => {
	// A `focus()` call on a scroll container with no `tabindex` always works in Chrome. Firefox
	// honours it only when layout is up to date, which it is not here, just after `showPopover()`.
	// WebKit never honours it. So in Firefox and WebKit the popover takes its role focus.
	test('a `focus()` call on a scroll container with no `tabindex`', async ({
		page,
		browserName,
		skipAxeCheck,
	}) => {
		// The scroll container has text only and no `tabindex` (axe `scrollable-region-focusable`).
		skipAxeCheck();
		await visit({ page });

		const focus = { chromium: 'scroller', firefox: 'close', webkit: 'close' };

		await open({ page, variant: 'popover-scroll-container-focus-call' });

		await expect(page.getByTestId(focus[browserName])).toBeFocused();
	});
});
