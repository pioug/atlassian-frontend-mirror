import { expect, test } from '@af/integration-testing';

for (const coordinated of [false, true]) {
	for (const direction of ['ltr', 'rtl']) {
		test(`CSS owns the panel layout snap with chat layout ${coordinated} in ${direction}`, async ({
			page,
			browserName,
		}) => {
			// Firefox opens and closes the panels without motion, so it only checks where things settle.
			const hasMotion = browserName !== 'firefox';
			await page.setViewportSize({ width: 1600, height: 900 });
			await page.emulateMedia({ reducedMotion: 'no-preference' });
			await page.visitExample<typeof import('../../../examples/page-layout-caller-owned-panel')>(
				'design-system',
				'navigation-system',
				'page-layout-caller-owned-panel',
				{
					featureFlag: [
						'platform-dst-motion-uplift-panel',
						...(coordinated ? ['platform-dst-chat-panel-layout'] : []),
					].join(','),
				},
			);
			await page.evaluate((dir) => document.documentElement.setAttribute('dir', dir), direction);
			const layout = page.getByTestId('caller-layout');
			const panel = page.getByRole('region', { name: 'Preview', exact: true });
			await page.getByRole('button', { name: 'Close preview', exact: true }).click();
			await expect(panel).toHaveCount(0);
			await page.addStyleTag({
				content: '[data-testid="caller-layout"] { animation-play-state: paused; }',
			});
			const mainWidth = () =>
				layout.evaluate((el) => el.firstElementChild!.getBoundingClientRect().width);
			const closedWidth = await mainWidth();
			// eslint-disable-next-line playwright/no-conditional-in-test -- Firefox has no panel motion to sample; it checks where things settle.
			if (!hasMotion) {
				// There is no entrance, so the panel takes its track at once.
				await page.getByRole('button', { name: 'Open preview', exact: true }).click();
				await expect(panel).toHaveCSS('grid-area', 'panel');
				expect(await layout.evaluate((el) => el.getAnimations().length)).toBe(0);
				await expect.poll(mainWidth).toBe(closedWidth - 400);
				await page.getByRole('button', { name: 'Close preview', exact: true }).click();
				await expect(panel).toHaveCount(0);
				await expect.poll(mainWidth).toBe(closedWidth);
				return;
			}
			await page.getByRole('button', { name: 'Open preview', exact: true }).click();
			await expect.poll(() => layout.evaluate((el) => el.getAnimations().length)).toBe(1);
			await expect(layout).toHaveCSS('animation-duration', '0.06s');
			const seek = (time: number) =>
				layout.evaluate(async (el, currentTime) => {
					const animation = el.getAnimations()[0];
					// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
					await animation.ready;
					// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
					animation.currentTime = currentTime;
				}, time);
			await seek(59);
			await expect(panel).toHaveCSS('grid-area', 'main');
			expect(await mainWidth()).toBe(closedWidth);
			// Seek just beyond the endpoint to avoid fractional timeline rounding.
			await seek(61);
			await expect(panel).toHaveCSS('grid-area', 'panel');
			expect(await mainWidth()).toBe(closedWidth - 400);

			// A fresh opening can be cancelled before its CSS snap.
			await page.getByRole('button', { name: 'Close preview', exact: true }).click();
			await expect(panel).toHaveCount(0);
			await page.getByRole('button', { name: 'Open preview', exact: true }).click();
			await expect.poll(() => layout.evaluate((el) => el.getAnimations().length)).toBe(1);
			await seek(30);
			await page.getByRole('button', { name: 'Close preview', exact: true }).click();
			await expect.poll(() => layout.evaluate((el) => el.getAnimations().length)).toBe(0);
			expect(await mainWidth()).toBe(closedWidth);
			await page.getByRole('button', { name: 'Open preview', exact: true }).click();
			await expect.poll(() => layout.evaluate((el) => el.getAnimations().length)).toBe(1);
			await seek(59);
			expect(await mainWidth()).toBe(closedWidth);
			// Seek just beyond the endpoint to avoid fractional timeline rounding.
			await seek(61);
			expect(await mainWidth()).toBe(closedWidth - 400);
		});
	}
}

for (const mode of ['gate off', 'reduced motion']) {
	test(`panel layout snaps immediately with ${mode}`, async ({ page }) => {
		await page.setViewportSize({ width: 1600, height: 900 });
		await page.emulateMedia({
			reducedMotion: mode === 'reduced motion' ? 'reduce' : 'no-preference',
		});
		await page.visitExample<typeof import('../../../examples/page-layout-caller-owned-panel')>(
			'design-system',
			'navigation-system',
			'page-layout-caller-owned-panel',
			mode === 'gate off' ? undefined : { featureFlag: 'platform-dst-motion-uplift-panel' },
		);
		await page.getByRole('button', { name: 'Close preview', exact: true }).click();
		await page.getByRole('button', { name: 'Open preview', exact: true }).click();
		const layout = page.getByTestId('caller-layout');
		expect(await layout.evaluate((el) => el.getAnimations().length)).toBe(0);
		await expect(page.getByRole('region', { name: 'Preview', exact: true })).toHaveCSS(
			'grid-area',
			'panel',
		);
	});
}

