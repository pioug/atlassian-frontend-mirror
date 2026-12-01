import { expect, type Locator, test } from '@af/integration-testing';

/**
 * Popper: FF-on anchor from `<Manager>` and `<Reference>`.
 *
 * `<Manager>` gives the adapter its anchor as a ref object, which
 * `useAnchoredPopover` reads in a layout effect. So a `<Popper>` that mounts in
 * the same commit as its `<Reference>` is anchored in that commit, like every
 * top-layer `Popover`. The `<Manager>` state has the same element one commit
 * later, and makes the popover follow a `<Reference>` that moves to another
 * element.
 */
const featureFlag = 'platform-dst-top-layer';

type TRect = { x: number; y: number; width: number; height: number };

async function readRect(locator: Locator): Promise<TRect> {
	return locator.evaluate((node) => {
		const rect = node.getBoundingClientRect();
		return { x: rect.left, y: rect.top, width: rect.width, height: rect.height };
	});
}

// `bottom-start`: the start edges line up, and the popper sits just below the anchor.
function isAttachedBelow({
	popper,
	anchor,
}: {
	popper: { x: number; y: number };
	anchor: { x: number; bottom: number };
}): boolean {
	const isAlignedToStart = Math.abs(popper.x - anchor.x) < 4;
	const isJustBelow = popper.y >= anchor.bottom - 1 && popper.y <= anchor.bottom + 16;
	return isAlignedToStart && isJustBelow;
}

test('a Popper that mounts with its Reference is anchored in that commit', async ({ page }) => {
	await page.visitExample<typeof import('../../../examples/15-flag-manager-anchor.tsx')>(
		'design-system',
		'popper',
		'flag-manager-anchor',
		{ featureFlag },
	);

	// The example measured the popper in a layout effect of the mount commit.
	const mountResult = page.getByTestId('mount-result');
	await expect(mountResult).toContainText('popper');
	const atMount = JSON.parse((await mountResult.textContent()) ?? '');

	expect(isAttachedBelow(atMount)).toBe(true);

	// The `<Manager>` state arrives one commit later, and the adapter anchors again
	// with a ref to the same element. The popper must still sit below A.
	const aRect = await readRect(page.getByTestId('anchor-a'));
	const popperRect = await readRect(page.getByTestId('popper'));
	expect(
		isAttachedBelow({
			popper: popperRect,
			anchor: { x: aRect.x, bottom: aRect.y + aRect.height },
		}),
	).toBe(true);
});

test('the popover follows a Reference that moves to another element', async ({ page }) => {
	await page.visitExample<typeof import('../../../examples/15-flag-manager-anchor.tsx')>(
		'design-system',
		'popper',
		'flag-manager-anchor',
		{ featureFlag },
	);

	const popper = page.getByTestId('popper');
	const anchorB = page.getByTestId('anchor-b');
	await expect(popper).toBeVisible();

	// Move the reference to B: the popover stays open the whole time.
	await page.getByTestId('reference-on-b').click();
	await expect(popper).toBeVisible();

	const bRect = await readRect(anchorB);

	await expect
		.poll(async () => {
			const next = await readRect(popper);
			return isAttachedBelow({
				popper: next,
				anchor: { x: bRect.x, bottom: bRect.y + bRect.height },
			});
		})
		.toBe(true);
});
