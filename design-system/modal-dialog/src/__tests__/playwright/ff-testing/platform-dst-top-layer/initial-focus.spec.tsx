import { expect, test } from '@af/integration-testing';

/**
 * Initial-focus matrix for `ModalDialog` running on the top-layer path.
 *
 * `top-layer/useInitialFocus` for `role="dialog"` prefers the first element
 * with the native HTML `autofocus` attribute, and falls back to the first
 * focusable element inside the popover.
 *
 * See: `platform/packages/design-system/top-layer/notes/architecture/focus.md`.
 */

const featureFlag = 'platform-dst-top-layer';

// With nothing focusable, focus stays where the browser put it: on the scrolling body in Chrome,
// on the `<dialog>` in Firefox and WebKit.
const focusWithNothingFocusable = {
	chromium: 'scrolling-text-only-modal--scrollable',
	firefox: 'scrolling-text-only-modal',
	webkit: 'scrolling-text-only-modal',
} as const;

test.describe('ModalDialog top-layer — initial focus matrix', () => {
	test('default modal focuses its first control in modern React mode', async ({ page }) => {
		await page.visitExample<
			typeof import('../../../../../examples/98-testing-initial-focus-matrix.tsx')
		>('design-system', 'modal-dialog', 'testing-initial-focus-matrix', {
			featureFlag,
			'react-18-mode': 'modern',
		});

		const trigger = page.getByTestId('default-modal-trigger');
		const dialog = page.getByTestId('default-modal');

		await trigger.click();
		await expect(dialog).toBeVisible();
		await expect(page.getByTestId('default-modal--close-button')).toBeFocused();
	});

	test('native [autofocus] wins in modern React mode', async ({ page }) => {
		await page.visitExample<
			typeof import('../../../../../examples/98-testing-initial-focus-matrix.tsx')
		>('design-system', 'modal-dialog', 'testing-initial-focus-matrix', {
			featureFlag,
			'react-18-mode': 'modern',
		});

		const trigger = page.getByTestId('native-autofocus-modal-trigger');
		const dialog = page.getByTestId('native-autofocus-modal');

		await trigger.click();
		await expect(dialog).toBeVisible();
		await expect(page.getByTestId('native-autofocus-input')).toBeFocused();
	});

	// Chrome focuses the scrolling body at the show. A ref callback sets the attribute on the second
	// field in the same commit, after the show, so it wins over the first field.
	test('native [autofocus] set in a ref callback wins over a scrolling body', async ({ page }) => {
		await page.visitExample<
			typeof import('../../../../../examples/98-testing-initial-focus-matrix.tsx')
		>('design-system', 'modal-dialog', 'testing-initial-focus-matrix', {
			featureFlag,
			'react-18-mode': 'modern',
		});

		await page.getByTestId('scrolling-native-autofocus-modal-trigger').click();
		await expect(page.getByTestId('scrolling-native-autofocus-modal')).toBeVisible();
		await expect(page.locator('dialog[open]')).toHaveCount(1);
		await expect(page.getByTestId('scrolling-native-autofocus-field')).toBeFocused();
	});

	// The modal moves focus only as it opens. An effect sets the attribute after that.
	test('native [autofocus] set after the open does not take focus', async ({ page }) => {
		await page.visitExample<
			typeof import('../../../../../examples/98-testing-initial-focus-matrix.tsx')
		>('design-system', 'modal-dialog', 'testing-initial-focus-matrix', {
			featureFlag,
			'react-18-mode': 'modern',
		});

		await page.getByTestId('scrolling-late-autofocus-modal-trigger').click();
		await expect(page.getByTestId('scrolling-late-autofocus-modal')).toBeVisible();
		await expect(page.getByTestId('scrolling-late-autofocus-first')).toBeFocused();

		await expect(page.getByTestId('scrolling-late-autofocus-field')).toHaveAttribute(
			'autofocus',
			'',
		);
		await expect(page.getByTestId('scrolling-late-autofocus-first')).toBeFocused();
	});

	// Chrome focuses the scrolling body at the show, then React focuses the `autoFocus` field. The
	// modal does not move focus again.
	test('a React autoFocus field in a scrolling body takes focus once', async ({ page }) => {
		await page.visitExample<
			typeof import('../../../../../examples/98-testing-initial-focus-matrix.tsx')
		>('design-system', 'modal-dialog', 'testing-initial-focus-matrix', {
			featureFlag,
			'react-18-mode': 'modern',
		});

		await page.getByTestId('scrolling-autofocus-field-modal-trigger').click();
		await expect(page.getByTestId('scrolling-autofocus-field-modal')).toBeVisible();

		await expect(page.getByTestId('scrolling-autofocus-field-target')).toBeFocused();
		await expect(page.getByTestId('scrolling-autofocus-field-focus-count')).toHaveText('1');
	});

	// Nothing in the modal can take focus, so focus stays where the browser put it: on the scrolling
	// body in Chrome (a keyboard user can scroll it), on the `<dialog>` in Firefox and WebKit.
	test('a scrolling body with nothing focusable keeps the focus of the browser', async ({
		page,
		browserName,
	}) => {
		await page.visitExample<
			typeof import('../../../../../examples/98-testing-initial-focus-matrix.tsx')
		>('design-system', 'modal-dialog', 'testing-initial-focus-matrix', {
			featureFlag,
			'react-18-mode': 'modern',
		});
		const focused = page.getByTestId(focusWithNothingFocusable[browserName]);

		await page.getByTestId('scrolling-text-only-modal-trigger').click();
		await expect(page.getByTestId('scrolling-text-only-modal')).toBeVisible();
		await expect(focused).toBeFocused();

		// The body becomes a Tab stop a frame after the open. Focus stays where it was.
		await expect(page.getByTestId('scrolling-text-only-modal--scrollable')).toHaveAttribute(
			'tabindex',
			'0',
		);
		await expect(focused).toBeFocused();
	});
});

