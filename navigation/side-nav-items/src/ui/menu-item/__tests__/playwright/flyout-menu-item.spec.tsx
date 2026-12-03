import { expect, test } from '@af/integration-testing';

test.describe('flyout menu item', () => {
	test('popper should not repeatedly update', async ({ page }) => {
		await page.visitExample<
			typeof import('../../../../../examples/flyout-menu-item-async-content.vr.ap.tsx')
		>('navigation', 'side-nav-items', 'flyout-menu-item-async-content');

		const callCountRef = await page.evaluateHandle(() => {
			const callCountRef = { current: 0 };

			class ResizeObserverSpy extends ResizeObserver {
				constructor(callback: ResizeObserverCallback) {
					const spyCallback: ResizeObserverCallback = (...args) => {
						callCountRef.current += 1;
						callback(...args);
					};

					super(spyCallback);
				}
			}

			window.ResizeObserver = ResizeObserverSpy;

			return callCountRef;
		});

		async function getCallCount() {
			return callCountRef.evaluate((ref) => ref.current);
		}

		await page.getByRole('button', { name: 'Recent' }).hover();
		await page.getByRole('button', { name: 'Recent' }).click();
		await expect(page.getByRole('button', { name: 'Load items' })).toBeVisible();

		// Using clock API doesn't trigger the render loop, so using a small real wait instead
		// eslint-disable-next-line playwright/no-wait-for-timeout
		await page.waitForTimeout(200);
		// Sometimes there is a double render, but that's okay as long as there's no loop
		expect(await getCallCount()).toBeLessThanOrEqual(2);

		// Loading the items changes the size of the flyout menu item content, so the resize observer should be called again.
		await page.getByRole('button', { name: 'Load items' }).click();
		await expect(page.getByRole('button', { name: 'Load items' })).toBeHidden();

		// Using clock API doesn't trigger the render loop, so using a small real wait instead
		// eslint-disable-next-line playwright/no-wait-for-timeout
		await page.waitForTimeout(200);
		// Sometimes there is a double render, but that's okay as long as there's no loop
		expect(await getCallCount()).toBeLessThanOrEqual(4);
	});

	test('should open and close flyout content when trigger is clicked', async ({ page }) => {
		await page.visitExample<typeof import('../../../../../examples/menu-item-integration.tsx')>(
			'navigation',
			'side-nav-items',
			'menu-item-integration',
			{
				'react-18-mode': 'legacy',
			},
		);

		const flyoutMenuItemTrigger = page.getByRole('button', { name: /Recent/ });
		const flyoutMenuItemContent = page.getByRole('button', { name: /View all recent items/ });

		await expect(flyoutMenuItemContent).toBeHidden();

		await flyoutMenuItemTrigger.click();

		await expect(flyoutMenuItemContent).toBeVisible();

		await flyoutMenuItemTrigger.click();

		await expect(flyoutMenuItemContent).toBeHidden();
	});

	test('should open a nested popup that renders to parent beside its trigger', async ({ page }) => {
		await page.visitExample<typeof import('../../../../../examples/flyout-menu-item.vr.ap.tsx')>(
			'navigation',
			'side-nav-items',
			'flyout-menu-item',
		);

		await page.getByRole('button', { name: 'Flyout with nested popup' }).click();

		const flyout = page.getByRole('dialog').filter({ hasText: 'With a popup' });
		const nestedPopupTrigger = flyout.getByRole('button', { name: 'Add' });
		const nestedPopupItem = flyout.getByRole('button', { name: 'Menu button 1', exact: true });

		await expect(nestedPopupTrigger).toBeVisible();

		// The flyout's enter animation uses `transform`, which makes the flyout the containing block
		// for the nested popup while it runs. A nested popup opened during the animation is measured
		// against the flyout and is misplaced once the animation ends, so wait for it to finish.
		await page.evaluate(async () => {
			await Promise.all(
				document.getAnimations().map((animation) => animation.finished.catch(() => {})),
			);
		});

		await nestedPopupTrigger.click();
		await expect(nestedPopupItem).toBeVisible();

		// The nested popup uses `placement="right-start"`, so it opens to the right of its trigger
		await expect
			.poll(async () => {
				const triggerBox = (await nestedPopupTrigger.boundingBox())!;
				const itemBox = (await nestedPopupItem.boundingBox())!;

				return itemBox.x - (triggerBox.x + triggerBox.width);
			})
			.toBeGreaterThanOrEqual(0);

		// The nested popup extends past the flyout. A trial click fails if the flyout clips it.
		await nestedPopupItem.click({ trial: true });
	});
});
