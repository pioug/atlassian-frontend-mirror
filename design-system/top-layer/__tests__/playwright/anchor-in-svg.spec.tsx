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

type TPoint = { x: number; y: number };

// The hidden box is the next sibling of the outermost `<svg>` while the popover is on the screen.
const hiddenBox = 'svg + div[aria-hidden="true"]';

// The exit motion moves the popover by 4px. The corner of the viewport is hundreds of pixels away.
const MAX_EXIT_DRIFT = 8;

// Keeps the closed popover on the screen for longer, so that a slow machine still sees its exit.
const SLOW_EXIT = '[popover] { transition-duration: 1s !important; }';

async function visit({
	page,
	scenario,
	isFallbackForced = false,
	isAnimated = false,
}: {
	page: Page;
	scenario: TScenario;
	isFallbackForced?: boolean;
	isAnimated?: boolean;
}): Promise<TLayer> {
	await page.visitExample<typeof import('../../examples/185-testing-popover-anchor-in-svg.tsx')>(
		'design-system',
		'top-layer',
		'testing-popover-anchor-in-svg',
		{ scenario, forceFallback: isFallbackForced, animate: isAnimated },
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

/**
 * Starts a loop in the page that records where the popover is on each frame of
 * its exit: from its close in the browser until it is off the screen. The loop
 * is in the page so that it sees every frame.
 */
async function recordExit({ popover }: TLayer) {
	return popover.evaluateHandle((element) => {
		async function run(): Promise<TPoint[]> {
			const positions: TPoint[] = [];
			while (element.checkVisibility()) {
				if (!element.matches(':popover-open')) {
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
 * The most that the popover was away from `from` during its exit, in pixels.
 */
function getExitDrift({ positions, from }: { positions: TPoint[]; from: TPoint }): number {
	return Math.max(
		...positions.map(({ x, y }) => Math.max(Math.abs(x - from.x), Math.abs(y - from.y))),
	);
}

type TExitCase = {
	name: string;
	scenario: TScenario;
	getOffset: (layer: TLayer) => Promise<number>;
	close: (args: { page: Page; layer: TLayer }) => Promise<void>;
};

// `isOpen` changes, and the popover closes after it. A dispatched click is not
// a press, so it is no light dismiss.
function closeByIsOpen({ layer }: { layer: TLayer }): Promise<void> {
	return layer.trigger.dispatchEvent('click');
}

const exitCases: TExitCase[] = [
	{
		// The browser closes the popover, and `isOpen` follows.
		name: 'an Escape press',
		scenario: 'foreign-object',
		getOffset: getOffsetFromBelow,
		close: ({ page }) => page.keyboard.press('Escape'),
	},
	{
		name: 'a change of isOpen',
		scenario: 'foreign-object',
		getOffset: getOffsetFromBelow,
		close: closeByIsOpen,
	},
	{
		// The reported case: the `<svg>` of the Jira space creation wizard is in a drawer.
		name: 'a change of isOpen, in a modal dialog',
		scenario: 'dialog',
		getOffset: getOffsetFromBelow,
		close: closeByIsOpen,
	},
	{
		name: 'a change of isOpen, flipped above its trigger',
		scenario: 'bottom',
		getOffset: getOffsetFromAbove,
		close: closeByIsOpen,
	},
];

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

	test('the hidden box is in the document only while the popover is on the screen', async ({
		page,
	}) => {
		const layer = await visit({ page, scenario: 'foreign-object' });
		await expect(page.locator(hiddenBox)).toHaveCount(0);

		await open(layer);
		await expect(page.locator(hiddenBox)).toHaveCount(1);

		await page.keyboard.press('Escape');
		await expect(layer.popover).toBeHidden();
		await expect(page.locator(hiddenBox)).toHaveCount(0);
	});

	exitCases.forEach(({ name, scenario, getOffset, close }) => {
		test(`an animated popover stays on its trigger while it closes (${name})`, async ({
			page,
			browserName,
		}) => {
			test.fixme(
				browserName === 'firefox' || browserName === 'webkit',
				'Firefox and WebKit do not support allow-discrete for display, so exit animations do not run',
			);

			const layer = await visit({ page, scenario, isAnimated: true });
			await open(layer);
			await expect.poll(() => getOffset(layer)).toBeLessThanOrEqual(TOLERANCE);
			const { popoverBox } = await getBoxes(layer);

			await page.addStyleTag({ content: SLOW_EXIT });
			const exit = await recordExit(layer);
			await close({ page, layer });
			const positions = await exit.evaluate((recording) => recording.positions);

			// The exit was seen: the popover was on the screen after it closed.
			expect(positions.length).toBeGreaterThan(0);
			expect(getExitDrift({ positions, from: popoverBox })).toBeLessThanOrEqual(MAX_EXIT_DRIFT);
			await expect(page.locator(hiddenBox)).toHaveCount(0);
		});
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