/**
 * A scrolling body with no close button. Chrome's `showModal()` focuses the scrollable body, which
 * comes before the fields. Legacy (gate off), Firefox and Safari focus the first field, or the
 * first footer button when the body has no field. The top-layer `Dialog` does not count Chrome's
 * focus on the body, so the gate on matches them. Focus that the content takes itself stays.
 */
const scrollingBodyCases = [
	{ variant: 'scrolling-form', target: 'scrolling-form-field' },
	{ variant: 'scrolling-text', target: 'scrolling-text-cancel' },
	{ variant: 'scrolling-autofocus-field', target: 'scrolling-autofocus-field-target' },
	{ variant: 'scrolling-heading', target: 'scrolling-heading-target' },
	{ variant: 'scrolling-auto-focus-ref', target: 'scrolling-auto-focus-ref-target' },
] as const;

for (const gate of ['on', 'off'] as const) {
	test.describe(`ModalDialog scrolling body initial focus, gate ${gate}`, () => {
		for (const { variant, target } of scrollingBodyCases) {
			test(`${variant} focuses ${target}, not the body`, async ({ page }) => {
				await page.visitExample<
					typeof import('../../../../../examples/98-testing-initial-focus-matrix.tsx')
				>('design-system', 'modal-dialog', 'testing-initial-focus-matrix', {
					featureFlag: gate === 'on' ? featureFlag : `${featureFlag}=false`,
					'react-18-mode': 'modern',
				});

				await page.getByTestId(`${variant}-modal-trigger`).click();
				await expect(page.getByTestId(`${variant}-modal`)).toBeVisible();
				// The gate is on only when the modal is a native `<dialog>`.
				await expect(page.locator('dialog[open]')).toHaveCount(gate === 'on' ? 1 : 0);
				await expect(page.getByTestId(target)).toBeFocused();

				// The body becomes a Tab stop a frame after the open. Focus stays on the target.
				await page.evaluate(
					() =>
						new Promise<void>((resolve) =>
							requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
						),
				);
				await expect(page.getByTestId(`${variant}-modal--scrollable`)).toHaveAttribute(
					'tabindex',
					'0',
				);
				await expect(page.getByTestId(target)).toBeFocused();
			});
		}
	});
}
