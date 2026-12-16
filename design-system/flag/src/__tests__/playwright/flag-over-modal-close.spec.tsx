import { expect, type Page, test } from '@af/integration-testing';

import type { TFlagOverModalDriver } from '../../../examples/testing-flag-over-modal-close';

// The motion gates that are on in production. With them, `ExitingPersistence` keeps a dismissed
// flag mounted through the re-render that closes the modal.
const productionMotion = 'platform-dst-motion-uplift-labels,platform-dst-motion-uplift-input';
const topLayerOff = 'platform-dst-top-layer=false,platform-dst-top-layer-tooltip=false';

type TStep =
	| { type: 'open' }
	| { type: 'close' }
	| { type: 'show'; kind: { type: 'plain' } | { type: 'auto'; seconds: number } }
	| { type: 'show-and-close' }
	| { type: 'dismiss-click' }
	| { type: 'wait-for-dismiss' }
	| { type: 'wait'; ms: number };

type TFrame = { t: number; identities: number[]; painted: number[] };

type TRun = { frames: TFrame[]; closeAt: number };

const flagTestId = 'flag-success';
const settleMs = 800;

// Runs the steps in the page and records, in each frame, which flag elements paint.
function run({ page, steps }: { page: Page; steps: TStep[] }): Promise<TRun> {
	return page.evaluate(
		async ({ steps, flagTestId }) => {
			const driver = (window as unknown as { flagOverModalDriver: TFlagOverModalDriver })
				.flagOverModalDriver;
			const start = performance.now();
			const now = () => performance.now() - start;
			const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
			const frames: TFrame[] = [];
			const identities = new WeakMap<Element, number>();
			let nextIdentity = 1;
			let closeAt = 0;

			function isPainted(element: Element): boolean {
				const host = element.closest('[popover]');
				const dialog = element.closest('dialog');
				if (
					(host && !host.matches(':popover-open')) ||
					(dialog && !dialog.open) ||
					!element.checkVisibility({ visibilityProperty: true })
				) {
					return false;
				}
				let opacity = 1;
				for (let node: Element | null = element; node && node !== host; node = node.parentElement) {
					opacity *= Number(getComputedStyle(node).opacity);
				}
				return opacity > 0;
			}

			let isSampling = true;
			const sample = () => {
				const elements = Array.from(document.querySelectorAll(`[data-testid="${flagTestId}"]`));
				const ids = elements.map((element) => {
					const id = identities.get(element) ?? nextIdentity++;
					identities.set(element, id);
					return id;
				});
				frames.push({
					t: now(),
					identities: ids,
					// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
					painted: ids.filter((_, index) => isPainted(elements[index])),
				});
				if (isSampling) {
					requestAnimationFrame(sample);
				}
			};
			requestAnimationFrame(sample);

			for (const step of steps) {
				if (step.type === 'open') {
					driver.openModal();
				} else if (step.type === 'close') {
					closeAt = now();
					driver.closeModal();
				} else if (step.type === 'show') {
					driver.showFlag({ id: 'success', kind: step.kind });
				} else if (step.type === 'show-and-close') {
					closeAt = now();
					driver.showFlagAndCloseModal({ id: 'success', kind: { type: 'plain' } });
				} else if (step.type === 'dismiss-click') {
					document.querySelector<HTMLElement>(`[data-testid="${flagTestId}-dismiss"]`)?.click();
				} else if (step.type === 'wait-for-dismiss') {
					while (driver.getDismissedCount() === 0) {
						await wait(5);
					}
				} else {
					await wait(step.ms);
				}
			}
			await wait(1500);
			isSampling = false;
			return { frames, closeAt };
		},
		{ steps, flagTestId },
	);
}

// A flag element that was not in the document at the close paints after it.
function isNewFlagPaintedAfterClose({ frames, closeAt }: TRun): boolean {
	const before = new Set(
		frames.filter(({ t }) => t <= closeAt).flatMap(({ identities }) => identities),
	);
	return frames.some(({ t, painted }) => t > closeAt && painted.some((id) => !before.has(id)));
}

async function openPage({ page, featureFlag }: { page: Page; featureFlag: string }) {
	await page.visitExample<typeof import('../../../examples/testing-flag-over-modal-close')>(
		'design-system',
		'flag',
		'testing-flag-over-modal-close',
		{ featureFlag },
	);
	await page.waitForFunction(() => 'flagOverModalDriver' in window);
}

const variants = [
	{ name: 'top layer on', featureFlag: productionMotion },
	{ name: 'top layer off', featureFlag: `${topLayerOff},${productionMotion}` },
];

variants.forEach(({ name, featureFlag }) => {
	test.describe(`flag over a modal that closes (${name})`, () => {
		[0, 100].forEach((gapMs) => {
			test(`a dismissed flag does not show again when the modal closes ${gapMs}ms later`, async ({
				page,
			}) => {
				await openPage({ page, featureFlag });
				const result = await run({
					page,
					steps: [
						{ type: 'open' },
						{ type: 'wait', ms: settleMs },
						{ type: 'show', kind: { type: 'plain' } },
						{ type: 'wait', ms: settleMs },
						{ type: 'dismiss-click' },
						{ type: 'wait', ms: gapMs },
						{ type: 'close' },
					],
				});
				expect(isNewFlagPaintedAfterClose(result)).toBe(false);
				await expect(page.getByTestId(flagTestId)).toHaveCount(0);
			});
		});

		test('a shown flag is visible after the modal closes, and stays', async ({ page }) => {
			await openPage({ page, featureFlag });
			await run({
				page,
				steps: [
					{ type: 'open' },
					{ type: 'wait', ms: settleMs },
					{ type: 'show', kind: { type: 'plain' } },
					{ type: 'wait', ms: settleMs },
					{ type: 'close' },
				],
			});
			await expect(page.getByTestId('modal')).toBeHidden();
			await expect(page.getByTestId(flagTestId)).toBeVisible();
		});
	});
});

test.describe('flag over a modal that closes (top layer on)', () => {
	test('an auto dismissed flag does not show again when the modal closes 100ms later', async ({
		page,
	}) => {
		await openPage({ page, featureFlag: productionMotion });
		const result = await run({
			page,
			steps: [
				{ type: 'open' },
				{ type: 'wait', ms: settleMs },
				{ type: 'show', kind: { type: 'auto', seconds: 1 } },
				{ type: 'wait-for-dismiss' },
				{ type: 'wait', ms: 100 },
				{ type: 'close' },
			],
		});
		expect(isNewFlagPaintedAfterClose(result)).toBe(false);
		await expect(page.getByTestId(flagTestId)).toHaveCount(0);
	});

	test('a flag shown in the commit that closes the modal is visible, and stays', async ({
		page,
	}) => {
		await openPage({ page, featureFlag: productionMotion });
		await run({
			page,
			steps: [{ type: 'open' }, { type: 'wait', ms: settleMs }, { type: 'show-and-close' }],
		});
		await expect(page.getByTestId('modal')).toBeHidden();
		await expect(page.getByTestId(flagTestId)).toBeVisible();
	});
});
