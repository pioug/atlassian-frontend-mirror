import invariant from 'tiny-invariant';

import { expect, type Page, test } from '@af/integration-testing';

// Width greater than 64rem (1024px)
const desktopViewport = { width: 1366, height: 768 };
// Width between 48rem and 64rem (768px and 1024px)
const tabletViewport = { width: 900, height: 768 };
// Width below 48rem (768px)
const mobileViewport = { width: 600, height: 768 };

// Each test visits the example once: in WebKit, a second `goto` while the first page is still
// loading can fail with "WebKit encountered an internal error".
async function visitResizableSlots(page: Page) {
	await page.visitExample<typeof import('../../../examples/resizable-slots.tsx')>(
		'design-system',
		'navigation-system',
		'resizable-slots',
	);
}

test.describe('side nav panel splitter', () => {
	test.describe('when screen size is greater than 64rem', () => {
		test.beforeEach(async ({ page }) => {
			await visitResizableSlots(page);
			await page.setViewportSize(desktopViewport);
		});

		test('side nav panel splitter should be visible [mobile=collapsed, desktop=expanded]', async ({
			page,
		}) => {
			// Side nav should be expanded by default
			const sideNav = page.getByRole('navigation', { name: /Side navigation/ });
			await expect(sideNav).toBeVisible();

			// Side nav panel splitter should be visible
			const sideNavPanelSplitter = page.getByTestId('side-nav-slot-panel-splitter');
			await expect(sideNavPanelSplitter).toBeVisible();
		});

		test('side nav panel splitter should be hidden [mobile=collapsed, desktop=collapsed]', async ({
			page,
		}) => {
			// Click the side nav toggle button to collapse the side nav
			await page.getByRole('button', { name: /Collapse sidebar/ }).click();

			// Side nav should be collapsed
			const sideNav = page.getByRole('navigation', { name: /Side navigation/ });
			await expect(sideNav).toBeHidden();
		});

		test('side nav panel splitter should be hidden [mobile=collapsed, desktop=collapsed, flyout=visible]', async ({
			page,
		}) => {
			// Click the side nav toggle button to collapse the side nav
			await page.getByRole('button', { name: /Collapse sidebar/ }).click();

			// Hover somewhere else to re-activate the flyout mouse listeners
			await page.getByRole('button', { name: /Switch apps/ }).hover();

			// Hover over the side nav toggle button to show the flyout
			await page.getByRole('button', { name: /Expand sidebar/ }).hover();

			// Side nav should be visible (in peek/flyout mode)
			const sideNav = page.getByRole('navigation', { name: /Side navigation/ });
			await expect(sideNav).toBeVisible();

			// Side nav panel splitter should be hidden
			const sideNavPanelSplitter = page.getByTestId('side-nav-slot-panel-splitter');
			await expect(sideNavPanelSplitter).toBeHidden();
		});
	});

	// When the screen size is between 48rem and 64rem:
	// - The side nav is resizable
	// - The side nav uses the mobile visibility state
	// - The side nav cannot enter the flyout (peek) mode
	test.describe('when screen size is between 48rem and 64rem', () => {
		test.beforeEach(async ({ page }) => {
			await visitResizableSlots(page);
		});

		test('side nav panel splitter should be hidden [mobile=collapsed, desktop=expanded]', async ({
			page,
		}) => {
			await page.setViewportSize(tabletViewport);

			// Side nav should be collapsed
			const sideNav = page.getByRole('navigation', { name: /Side navigation/ });
			await expect(sideNav).toBeHidden();

			// Side nav panel splitter should be hidden
			const sideNavPanelSplitter = page.getByTestId('side-nav-slot-panel-splitter');
			await expect(sideNavPanelSplitter).toBeHidden();
		});

		test('side nav panel splitter should be visible [mobile=expanded, desktop=expanded]', async ({
			page,
		}) => {
			await page.setViewportSize(tabletViewport);

			// Click the side nav toggle button to expand the side nav
			await page.getByRole('button', { name: /Expand sidebar/ }).click();

			// Side nav should be expanded
			const sideNav = page.getByRole('navigation', { name: /Side navigation/ });
			await expect(sideNav).toBeVisible();

			// Side nav panel splitter should be visible
			const sideNavPanelSplitter = page.getByTestId('side-nav-slot-panel-splitter');
			await expect(sideNavPanelSplitter).toBeVisible();
		});

		// Explicitly testing this scenario as it was a previous bug.
		test('side nav panel splitter should be visible [mobile=expanded, desktop=collapsed]', async ({
			page,
		}) => {
			// First collapse the side nav on desktop
			await page.setViewportSize(desktopViewport);
			await page.getByRole('button', { name: /Collapse sidebar/ }).click();
			const sideNav = page.getByRole('navigation', { name: /Side navigation/ });
			await expect(sideNav).toBeHidden();

			// Reduce viewport size to between 48rem and 64rem
			await page.setViewportSize(tabletViewport);
			// Side nav should be collapsed
			await expect(sideNav).toBeHidden();

			// Click the side nav toggle button to expand the side nav
			await page.getByRole('button', { name: /Expand sidebar/ }).click();

			// Side nav should be expanded
			await expect(sideNav).toBeVisible();

			// Side nav panel splitter should be visible
			const sideNavPanelSplitter = page.getByTestId('side-nav-slot-panel-splitter');
			await expect(sideNavPanelSplitter).toBeVisible();
		});
	});

	// When the screen size is between 48rem and 64rem:
	// - The side nav is NOT resizable
	// - The side nav uses the mobile visibility state
	// - The side nav cannot enter the flyout (peek) mode
	test.describe('when screen size is below 48rem', () => {
		test.beforeEach(async ({ page }) => {
			await visitResizableSlots(page);
			await page.setViewportSize(mobileViewport);
		});

		test('side nav panel splitter should be hidden [mobile=collapsed, desktop=expanded]', async ({
			page,
		}) => {
			// Side nav should be collapsed
			const sideNav = page.getByRole('navigation', { name: /Side navigation/ });
			await expect(sideNav).toBeHidden();

			// Side nav panel splitter should be hidden
			const sideNavPanelSplitter = page.getByTestId('side-nav-slot-panel-splitter');
			await expect(sideNavPanelSplitter).toBeHidden();
		});

		test('side nav panel splitter should be hidden [mobile=expanded, desktop=expanded]', async ({
			page,
		}) => {
			// Click the side nav toggle button to expand the side nav
			await page.getByRole('button', { name: /Expand sidebar/ }).click();

			// Side nav should be expanded
			const sideNav = page.getByRole('navigation', { name: /Side navigation/ });
			await expect(sideNav).toBeVisible();

			// Side nav panel splitter should be hidden
			const sideNavPanelSplitter = page.getByTestId('side-nav-slot-panel-splitter');
			await expect(sideNavPanelSplitter).toBeHidden();
		});
	});

	test.describe('tooltip', () => {
		// The tooltip is centred vertically around the cursor.
		const tooltipCursorOffset = 25;

		// These tests mean `platform-dst-top-layer-tooltip` and `platform-dst-top-layer` off. The clamp
		// rewrites the `transform` that the legacy tooltip's `Popper` sets. With
		// `platform-dst-top-layer` on, `Popper` uses the top-layer adapter, which sets no `transform`.
		test.describe('legacy tooltip', () => {
			// The legacy tooltip is never positioned closer than 8px to the top nav.
			const tooltipTopNavGap = 8;

			test.beforeEach(async ({ page }) => {
				await page.visitExample<typeof import('../../../examples/resizable-slots.tsx')>(
					'design-system',
					'navigation-system',
					'resizable-slots',
					{ featureFlag: 'platform-dst-top-layer=false,platform-dst-top-layer-tooltip=false' },
				);
			});

			test('should be clamped to below the top nav when hovering the top of the panel splitter', async ({
				page,
			}) => {
				const topNavBox = await page.getByRole('banner').boundingBox();
				invariant(topNavBox);

				await page.getByTestId('side-nav-slot-panel-splitter').hover({ position: { x: 0, y: 0 } });

				const tooltip = page.getByRole('tooltip');

				await tooltip.waitFor({ state: 'visible' });

				const boundingBox = await tooltip.boundingBox();
				invariant(boundingBox);

				expect(boundingBox.x).toBe(330); // Constant distance from resizer
				// Top-most allowed position -> 8px below top nav
				expect(boundingBox.y).toBe(topNavBox.y + topNavBox.height + tooltipTopNavGap);
			});

			test('should be positioned alongside cursor when hovering within main content area', async ({
				page,
			}) => {
				const panelSplitter = page.getByTestId('side-nav-slot-panel-splitter');
				const panelSplitterBox = await panelSplitter.boundingBox();
				invariant(panelSplitterBox);

				const cursorOffsetY = 400;
				await panelSplitter.hover({ position: { x: 0, y: cursorOffsetY } });

				const tooltip = page.getByRole('tooltip');

				await tooltip.waitFor({ state: 'visible' });

				const boundingBox = await tooltip.boundingBox();
				invariant(boundingBox);

				expect(boundingBox.x).toBe(330); // Constant distance from resizer
				// Centered around cursor Y, so top edge is slightly above the cursor position
				expect(boundingBox.y).toBe(panelSplitterBox.y + cursorOffsetY - tooltipCursorOffset);
			});
		});

		// The top-layer tooltip has no inline `transform`, so the clamp below the top nav in
		// `PanelSplitterTooltip` does nothing. This difference from the legacy tooltip is accepted.
		// See `top-layer/notes/decisions/panel-splitter-tooltip.md`.
		test.describe('top-layer tooltip', () => {
			// `role="tooltip"` is on the popover host. The visible tooltip is its child, and its
			// negative margin puts it 6px outside the host.
			const tooltipSurfaceSelector = '[role="presentation"]';

			test.beforeEach(async ({ page }) => {
				await page.visitExample<typeof import('../../../examples/resizable-slots.tsx')>(
					'design-system',
					'navigation-system',
					'resizable-slots',
					{ featureFlag: 'platform-dst-top-layer-tooltip' },
				);
			});

			test('should be positioned alongside cursor when hovering the top of the panel splitter', async ({
				page,
			}) => {
				const panelSplitter = page.getByTestId('side-nav-slot-panel-splitter');
				const panelSplitterBox = await panelSplitter.boundingBox();
				invariant(panelSplitterBox);

				await panelSplitter.hover({ position: { x: 0, y: 0 } });

				const tooltip = page.getByRole('tooltip').locator(tooltipSurfaceSelector);

				await tooltip.waitFor({ state: 'visible' });

				const boundingBox = await tooltip.boundingBox();
				invariant(boundingBox);

				expect(boundingBox.x).toBe(330); // Constant distance from resizer, as on legacy
				// Not clamped: the top edge is above the cursor position, over the top nav
				expect(boundingBox.y).toBe(panelSplitterBox.y - tooltipCursorOffset);
			});

			test('should be positioned alongside cursor when hovering within main content area', async ({
				page,
			}) => {
				const panelSplitter = page.getByTestId('side-nav-slot-panel-splitter');
				const panelSplitterBox = await panelSplitter.boundingBox();
				invariant(panelSplitterBox);

				const cursorOffsetY = 400;
				await panelSplitter.hover({ position: { x: 0, y: cursorOffsetY } });

				const tooltip = page.getByRole('tooltip').locator(tooltipSurfaceSelector);

				await tooltip.waitFor({ state: 'visible' });

				const boundingBox = await tooltip.boundingBox();
				invariant(boundingBox);

				expect(boundingBox.x).toBe(330); // Constant distance from resizer, as on legacy
				// Centered around cursor Y, so top edge is slightly above the cursor position
				expect(boundingBox.y).toBe(panelSplitterBox.y + cursorOffsetY - tooltipCursorOffset);
			});
		});
	});
});
