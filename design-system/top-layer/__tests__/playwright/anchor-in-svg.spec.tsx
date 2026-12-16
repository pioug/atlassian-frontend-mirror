/* eslint-disable testing-library/prefer-screen-queries */

import invariant from 'tiny-invariant';

import { expect, type Locator, type Page, test } from '@af/integration-testing';

import { DEFAULT_GAP, TOLERANCE } from './anchored-popover-geometry';

/**
 * An anchor inside an `<svg>` is not a CSS anchor, so `useAnchoredPopover`
 * anchors the popover to a hidden box over it. Without that box the popover
 * sits in the corner of the viewport. See `notes/decisions/anchor-inside-svg.md`.
 *
 * Per `notes/rules/testing.md`, position is asserted as observable geometry.
 *
 * An `<svg>` in a scaled ancestor is covered by VR only (`popover-anchor-in-svg.vr.tsx`):
 * Firefox does not follow a transform on an ancestor of any anchor.
 */

type TScenario =
	| 'foreign-object'
	| 'bottom'
	| 'dialog'
	| 'shape'
	| 'scroller'
	| 'absolute-svg'
	| 'fixed-svg'
	| 'nested-svg';

type TLayer = { trigger: Locator; popover: Locator };

// The hidden box is the next sibling of the outermost `<svg>` while the popover is open.
const hiddenBox = 'svg + div[aria-hidden="true"]';

async function visit({
	page,
	scenario,
	isFallbackForced = false,
}: {
	page: Page;
	scenario: TScenario;
	isFallbackForced?: boolean;
}): Promise<TLayer> {
	await page.visitExample<typeof import('../../examples/185-testing-popover-anchor-in-svg.tsx')>(
		'design-system',
		'top-layer',
		'testing-popover-anchor-in-svg',
		{ scenario, forceFallback: isFallbackForced },
	);
	return {
		trigger: page.getByTestId('popover-trigger'),
		popover: page.getByRole('dialog', { name: 'Popover anchored in an svg' }),
	};
}

async function getBoxes({ trigger, popover }: TLayer) {
	const triggerBox = await trigger.boundingBox();
	const popoverBox = await popover.boundingBox();
	invariant(triggerBox, 'trigger bounding box should exist');
	invariant(popoverBox, 'popover bounding box should exist');
	return { triggerBox, popoverBox };
}

/**
 * How far the popover is from "below its trigger, from the trigger's start
 * edge", in pixels.
 */
async function getOffsetFromBelow({ trigger, popover }: TLayer): Promise<number> {
	const { triggerBox, popoverBox } = await getBoxes({ trigger, popover });
	return Math.max(
		Math.abs(popoverBox.x - triggerBox.x),
		Math.abs(popoverBox.y - (triggerBox.y + triggerBox.height + DEFAULT_GAP)),
	);
}

/**
 * The same for "above its trigger", which is where a popover goes when it flips.
 */
async function getOffsetFromAbove({ trigger, popover }: TLayer): Promise<number> {
	const { triggerBox, popoverBox } = await getBoxes({ trigger, popover });
	return Math.max(
		Math.abs(popoverBox.x - triggerBox.x),
		Math.abs(popoverBox.y + popoverBox.height + DEFAULT_GAP - triggerBox.y),
	);
}

async function open({ trigger, popover }: TLayer): Promise<void> {
	await trigger.click();
	await expect(popover).toBeVisible();
}

// The geometry is polled throughout: the popover can be placed a frame after it shows.

