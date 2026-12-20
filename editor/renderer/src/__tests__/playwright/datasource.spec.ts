import { skipAutoA11y } from '@atlassian/a11y-playwright-testing/skip-decorator';

import { adf, createDatasourceAdf } from './datasource.spec.ts-fixtures';
import { rendererTestCase as test, expect } from './not-libra';

test.use({ exampleName: 'testing' as keyof typeof import('../../../examples/99-testing.tsx') });
const DATASOURCE_TABLE_VIEW = '[data-testid=\"datasource-table-view\"]';

test.describe('datasource', () => {
	test.use({
		adf,
		rendererMountOptions: {
			withRendererActions: true,
		},
	});

	test(`Can see a rendered datasource table`, async ({ renderer }) => {
		// This test exposes one or more accessibility violations. Testing is currently skipped but violations need to
		// be fixed in a timely manner or result in escalation. Once all violations have been fixed, you can remove
		// the next line and associated import. For more information, see go/afm-a11y-tooling:playwright
		skipAutoA11y();
		await renderer.waitForRendererStable();
		const locator = renderer.page.locator(DATASOURCE_TABLE_VIEW);

		await expect(locator).toBeVisible();
	});

	test('should capture and report a11y violations', async ({ renderer }) => {
		// This test exposes one or more accessibility violations. Testing is currently skipped but violations need to
		// be fixed in a timely manner or result in escalation. Once all violations have been fixed, you can remove
		// the next line and associated import. For more information, see go/afm-a11y-tooling:playwright
		skipAutoA11y();
		await renderer.waitForRendererStable();
		const locator = renderer.page.locator(DATASOURCE_TABLE_VIEW);
		await expect(locator).toBeVisible();

		await expect(renderer.page).toBeAccessible({ violationCount: 1 });
	});
});

test.describe('datasource PDF export', () => {
	const printableWidth = 1000;
	const savedColumnWidth = 240;

	test.use({
		adf: createDatasourceAdf({ layout: 'full-width', columnWidth: savedColumnWidth }),
		platformFeatureFlags: { platform_lp_fit_datasource_pdf_columns: true },
		rendererMountOptions: { shouldControlDataExport: true },
		rendererProps: { appearance: 'full-width' },
		viewport: { width: printableWidth, height: 1000 },
	});

	test('shows the final saved column when all four columns fit on the printed page', async ({
		renderer,
	}) => {
		// The datasource accessibility test above covers the same table.
		skipAutoA11y();
		const { page } = renderer;
		await page.emulateMedia({ media: 'print' });
		await page.addStyleTag({ content: `#renderer-container { width: ${printableWidth}px; }` });
		await renderer.waitForRendererStable();

		const printableArea = page.locator('.ak-renderer-wrapper.is-full-width .ak-renderer-document');
		const card = printableArea.locator('[data-testid="renderer-datasource-table"]');
		const table = card.locator('table');
		const headers = table.locator('thead th');
		const lastHeader = headers.last();
		await expect(headers).toHaveCount(4);
		await expect(lastHeader).toContainText('Labels');
		await expect(lastHeader).toBeVisible();

		const [areaBounds, cardBounds, tableBounds, headerBounds] = await Promise.all(
			[printableArea, card, table, lastHeader].map((locator) =>
				locator.evaluate((element) => {
					const { width, right } = element.getBoundingClientRect();
					return { width, right };
				}),
			),
		);
		// @ts-expect-error - TS18048: noUncheckedIndexedAccess may make this indexed value undefined.
		expect(areaBounds.width).toBe(printableWidth);
		// The saved widths total 960px, so every column fits without shrinking.
		// @ts-expect-error - TS18048: noUncheckedIndexedAccess may make this indexed value undefined.
		expect(tableBounds.width).toBeGreaterThanOrEqual(4 * savedColumnWidth - 1);
		// @ts-expect-error - TS18048: noUncheckedIndexedAccess may make this indexed value undefined.
		expect(tableBounds.width).toBeLessThanOrEqual(areaBounds.width + 1);
		// @ts-expect-error - TS18048: noUncheckedIndexedAccess may make this indexed value undefined.
		expect(cardBounds.width).toBeLessThanOrEqual(areaBounds.width + 1);
		// @ts-expect-error - TS18048: noUncheckedIndexedAccess may make this indexed value undefined.
		expect(headerBounds.right).toBeLessThanOrEqual(
			// @ts-expect-error - TS18048: noUncheckedIndexedAccess may make this indexed value undefined.
			Math.min(cardBounds.right, areaBounds.right) + 1,
		);
	});
});
