/* eslint-disable @typescript-eslint/no-non-null-assertion */

import { expect, test, viewports } from './fixtures';

test.describe('TTVC: basic page (3 congruent sections)', () => {
	const requiredFeatureFlags: string[] = [];
	const featureFlagsCombos = [[...requiredFeatureFlags]];
	for (const featureFlags of featureFlagsCombos) {
		test.describe(`with feature flags ${featureFlags.join(', ')}`, () => {
			test.use({
				featureFlags,
			});

			test.beforeEach(async ({ page }) => {
				await page.visitExample<typeof import('../../examples/02-basic-three-sections.tsx')>(
					'react-ufo',
					'atlaskit',
					'basic-three-sections',
				);
			});

			for (const viewport of viewports) {
				test.describe(`when view port is ${viewport.width}x${viewport.height}`, () => {
					test.use({
						viewport,
					});

					test('section three should exist inside the ufo:vc:rev', async ({
						page,
						waitForReactUFOPayload,
						getSectionDOMAddedAt,
					}) => {
						const mainDiv = page.locator('[data-testid="main"]');
						const sections = page.locator('[data-testid="main"] > div');

						await expect(mainDiv).toBeVisible();
						await expect(sections.nth(2)).toBeVisible();

						const sectionThreeVisibleAt = await getSectionDOMAddedAt('sectionThree');
						expect(sectionThreeVisibleAt).toBeDefined();

						const reactUFOPayload = await waitForReactUFOPayload();
						expect(reactUFOPayload).toBeDefined();

						const ufoVCRev = reactUFOPayload!.attributes.properties['ufo:vc:rev'];
						const ttvcV2Revision = ufoVCRev?.find(({ revision }) => revision === 'fy25.02');

						expect(ttvcV2Revision).toBeTruthy();
						// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
						expect(ttvcV2Revision!.vcDetails?.['90'].e).toContainEqual('div[testid=sectionThree]');
						// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
						expect(ttvcV2Revision!.vcDetails?.['90'].t).toMatchTimestamp(sectionThreeVisibleAt);
					});

					test('VC90 should matches when the section three was visible', async ({
						page,
						waitForReactUFOPayload,
						getSectionDOMAddedAt,
					}) => {
						const mainDiv = page.locator('[data-testid="main"]');
						const sections = page.locator('[data-testid="main"] > div');

						await expect(mainDiv).toBeVisible();
						await expect(sections.nth(2)).toBeVisible();

						const sectionThreeVisibleAt = await getSectionDOMAddedAt('sectionThree');
						expect(sectionThreeVisibleAt).toBeDefined();
						const reactUFOPayload = await waitForReactUFOPayload();
						expect(reactUFOPayload).toBeDefined();

						const ufoVCRev = reactUFOPayload!.attributes.properties['ufo:vc:rev'];
						const ttvcV2Revision = ufoVCRev?.find(({ revision }) => revision === 'fy25.02');

						expect(ttvcV2Revision).toBeTruthy();
						const vc90Result = ttvcV2Revision!['metric:vc90'];
						expect(vc90Result).toBeDefined();
						expect(vc90Result).toMatchTimestamp(sectionThreeVisibleAt);
					});

					test('should capture and report a11y violations', async ({ page }) => {
						const mainDiv = page.locator('[data-testid="main"]');
						await expect(mainDiv).toBeVisible();

						await expect(page).toBeAccessible();
					});
				});
			}
		});
	}
});
