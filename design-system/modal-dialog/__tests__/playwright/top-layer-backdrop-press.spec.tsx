import { expect, type Locator, type Page, test } from '@af/integration-testing';

/**
 * Presses beside the modal surface, on the top-layer path.
 *
 * A sizing container sits between the `<dialog>` and the surface. From `30rem` it can be wider than
 * the surface, so it has `pointer-events: none`: a press beside the surface goes to the `<dialog>`
 * and counts as a backdrop press. Below `30rem` the surface fills the viewport, so there is nothing
 * beside it to press and the container needs no `pointer-events: none`.
 */

type TVariant = 'body-scroll' | 'viewport-scroll';

const featureFlag = 'platform-dst-top-layer';
const variants: ReadonlyArray<TVariant> = ['body-scroll', 'viewport-scroll'];

async function openModal({ page, variant }: { page: Page; variant: TVariant }): Promise<void> {
	await page.visitExample<typeof import('../../examples/107-testing-focus-ring.tsx')>(
		'design-system',
		'modal-dialog',
		'testing-focus-ring',
		{ featureFlag },
	);
	await page.getByTestId(`${variant}-modal-trigger`).click();
	await expect(getModal({ page, variant })).toBeVisible();
	// The entry animation scales the surface. Wait for it, so the surface box is final.
	await getModal({ page, variant }).evaluate((element) =>
		Promise.all(element.getAnimations({ subtree: true }).map((animation) => animation.finished)),
	);
}

// The `<dialog>`.
function getModal({ page, variant }: { page: Page; variant: TVariant }): Locator {
	return page.getByTestId(`${variant}-modal`);
}

// The visual surface: the child of the sizing container inside the `<dialog>`.
function getSurface({ page, variant }: { page: Page; variant: TVariant }): Locator {
	return getModal({ page, variant }).locator(':scope > * > div').first();
}

async function getSurfaceBox({
	page,
	variant,
}: {
	page: Page;
	variant: TVariant;
}): Promise<{ x: number; y: number; width: number; height: number }> {
	const box = await getSurface({ page, variant }).boundingBox();
	if (!box) {
		throw new Error('The modal surface has no box');
	}
	return box;
}

test.describe('ModalDialog top layer: presses beside the surface', () => {
	test('viewport-scroll: from 30rem, the sizing container is wider than the surface', async ({
		page,
	}) => {
		const variant = 'viewport-scroll';
		await page.setViewportSize({ width: 1280, height: 800 });
		await openModal({ page, variant });

		// So a press beside the surface is on the sizing container. Only its `pointer-events: none`
		// lets that press reach the `<dialog>`.
		const box = await getSurfaceBox({ page, variant });
		const containerBox = await getSurface({ page, variant }).locator('xpath=..').boundingBox();
		expect(containerBox?.x).toBeLessThan(box.x - 20);
	});

	variants.forEach((variant) => {
		test(`${variant}: from 30rem, a press beside the surface closes the modal`, async ({
			page,
		}) => {
			await page.setViewportSize({ width: 1280, height: 800 });
			await openModal({ page, variant });

			const box = await getSurfaceBox({ page, variant });
			// There is room beside the surface.
			expect(box.x).toBeGreaterThan(40);

			await page.mouse.click(box.x - 20, box.y + box.height / 2);

			await expect(getModal({ page, variant })).toBeHidden();
		});

		test(`${variant}: from 30rem, a press on the surface keeps the modal open`, async ({
			page,
		}) => {
			await page.setViewportSize({ width: 1280, height: 800 });
			await openModal({ page, variant });

			const box = await getSurfaceBox({ page, variant });
			await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);

			await expect(getModal({ page, variant })).toBeVisible();
		});

		test(`${variant}: below 30rem, the surface fills the viewport, so there is nothing beside it to press`, async ({
			page,
		}) => {
			const viewport = { width: 400, height: 700 };
			await page.setViewportSize(viewport);
			await openModal({ page, variant });

			await expect
				.poll(async () => {
					const box = await getSurfaceBox({ page, variant });
					return {
						x: Math.round(box.x),
						y: Math.round(box.y),
						width: Math.round(box.width),
						height: Math.round(box.height),
					};
				})
				.toEqual({ x: 0, y: 0, width: viewport.width, height: viewport.height });

			// A press at each viewport corner lands on the surface, so the modal stays open.
			await page.mouse.click(2, 2);
			await page.mouse.click(viewport.width - 2, viewport.height - 2);

			await expect(getModal({ page, variant })).toBeVisible();
		});
	});
});
