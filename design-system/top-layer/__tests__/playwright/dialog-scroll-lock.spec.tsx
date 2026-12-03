/* eslint-disable testing-library/prefer-screen-queries */

import { expect, type Page, test } from '@af/integration-testing';

test.describe('DialogScrollLock', () => {
	test('should prevent body scrolling when dialog is open', async ({ page }) => {
		await page.visitExample<typeof import('../../examples/98-testing-dialog-scroll-lock.tsx')>(
			'design-system',
			'top-layer',
			'testing-dialog-scroll-lock',
		);

		// Reset body overflow to a known scrollable value so the test does not
		// depend on whatever the example page or a prior test leaked into the
		// document.
		await page.evaluate(() => {
			document.body.style.overflow = '';
		});

		// Body should be scrollable before dialog opens
		const overflowBefore = await page.evaluate(() => document.body.style.overflow);
		expect(overflowBefore).not.toBe('hidden');

		// Open dialog
		await page.getByTestId('dialog-trigger').click();
		await expect(page.getByTestId('dialog-body')).toBeVisible();

		// Body should NOT be scrollable while dialog is open
		const overflowDuring = await page.evaluate(() => document.body.style.overflow);
		expect(overflowDuring).toBe('hidden');

		// Close dialog via Escape - dialog auto-focuses first focusable element
		const closeBtn = page.locator('dialog button[aria-label="Close"]');
		await expect(closeBtn).toBeFocused();
		await closeBtn.click({ trial: true });
		await page.keyboard.press('Escape');
		await expect(page.getByTestId('dialog-body')).toBeHidden();

		// Body should be scrollable again after dialog closes.
		// `DialogScrollLock` releases the lock synchronously on the dialog's
		// `close` event, so the value is observable immediately after the
		// dialog is hidden.
		const overflowAfter = await page.evaluate(() => document.body.style.overflow);
		expect(overflowAfter).not.toBe('hidden');
	});

	test('should restore original overflow value on close', async ({ page }) => {
		await page.visitExample<typeof import('../../examples/98-testing-dialog-scroll-lock.tsx')>(
			'design-system',
			'top-layer',
			'testing-dialog-scroll-lock',
		);

		// Set a custom overflow value before opening
		await page.evaluate(() => {
			document.body.style.overflow = 'scroll';
		});

		// Open dialog
		await page.getByTestId('dialog-trigger').click();
		await expect(page.getByTestId('dialog-body')).toBeVisible();

		// Body overflow should be hidden
		const overflowDuring = await page.evaluate(() => document.body.style.overflow);
		expect(overflowDuring).toBe('hidden');

		// Close dialog - dialog auto-focuses first focusable element
		const closeBtn2 = page.locator('dialog button[aria-label="Close"]');
		await expect(closeBtn2).toBeFocused();
		await closeBtn2.click({ trial: true });
		await page.keyboard.press('Escape');
		await expect(page.getByTestId('dialog-body')).toBeHidden();

		// Should restore original 'scroll' value, not empty string.
		const overflowAfter = await page.evaluate(() => document.body.style.overflow);
		expect(overflowAfter).toBe('scroll');
	});
});

async function visitTwoLocksExample({ page }: { page: Page }): Promise<void> {
	await page.visitExample<
		typeof import('../../examples/183-testing-dialog-scroll-lock-nested.tsx')
	>('design-system', 'top-layer', 'testing-dialog-scroll-lock-nested');
	// The page is tall, and can scroll, only when the example is on the page.
	await expect(page.getByTestId('first-trigger')).toBeVisible();
}

async function setBodyOverflow({ page, value }: { page: Page; value: string }): Promise<void> {
	await page.evaluate((overflow) => {
		document.body.style.overflow = overflow;
	}, value);
}

function getBodyOverflow({ page }: { page: Page }): Promise<string> {
	return page.evaluate(() => document.body.style.overflow);
}

// Turns the wheel beside the dialogs, on the page behind them. Then watches the page for half a
// second: it reports a scroll as soon as it sees one. At the end it puts the page back at the top.
async function doesWheelScrollPage({ page }: { page: Page }): Promise<boolean> {
	await page.mouse.move(20, 400);
	await page.mouse.wheel(0, 600);
	const didScroll = await page.evaluate(
		() =>
			new Promise<boolean>((resolve) => {
				const end = performance.now() + 500;
				function check(): void {
					if (window.scrollY > 0) {
						resolve(true);
						return;
					}
					if (performance.now() > end) {
						resolve(false);
						return;
					}
					requestAnimationFrame(check);
				}
				check();
			}),
	);
	await page.evaluate(() => window.scrollTo(0, 0));
	return didScroll;
}

/**
 * Two locks are active at the same time, and the first lock is released before the lock that came
 * after it. The page must stay locked while a lock is active, and must scroll again when the last
 * lock is released.
 */
test.describe('DialogScrollLock with two locks', () => {
	test('the page scrolls again when the first dialog closes with a dialog open inside it', async ({
		page,
	}) => {
		await visitTwoLocksExample({ page });
		await setBodyOverflow({ page, value: '' });
		expect(await doesWheelScrollPage({ page })).toBe(true);

		await page.getByTestId('first-trigger').click();
		await page.getByTestId('nested-trigger').click();
		await expect(page.getByTestId('nested-dialog')).toBeVisible();
		expect(await getBodyOverflow({ page })).toBe('hidden');
		expect(await doesWheelScrollPage({ page })).toBe(false);

		// The first dialog closes, and it closes the nested dialog with it.
		await page.getByTestId('nested-close-first').click();
		await expect(page.getByTestId('first-dialog')).toBeHidden();
		await expect(page.getByTestId('nested-dialog')).toBeHidden();

		await expect.poll(() => getBodyOverflow({ page })).toBe('');
		expect(await doesWheelScrollPage({ page })).toBe(true);
	});

	test('the page stays locked while the second dialog is open, and scrolls again after it closes', async ({
		page,
	}) => {
		await visitTwoLocksExample({ page });
		// A value of the page, to see that the last release puts it back.
		await setBodyOverflow({ page, value: 'scroll' });

		await page.getByTestId('first-trigger').click();
		await page.getByTestId('second-trigger').click();
		await expect(page.getByTestId('second-dialog')).toBeVisible();
		expect(await getBodyOverflow({ page })).toBe('hidden');

		// The first dialog closes. The second dialog is still open, so the page is still locked.
		await page.getByTestId('second-close-first').click();
		await expect(page.getByTestId('first-dialog')).toBeHidden();
		await expect(page.getByTestId('second-dialog')).toBeVisible();
		expect(await getBodyOverflow({ page })).toBe('hidden');
		expect(await doesWheelScrollPage({ page })).toBe(false);

		await page.getByTestId('second-close').click();
		await expect(page.getByTestId('second-dialog')).toBeHidden();

		await expect.poll(() => getBodyOverflow({ page })).toBe('scroll');
		expect(await doesWheelScrollPage({ page })).toBe(true);
	});
});
