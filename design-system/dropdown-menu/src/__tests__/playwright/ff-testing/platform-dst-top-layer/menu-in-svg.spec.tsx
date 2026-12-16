import invariant from 'tiny-invariant';

import { expect, test } from '@af/integration-testing';

// The gap between a menu and its trigger is 8px. Allow for rounding.
const minGap = 6;
const maxGap = 10;
const maxEdgeDrift = 2;

/**
 * A menu with its trigger in an SVG `<foreignObject>`, as in the Jira space creation wizard. CSS
 * Anchor Positioning does not resolve such a trigger, so the menu opened in the corner of the
 * viewport. `@atlaskit/top-layer` covers the fix in full (`anchor-in-svg.spec.tsx`).
 */
[
	// The top layer anchors the menu to a hidden box beside the `<svg>` while the menu is open.
	{ name: 'top layer', featureFlag: 'platform-dst-top-layer', hiddenBoxCountWhenOpen: 1 },
	{ name: 'legacy', featureFlag: 'platform-dst-top-layer=false', hiddenBoxCountWhenOpen: 0 },
].forEach(({ name, featureFlag, hiddenBoxCountWhenOpen }) => {
	test(`DropdownMenu in an svg (${name}): the menu opens below its trigger`, async ({ page }) => {
		await page.visitExample<typeof import('../../../../../examples/vr-dropdown-in-svg.vr.ap.tsx')>(
			'design-system',
			'dropdown-menu',
			'vr-dropdown-in-svg',
			{ featureFlag },
		);
		const trigger = page.getByTestId('menu--trigger');
		const menu = page.getByTestId('menu--content');
		await expect(menu).toBeVisible();

		// Polled: the entry motion moves the menu for a moment after it shows.
		await expect(async () => {
			const triggerBox = await trigger.boundingBox();
			const menuBox = await menu.boundingBox();
			invariant(triggerBox, 'trigger bounding box should exist');
			invariant(menuBox, 'menu bounding box should exist');
			const gap = menuBox.y - (triggerBox.y + triggerBox.height);
			expect(gap).toBeGreaterThanOrEqual(minGap);
			expect(gap).toBeLessThanOrEqual(maxGap);
			expect(Math.abs(menuBox.x - triggerBox.x)).toBeLessThanOrEqual(maxEdgeDrift);
		}).toPass();

		const hiddenBox = page.locator('svg + div[aria-hidden="true"]');
		await expect(hiddenBox).toHaveCount(hiddenBoxCountWhenOpen);

		// A closed menu leaves nothing beside the `<svg>`.
		await page.keyboard.press('Escape');
		await expect(menu).toBeHidden();
		await expect(hiddenBox).toHaveCount(0);
	});
});
