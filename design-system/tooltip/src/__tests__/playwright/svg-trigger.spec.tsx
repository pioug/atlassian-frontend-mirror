import invariant from 'tiny-invariant';

import { expect, type Locator, type Page, test } from '@af/integration-testing';

// The offset is 8px. Allow for rounding and the 1px virtual element of the legacy mouse path.
const minGap = 4;
const maxGap = 14;
const maxCentreDrift = 2;

const paths = [
	{ name: 'top layer', featureFlag: 'platform-dst-top-layer,platform-dst-top-layer-tooltip' },
	{
		name: 'legacy',
		featureFlag: 'platform-dst-top-layer=false,platform-dst-top-layer-tooltip=false',
	},
];

type TBox = { x: number; y: number; width: number; height: number };

async function getBox({ locator }: { locator: Locator }): Promise<TBox> {
	const box = await locator.boundingBox();
	invariant(box !== null);
	return box;
}

// `toPass()`: the entry motion moves the tooltip for a moment after it shows.
async function expectPlaced({
	tooltip,
	getGap,
	centreX,
}: {
	tooltip: Locator;
	getGap: (tooltipBox: TBox) => number;
	centreX: number;
}) {
	await expect(tooltip).toBeVisible();
	await expect(async () => {
		const tooltipBox = await getBox({ locator: tooltip });
		expect(getGap(tooltipBox)).toBeGreaterThanOrEqual(minGap);
		expect(getGap(tooltipBox)).toBeLessThanOrEqual(maxGap);
		expect(Math.abs(tooltipBox.x + tooltipBox.width / 2 - centreX)).toBeLessThanOrEqual(
			maxCentreDrift,
		);
	}).toPass({ timeout: 5000 });
}

async function expectAboveMark({ mark, tooltip }: { mark: Locator; tooltip: Locator }) {
	const markBox = await getBox({ locator: mark });
	await expectPlaced({
		tooltip,
		getGap: (tooltipBox) => markBox.y - (tooltipBox.y + tooltipBox.height),
		centreX: markBox.x + markBox.width / 2,
	});
}

async function expectBelowMark({ mark, tooltip }: { mark: Locator; tooltip: Locator }) {
	const markBox = await getBox({ locator: mark });
	await expectPlaced({
		tooltip,
		getGap: (tooltipBox) => tooltipBox.y - (markBox.y + markBox.height),
		centreX: markBox.x + markBox.width / 2,
	});
}

// The exit motion moves the tooltip by 4px at most. The corner of the viewport is far away.
const maxExitDrift = 8;

// Keeps the closed tooltip on the screen for longer, so that a slow machine still sees its exit.
const slowExit = '[popover] { transition-duration: 1s !important; }';

type TPoint = { x: number; y: number };

/**
 * Starts a loop in the page that records where the tooltip is on each frame of
 * its exit: from its close in the browser until it is off the screen. The loop
 * is in the page so that it sees every frame.
 */