test('the opening content token owns its delay and easing and outlasts the surface slide', async ({
	page,
	browserName,
}) => {
	// Firefox opens and closes the panels without motion, so it only checks where things settle.
	const hasMotion = browserName !== 'firefox';
	await page.setViewportSize({ width: 1600, height: 900 });
	await page.emulateMedia({ reducedMotion: 'no-preference' });
	await page.visitExample<typeof import('../../../examples/page-layout-caller-owned-panel')>(
		'design-system',
		'navigation-system',
		'page-layout-caller-owned-panel',
		{ featureFlag: 'platform-dst-motion-uplift-panel' },
	);
	await page.getByRole('button', { name: 'Close preview', exact: true }).click();
	await expect(page.getByRole('region', { name: 'Preview', exact: true })).toHaveCount(0);
	await page.addStyleTag({
		content:
			'[data-testid="caller-layout--panel-slot--scroll-container"] { animation-play-state: paused; }',
	});
	await page.getByRole('button', { name: 'Open preview', exact: true }).click();
	const content = page.getByTestId('caller-layout--panel-slot--scroll-container');
	// eslint-disable-next-line playwright/no-conditional-in-test -- Firefox has no panel motion to sample; it checks where things settle.
	if (!hasMotion) {
		await expect(content).toHaveCSS('animation-name', 'none');
		await expect(content).toHaveCSS('opacity', '1');
		return;
	}
	await expect(content).toHaveCSS('animation-delay', '0.1s');
	await expect(content).toHaveCSS('animation-duration', '0.15s');
	await expect(content).toHaveCSS('animation-timing-function', 'cubic-bezier(0.16, 1, 0.3, 1)');
	await expect(content).toHaveCSS('opacity', '0');
	await page.getByRole('region', { name: 'Preview', exact: true }).evaluate(async (el) => {
		await Promise.allSettled(el.getAnimations().map((animation) => animation.finished));
	});
	// The surface has completed, but its content animation must still be attached.
	await content.evaluate((el) => {
		// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
		el.getAnimations()[0].currentTime = 99;
	});
	await expect(content).toHaveCSS('opacity', '0');
	await content.evaluate((el) => {
		// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
		el.getAnimations()[0].currentTime = 250;
	});
	await expect(content).toHaveCSS('opacity', '1');
});

test('the panel opens and closes with motion in every browser but Firefox', async ({
	page,
	browserName,
}) => {
	await page.setViewportSize({ width: 1600, height: 900 });
	await page.emulateMedia({ reducedMotion: 'no-preference' });
	await page.visitExample<typeof import('../../../examples/page-layout-caller-owned-panel')>(
		'design-system',
		'navigation-system',
		'page-layout-caller-owned-panel',
		{ featureFlag: 'platform-dst-motion-uplift-panel' },
	);
	type PanelMotionWindow = typeof window & { panelMotions: string[] };
	await page.evaluate(() => {
		(window as PanelMotionWindow).panelMotions = [];
		document.onanimationstart = (event) => {
			// The example's loading spinner sits outside the layout. Only the layout's motion counts.
			if (!(event.target as HTMLElement).closest('#unsafe-design-system-page-layout-root')) {
				return;
			}
			(window as PanelMotionWindow).panelMotions.push(event.animationName);
		};
	});
	const layout = page.getByTestId('caller-layout');
	const panel = page.getByRole('region', { name: 'Preview', exact: true });
	const mainWidth = () =>
		layout.evaluate((el) => el.firstElementChild!.getBoundingClientRect().width);
	const settle = () =>
		page.evaluate(async () => {
			await Promise.allSettled(document.getAnimations().map((animation) => animation.finished));
		});
	await page.getByRole('button', { name: 'Close preview', exact: true }).click();
	await expect(panel).toHaveCount(0);
	const closedWidth = await mainWidth();
	await page.getByRole('button', { name: 'Open preview', exact: true }).click();
	await expect(panel).toBeVisible();
	await settle();
	// Main gives up the panel's track either way.
	expect(await mainWidth()).toBeLessThan(closedWidth);
	const motions = await page.evaluate(() => (window as PanelMotionWindow).panelMotions);
	expect(motions.length > 0).toBe(browserName !== 'firefox');
});
