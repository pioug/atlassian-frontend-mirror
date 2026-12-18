/* eslint-disable @typescript-eslint/no-non-null-assertion */

import { VCObserver } from '../../src/vc/vc-observer';
import { expect, getClientCalculatedVCRevisions, test, viewports } from './fixtures';

test.describe('ReactUFO: fy25.02 - non visual style mutation', () => {
	for (const viewport of viewports) {
		test.describe(`when view port is ${viewport.width}x${viewport.height}`, () => {
			test.use({
				examplePage: 'non-visual-style-mutation',
				viewport,
			} satisfies {
				examplePage: 'non-visual-style-mutation';
				viewport: {
					width: number;
					height: number;
				};
				__exampleDependency?: typeof import('../../examples/11-non-visual-style-mutation.tsx');
			});

			test(`VC90 should match when the [content-div] is first visible`, async ({
				page,
				waitForReactUFOPayload,
				getSectionDOMAddedAt,
				getSectionVisibleAt,
			}) => {
				const mainDiv = page.locator('[data-testid="main"]');
				const contentDiv = page.locator('[data-testid="content-div"]');

				await expect(mainDiv).toBeVisible();
				await expect(contentDiv).toBeVisible();

				const mainDivAddedAt = await getSectionDOMAddedAt('main');
				const mainDivVisibleAt = await getSectionVisibleAt('main');

				const reactUFOPayload = await waitForReactUFOPayload();
				expect(reactUFOPayload).toBeDefined();

				const ufoRevisions = reactUFOPayload!.attributes.properties['ufo:vc:rev'];
				expect(ufoRevisions).toBeDefined();

				const fy25_02_rev = ufoRevisions?.find((r) => r.revision === 'fy25.02');
				expect(fy25_02_rev).toBeDefined();
				expect(fy25_02_rev!.clean).toEqual(true);

				// When raw data is included, vcDetails is deleted and carried by raw-handler.
				// eslint-disable-next-line playwright/no-conditional-in-test
				if (fy25_02_rev!.vcDetails) {
					for (const checkpoint of VCObserver.VCParts) {
						await test.step(`checking fy25_02_rev vc ${checkpoint} details`, () => {
							// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
							expect(fy25_02_rev!.vcDetails![checkpoint].t).toMatchTimestamp(mainDivAddedAt);
							// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
							expect(fy25_02_rev!.vcDetails![checkpoint].e).not.toContain(['div[testid=nvs-div]']);
						});
					}
				} else {
					const rawHandlerRev = ufoRevisions?.find((rev) => rev.revision === 'raw-handler');
					expect(rawHandlerRev).toBeTruthy();
					expect(rawHandlerRev!.rawData).toBeDefined();
					expect(rawHandlerRev!.rawData!.obs!.length).toBeGreaterThan(0);
					expect(rawHandlerRev!.rawData!.eid).toBeDefined();
				}

				const vc90Result = fy25_02_rev!['metric:vc90'];
				expect(vc90Result).toBeDefined();

				expect(vc90Result).toMatchTimestamp(mainDivAddedAt);

				// check future bigger revisions
				const applicableRevisions = getClientCalculatedVCRevisions(ufoRevisions);

				for (const rev of applicableRevisions) {
					const vc90Result = rev['metric:vc90'];
					const revisionName = rev['revision'];
					expect(vc90Result).toBeDefined();
					expect(rev!.clean).toEqual(true);

					await test.step(`checking revision ${revisionName}`, async () => {
						expect(vc90Result).toMatchTimestamp(mainDivVisibleAt);

						// When raw data is included, vcDetails is deleted
						// eslint-disable-next-line playwright/no-conditional-in-test
						if (rev!.vcDetails) {
							for (const checkpoint of VCObserver.VCParts) {
								await test.step(`checking revision ${revisionName} vc ${checkpoint} details`, () => {
									// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
									expect(rev!.vcDetails![checkpoint].t).toMatchTimestamp(mainDivVisibleAt);
									// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
									expect(rev!.vcDetails![checkpoint].e).not.toContain(['div[testid=nvs-div]']);
								});
							}
						}
					});
				}
			});

			test('should capture and report a11y violations', async ({ page }) => {
				const mainDiv = page.locator('[data-testid="main"]');
				await expect(mainDiv).toBeVisible();

				await expect(page).toBeAccessible();
			});
		});
	}
});
