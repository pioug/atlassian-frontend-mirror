import invariant from 'tiny-invariant';

import { expect, type Locator, type Page, test } from '@af/integration-testing';

// The gap between a menu and its trigger is 8px. Allow for rounding.
const minGap = 6;
const maxGap = 10;
const maxEdgeDrift = 2;

// The exit motion moves the menu by 4px. The corner of the viewport is hundreds of pixels away.
const maxExitDrift = 8;

// Keeps the closed menu on the screen for longer, so that a slow machine still sees its exit.
const slowExit = '[popover] { transition-duration: 1s !important; }';

type TPoint = { x: number; y: number };

type TMenu = { trigger: Locator; menu: Locator };

async function visit({ page, featureFlag }: { page: Page; featureFlag: string }): Promise<TMenu> {
	await page.visitExample<typeof import('../../../../../examples/vr-dropdown-in-svg.vr.ap.tsx')>(
		'design-system',
		'dropdown-menu',
		'vr-dropdown-in-svg',
		{ featureFlag },
	);
	return { trigger: page.getByTestId('menu--trigger'), menu: page.getByTestId('menu--content') };
}

// Polled: the entry motion moves the menu for a moment after it shows.
async function expectMenuBelowTrigger({ trigger, menu }: TMenu): Promise<void> {
	await expect(menu).toBeVisible();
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
}

/**
 * Starts a loop in the page that records where the menu is on each frame of its
 * exit: from its close in the browser until it is off the screen. The loop is
 * in the page so that it sees every frame.
 */
async function recordExit({ menu }: { menu: Locator }) {
	return menu.evaluateHandle((element) => {
		async function run(): Promise<TPoint[]> {
			const positions: TPoint[] = [];
			const popover = element.closest('[popover]');
			while (popover?.checkVisibility()) {
				if (!popover.matches(':popover-open')) {
					const rect = element.getBoundingClientRect();
					positions.push({ x: rect.x, y: rect.y });
				}
				await new Promise((resolve) => requestAnimationFrame(resolve));
			}
			return positions;
		}
		// In an object, so that Playwright does not wait for the loop here.
		return { positions: run() };
	});
}

/**
 * A menu with its trigger in an SVG `<foreignObject>`, as in the Jira space creation wizard. CSS
 * Anchor Positioning does not resolve such a trigger, so the menu opened in the corner of the
 * viewport. `@atlaskit/top-layer` covers the fix in full (`anchor-in-svg.spec.tsx`).
 */
[
	// The top layer anchors the menu to a hidden box beside the `<svg>` while the menu is on the screen.
	{ name: 'top layer', featureFlag: 'platform-dst-top-layer', hiddenBoxCountWhenOpen: 1 },
	{ name: 'legacy', featureFlag: 'platform-dst-top-layer=false', hiddenBoxCountWhenOpen: 0 },
].forEach(({ name, featureFlag, hiddenBoxCountWhenOpen }) => {
	test(`DropdownMenu in an svg (${name}): the menu opens below its trigger`, async ({ page }) => {
		const { trigger, menu } = await visit({ page, featureFlag });
		await expectMenuBelowTrigger({ trigger, menu });

		const hiddenBox = page.locator('svg + div[aria-hidden="true"]');
		await expect(hiddenBox).toHaveCount(hiddenBoxCountWhenOpen);

		// A closed menu leaves nothing beside the `<svg>`.
		await page.keyboard.press('Escape');
		await expect(menu).toBeHidden();
		await expect(hiddenBox).toHaveCount(0);
	});
});

test('DropdownMenu in an svg (top layer): the menu stays below its trigger while it closes', async ({
	page,
}) => {
	const { trigger, menu } = await visit({ page, featureFlag: 'platform-dst-top-layer' });
	await expectMenuBelowTrigger({ trigger, menu });
	const menuBox = await menu.boundingBox();
	invariant(menuBox, 'menu bounding box should exist');

	// A click away from the menu, as in the report.
	await page.addStyleTag({ content: slowExit });
	const exit = await recordExit({ menu });
	await page.mouse.click(2, 2);
	const positions = await exit.evaluate((recording) => recording.positions);

	// The exit was seen: the menu was on the screen after it closed.
	expect(positions.length).toBeGreaterThan(0);
	const exitDrift = Math.max(
		...positions.map(({ x, y }) => Math.max(Math.abs(x - menuBox.x), Math.abs(y - menuBox.y))),
	);
	expect(exitDrift).toBeLessThanOrEqual(maxExitDrift);
});