async function recordExit({ tooltip }: { tooltip: Locator }) {
	return tooltip.evaluateHandle((element) => {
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

// Tab in from the control just before, so the mark matches `:focus-visible`.
async function tabTo({ page, from, to }: { page: Page; from: Locator; to: Locator }) {
	await from.focus();
	await page.keyboard.press('Tab');
	await expect(to).toBeFocused();
}

paths.forEach(({ name, featureFlag }) => {
	test.describe(`Tooltip on an SVG trigger (${name})`, () => {
		test.beforeEach(async ({ page }) => {
			await page.visitExample<typeof import('../../../examples/testing-svg-trigger.tsx')>(
				'design-system',
				'tooltip',
				'testing-svg-trigger',
				{ featureFlag },
			);
		});

		test('position="top": hover shows the tooltip above the mark', async ({ page }) => {
			const mark = page.getByTestId('mark-top');
			const tooltip = page.getByTestId('svg-top');
			await mark.hover();
			await expect(tooltip).toHaveText('Top tooltip');
			await expectAboveMark({ mark, tooltip });
		});

		test('position="top": keyboard focus shows the tooltip above the mark', async ({ page }) => {
			const mark = page.getByTestId('mark-top');
			const tooltip = page.getByTestId('svg-top');
			await tabTo({ page, from: page.getByTestId('before-marks'), to: mark });
			await expect(tooltip).toHaveText('Top tooltip');
			await expectAboveMark({ mark, tooltip });
		});

		test('position="mouse": hover shows the tooltip below the cursor', async ({ page }) => {
			const markBox = await getBox({ locator: page.getByTestId('mark-mouse') });
			const cursor = { x: markBox.x + 4, y: markBox.y + markBox.height / 2 };
			const tooltip = page.getByTestId('svg-mouse');
			await page.mouse.move(cursor.x, cursor.y);
			await expect(tooltip).toHaveText('Mouse tooltip');
			await expectPlaced({
				tooltip,
				getGap: (tooltipBox) => tooltipBox.y - cursor.y,
				centreX: cursor.x,
			});
		});

		test('position="mouse": keyboard focus shows the tooltip below the mark', async ({ page }) => {
			const mark = page.getByTestId('mark-mouse');
			const tooltip = page.getByTestId('svg-mouse');
			await tabTo({ page, from: page.getByTestId('mark-top'), to: mark });
			await expect(tooltip).toHaveText('Mouse tooltip');
			await expectBelowMark({ mark, tooltip });
		});

		test('position="top" at the viewport top: the tooltip flips below the mark, clear of it', async ({
			page,
		}) => {
			const mark = page.getByTestId('mark-edge');
			const tooltip = page.getByTestId('svg-edge');
			await mark.hover();
			await expect(tooltip).toHaveText('Edge tooltip');
			await expectBelowMark({ mark, tooltip });
		});

		test('an HTML trigger in a foreignObject: hover shows the tooltip below the trigger', async ({
			page,
		}) => {
			const trigger = page.getByTestId('trigger-foreign');
			const tooltip = page.getByTestId('svg-foreign');
			await trigger.hover();
			await expect(tooltip).toHaveText('Foreign object tooltip');
			await expectBelowMark({ mark: trigger, tooltip });
		});

		test('tag="svg" in a <g>: hover shows the tooltip below the mark', async ({ page }) => {
			const mark = page.getByTestId('mark-nested');
			const tooltip = page.getByTestId('svg-nested');
			await mark.hover();
			await expect(tooltip).toHaveText('Nested svg tooltip');
			await expectBelowMark({ mark, tooltip });
		});
	});
});

test('Tooltip on an SVG trigger (top layer): the tooltip stays above the mark while it hides', async ({
	page,
}) => {
	await page.visitExample<typeof import('../../../examples/testing-svg-trigger.tsx')>(
		'design-system',
		'tooltip',
		'testing-svg-trigger',
		{ featureFlag: 'platform-dst-top-layer,platform-dst-top-layer-tooltip' },
	);
	const mark = page.getByTestId('mark-top');
	const tooltip = page.getByTestId('svg-top');
	await mark.hover();
	await expect(tooltip).toHaveText('Top tooltip');
	await expectAboveMark({ mark, tooltip });
	const tooltipBox = await getBox({ locator: tooltip });

	// The pointer leaves the mark, to a point with no other mark under it.
	await page.addStyleTag({ content: slowExit });
	const exit = await recordExit({ tooltip });
	await page.mouse.move(2, 60);
	const positions = await exit.evaluate((recording) => recording.positions);

	// The exit was seen: the tooltip was on the screen after it closed.
	expect(positions.length).toBeGreaterThan(0);
	const exitDrift = Math.max(
		...positions.map(({ x, y }) =>
			Math.max(Math.abs(x - tooltipBox.x), Math.abs(y - tooltipBox.y)),
		),
	);
	expect(exitDrift).toBeLessThanOrEqual(maxExitDrift);
});
