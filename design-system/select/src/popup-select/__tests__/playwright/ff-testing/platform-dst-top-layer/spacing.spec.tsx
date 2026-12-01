import { expect, test } from '@af/integration-testing';

const featureFlag = 'platform-dst-top-layer';

test.beforeEach(({ skipAxeCheck }) => {
	skipAxeCheck();
});

for (const [topLayerEnabled, options] of [
	[true, { featureFlag }],
	[false, {}],
] as Array<[boolean, Record<string, string>]>) {
	test.describe(`PopupSelect spacing (top layer: ${topLayerEnabled})`, () => {
		for (const [spacing, height] of [
			['default', 40],
			['compact', 32],
		] as const) {
			test(`the search control is ${height}px high with spacing "${spacing}"`, async ({ page }) => {
				await page.visitExample<
					typeof import('../../../../../../examples/101-testing-popup-select-compact.tsx')
				>('design-system', 'select', 'testing-popup-select-compact', options);

				await page.getByTestId(`trigger-${spacing}`).click();
				const control = page.getByTestId(`popup-select-${spacing}-select--control`);
				await expect(control).toBeVisible();
				const box = await control.boundingBox();
				expect(box?.height).toBe(height);
			});
		}
	});
}
