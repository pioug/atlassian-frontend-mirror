import { expect, type Page, test } from '@af/integration-testing';

// Below `sm` (48rem), the width of a phone.
const small = { width: 393, height: 727 };
const large = { width: 1280, height: 720 };

// `space.050`, the legacy modal gap from the viewport edges.
const edgeGap = 4;

/**
 * On the top layer, a popup with `appearance="UNSAFE_modal-below-sm"` shows as a modal `Dialog`
 * below `sm`, where legacy shows a modal: at the top of the viewport, over a blanket.
 */
async function openPopup({
	page,
	viewport = small,
	isTopLayer = true,
}: {
	page: Page;
	viewport?: { width: number; height: number };
	isTopLayer?: boolean;
}) {
	await page.setViewportSize(viewport);
	// No entry animation, so the layout is final as soon as the popup opens.
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.visitExample<typeof import('../../../../../examples/96-testing-modal-below-sm.tsx')>(
		'design-system',
		'popup',
		'testing-modal-below-sm',
		{ featureFlag: isTopLayer ? 'platform-dst-top-layer' : 'platform-dst-top-layer=false' },
	);
	await page.getByTestId('trigger').focus();
	await page.keyboard.press('Enter');
	await expect(page.getByTestId('popup')).toBeVisible();
}

function getModal({ page }: { page: Page }) {
	return page.getByTestId('popup--container');
}

function isFocusInModal({ page }: { page: Page }): Promise<boolean> {
	return getModal({ page }).evaluate((element) => element.contains(document.activeElement));
}

test.describe('Popup top-layer: UNSAFE_modal-below-sm', () => {
	test.beforeEach(({ skipAxeCheck }) => {
		skipAxeCheck();
	});

	test('shows a modal dialog at the top of the viewport, and its long content scrolls inside', async ({
		page,
	}) => {
		await openPopup({ page });

		const modal = getModal({ page });
		expect(await modal.evaluate((element) => element.matches('dialog:modal'))).toBe(true);
		const box = {
			x: edgeGap,
			y: edgeGap,
			width: small.width - 2 * edgeGap,
			height: small.height - 2 * edgeGap,
		};
		expect(await modal.boundingBox()).toEqual(box);

		// The content is taller than the modal. It scrolls inside: the modal and the page stay put.
		await expect(page.getByTestId('last')).not.toBeInViewport();
		await page.getByTestId('last').scrollIntoViewIfNeeded();
		await expect(page.getByTestId('last')).toBeInViewport();
		expect(await modal.boundingBox()).toEqual(box);
		expect(await page.evaluate(() => window.scrollY)).toBe(0);
	});

	test('moves focus into the modal, and Tab stays inside', async ({ page }) => {
		await openPopup({ page });

		// The browser picks the element. Chromium focuses the surface when it scrolls; Firefox and
		// WebKit focus the first control (the same gap as a ModalDialog with a scrolling body).
		expect(await isFocusInModal({ page })).toBe(true);

		await page.getByTestId('last').focus();
		await page.keyboard.press('Tab');
		await expect(page.getByTestId('first')).toBeFocused();
		await page.keyboard.press('Shift+Tab');
		await expect(page.getByTestId('last')).toBeFocused();
	});

	test('Escape asks onClose, and focus returns to the trigger', async ({ page }) => {
		await openPopup({ page });

		await page.keyboard.press('Escape');

		await expect(page.getByTestId('close-log')).toHaveText('escape');
		await expect(getModal({ page })).toBeHidden();
		await expect(page.getByTestId('trigger')).toBeFocused();
	});

	test('a press on the blanket asks onClose with a click event', async ({ page }) => {
		await openPopup({ page });

		// The modal leaves a `space.050` gap at the bottom of the viewport, so this press is on the
		// blanket.
		await page.mouse.click(small.width / 2, small.height - 1);

		await expect(page.getByTestId('close-log')).toHaveText('outside-press');
		await expect(getModal({ page })).toBeHidden();
	});

	test('is a popover, not a modal, at sm and above', async ({ page }) => {
		await openPopup({ page, viewport: large });

		const isOpenPopover = await getModal({ page }).evaluate((element) =>
			element.matches('[popover]:popover-open'),
		);
		expect(isOpenPopover).toBe(true);
		await expect(page.locator('dialog')).toHaveCount(0);
	});

	test('renders no <dialog> below sm with the flag off', async ({ page }) => {
		await openPopup({ page, isTopLayer: false });

		await expect(page.getByRole('dialog', { name: 'Modal below sm' })).toBeVisible();
		await expect(page.locator('dialog')).toHaveCount(0);
	});
});