test.describe('Anchor inside an svg', () => {
	test('a trigger in a foreignObject: the popover opens below it and follows a scroll', async ({
		page,
	}) => {
		const layer = await visit({ page, scenario: 'foreign-object' });
		await open(layer);
		await expect.poll(() => getOffsetFromBelow(layer)).toBeLessThanOrEqual(TOLERANCE);

		await page.evaluate(() => window.scrollTo(0, 40));
		expect(await page.evaluate(() => window.scrollY)).toBe(40);
		await expect.poll(() => getOffsetFromBelow(layer)).toBeLessThanOrEqual(TOLERANCE);
	});

	test('the hidden box is in the document only while the popover is open', async ({ page }) => {
		const layer = await visit({ page, scenario: 'foreign-object' });
		await expect(page.locator(hiddenBox)).toHaveCount(0);

		await open(layer);
		await expect(page.locator(hiddenBox)).toHaveCount(1);

		await page.keyboard.press('Escape');
		await expect(layer.popover).toBeHidden();
		await expect(page.locator(hiddenBox)).toHaveCount(0);
	});

	test('a trigger in a foreignObject: the popover is right again after a close and a scroll', async ({
		page,
	}) => {
		const layer = await visit({ page, scenario: 'foreign-object' });
		await open(layer);
		await expect.poll(() => getOffsetFromBelow(layer)).toBeLessThanOrEqual(TOLERANCE);

		await page.keyboard.press('Escape');
		await expect(layer.popover).toBeHidden();
		await page.evaluate(() => window.scrollTo(0, 90));
		expect(await page.evaluate(() => window.scrollY)).toBe(90);

		await open(layer);
		await expect.poll(() => getOffsetFromBelow(layer)).toBeLessThanOrEqual(TOLERANCE);
	});

	test('a trigger that moves inside the svg while the popover is closed: the next open finds it', async ({
		page,
	}) => {
		const layer = await visit({ page, scenario: 'foreign-object' });
		await open(layer);
		await expect.poll(() => getOffsetFromBelow(layer)).toBeLessThanOrEqual(TOLERANCE);
		await page.keyboard.press('Escape');
		await expect(layer.popover).toBeHidden();

		const before = await layer.trigger.boundingBox();
		await page.getByTestId('move-trigger').click();
		const after = await layer.trigger.boundingBox();
		invariant(before && after, 'trigger bounding box should exist');
		expect(after.x).toBeGreaterThan(before.x);

		await open(layer);
		await expect.poll(() => getOffsetFromBelow(layer)).toBeLessThanOrEqual(TOLERANCE);
	});

	test('a trigger at the bottom of the viewport: the popover flips above it', async ({ page }) => {
		const layer = await visit({ page, scenario: 'bottom' });
		await open(layer);
		await expect.poll(() => getOffsetFromAbove(layer)).toBeLessThanOrEqual(TOLERANCE);
	});

	test('a trigger in an svg in a modal dialog: the popover opens below it', async ({ page }) => {
		const layer = await visit({ page, scenario: 'dialog' });
		await open(layer);
		await expect.poll(() => getOffsetFromBelow(layer)).toBeLessThanOrEqual(TOLERANCE);
	});

	test('an SVG shape as the trigger: the popover opens below it', async ({ page }) => {
		const layer = await visit({ page, scenario: 'shape' });
		await open(layer);
		await expect.poll(() => getOffsetFromBelow(layer)).toBeLessThanOrEqual(TOLERANCE);
	});

	test('an svg in a scroll container: the popover follows a scroll of the container', async ({
		page,
	}) => {
		const layer = await visit({ page, scenario: 'scroller' });
		const scroller = page.getByTestId('scroller');
		await scroller.evaluate((element) => element.scrollTo(0, 60));
		expect(await scroller.evaluate((element) => element.scrollTop)).toBe(60);

		await open(layer);
		await expect.poll(() => getOffsetFromBelow(layer)).toBeLessThanOrEqual(TOLERANCE);

		await scroller.evaluate((element) => element.scrollTo(0, 100));
		expect(await scroller.evaluate((element) => element.scrollTop)).toBe(100);
		await expect.poll(() => getOffsetFromBelow(layer)).toBeLessThanOrEqual(TOLERANCE);
	});

	test('an absolutely positioned svg: the popover opens below its trigger', async ({ page }) => {
		const layer = await visit({ page, scenario: 'absolute-svg' });
		await open(layer);
		await expect.poll(() => getOffsetFromBelow(layer)).toBeLessThanOrEqual(TOLERANCE);
	});

	test('a fixed svg in a scrolled page: the popover opens below its trigger and stays there', async ({
		page,
	}) => {
		const layer = await visit({ page, scenario: 'fixed-svg' });
		// The page cannot scroll before the example has rendered.
		await expect(layer.trigger).toBeVisible();
		await page.evaluate(() => window.scrollTo(0, 60));
		expect(await page.evaluate(() => window.scrollY)).toBe(60);

		await open(layer);
		await expect.poll(() => getOffsetFromBelow(layer)).toBeLessThanOrEqual(TOLERANCE);

		await page.evaluate(() => window.scrollTo(0, 120));
		expect(await page.evaluate(() => window.scrollY)).toBe(120);
		await expect.poll(() => getOffsetFromBelow(layer)).toBeLessThanOrEqual(TOLERANCE);
	});

	test('an svg nested in an svg: the popover opens below its trigger', async ({ page }) => {
		const layer = await visit({ page, scenario: 'nested-svg' });
		await open(layer);
		await expect.poll(() => getOffsetFromBelow(layer)).toBeLessThanOrEqual(TOLERANCE);
		await expect(page.locator(hiddenBox)).toHaveCount(1);
	});

	test('the JavaScript fallback: the popover opens below a trigger in a foreignObject', async ({
		page,
	}) => {
		const layer = await visit({ page, scenario: 'foreign-object', isFallbackForced: true });
		await open(layer);
		await expect.poll(() => getOffsetFromBelow(layer)).toBeLessThanOrEqual(TOLERANCE);
		await expect(page.locator(hiddenBox)).toHaveCount(0);
	});

	test('the JavaScript fallback: the popover opens below an SVG shape', async ({ page }) => {
		const layer = await visit({ page, scenario: 'shape', isFallbackForced: true });
		await open(layer);
		await expect.poll(() => getOffsetFromBelow(layer)).toBeLessThanOrEqual(TOLERANCE);
	});
});
