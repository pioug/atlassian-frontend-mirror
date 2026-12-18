import { expect, type Page, test } from '@af/integration-testing';

// Where the Confluence mock's surfaces sit right now. Firefox opens and closes the panels without
// motion, so its tests poll these until they settle instead of sampling frames.
const readLayout = (page: Page, direction: 'ltr' | 'rtl') =>
	page.evaluate((direction) => {
		const rect = (testId: string) =>
			document.querySelector(`[data-testid="${testId}"]`)?.getBoundingClientRect();
		const panel = rect('confluence-mock-panel--panel-slot');
		const chat = rect('confluence-mock-chat');
		const toolbar = rect('mock-floating-toolbar');
		const launcher = rect('mock-floating-rovo');
		// The gap from one surface to the next one towards the end of the page.
		const gap = (from?: DOMRect, to?: DOMRect) =>
			from && to ? (direction === 'ltr' ? to.left - from.right : from.left - to.right) : NaN;
		const root = document.getElementById('unsafe-design-system-page-layout-root')!;
		return {
			toolbarGap: gap(toolbar, panel),
			launcherGap: gap(launcher, panel),
			chatGap: gap(panel, chat),
			panelWidth: panel?.width ?? NaN,
			mainWidth: parseFloat(getComputedStyle(root.querySelector('[role="main"]')!).width),
			navWidth: root.querySelector('header')!.getBoundingClientRect().width,
		};
	}, direction);

// The example sets its own resolver from `featureFlag` (`enableChatPanelLayout`), so the default-on
// gates of the test harness do not reach it. List them, so the panel runs on the top layer.
const topLayerGates = 'platform-dst-top-layer,platform-dst-top-layer-tooltip';

for (const [direction, dragDelta] of [
	['ltr', -140],
	['rtl', 140],
] as const) {
	test(`Confluence controls track live resizing and different panel widths in ${direction}`, async ({
		page,
	}) => {
		await page.setViewportSize({ width: 1440, height: 1000 });
		await page.visitExample<typeof import('../../../examples/confluence-mock')>(
			'design-system',
			'navigation-system',
			'confluence-mock',
			{ featureFlag: `platform-dst-motion-uplift-panel,${topLayerGates}` },
		);
		await page.evaluate((dir) => {
			document.documentElement.dir = dir;
		}, direction);
		await page.getByRole('button', { name: 'Open project', exact: true }).click();
		const panel = page.getByTestId('confluence-mock-panel--panel-slot');
		const launcher = page.getByTestId('mock-floating-rovo');
		const bar = page.getByTestId('mock-floating-toolbar');
		await panel.evaluate(async (element) => {
			await Promise.all(
				element
					.getAnimations({ subtree: true })
					.map((animation) => animation.finished.catch(() => {})),
			);
		});
		const gap = async (controlId: string) =>
			page.evaluate(
				({ controlId, direction }) => {
					const panel = document
						.querySelector('[data-testid="confluence-mock-panel--panel-slot"]')!
						.getBoundingClientRect();
					const control = document
						.querySelector(`[data-testid="${controlId}"]`)!
						.getBoundingClientRect();
					return direction === 'ltr' ? panel.left - control.right : control.left - panel.right;
				},
				{ controlId, direction },
			);
		await expect.poll(() => gap('mock-floating-rovo')).toBeCloseTo(24, 1);
		const handle = (await page
			.getByTestId('confluence-mock-panel--panel-slot--splitter')
			.boundingBox())!;
		await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2);
		await page.mouse.down();
		await page.mouse.move(handle.x + handle.width / 2 + dragDelta, handle.y + handle.height / 2, {
			steps: 10,
		});
		await expect.poll(async () => (await panel.boundingBox())!.width).toBeGreaterThan(450);
		// Assert before releasing the pointer: saved width callbacks have not fired yet.
		await expect.poll(() => gap('mock-floating-rovo')).toBeCloseTo(24, 1);
		await expect.poll(() => gap('mock-floating-toolbar')).toBeCloseTo(24, 1);
		await expect(launcher).toHaveCSS('transition-duration', '0s');
		await page.mouse.up();
		const resizedWidth = (await panel.boundingBox())!.width;
		await page.getByRole('button', { name: 'Open comments', exact: true }).click();
		await expect.poll(async () => (await panel.boundingBox())!.width).toBeCloseTo(360, 1);
		await expect.poll(() => gap('mock-floating-rovo')).toBeCloseTo(24, 1);
		await page.getByRole('button', { name: 'Show project details', exact: true }).click();
		await expect.poll(async () => (await panel.boundingBox())!.width).toBeCloseTo(resizedWidth, 1);
		await expect.poll(() => gap('mock-floating-toolbar')).toBeCloseTo(24, 1);
		await page.getByTestId('mock-nav-rovo').click();
		await page.getByTestId('confluence-mock-chat').evaluate(async (element) => {
			await Promise.all(
				element
					.getAnimations({ subtree: true })
					.map((animation) => animation.finished.catch(() => {})),
			);
		});
		await expect.poll(() => gap('mock-floating-toolbar')).toBeCloseTo(24, 1);
		const chatHandle = (await page.getByTestId('confluence-mock-chat-splitter').boundingBox())!;
		await page.mouse.move(
			chatHandle.x + chatHandle.width / 2,
			chatHandle.y + chatHandle.height / 2,
		);
		await page.mouse.down();
		await page.mouse.move(
			chatHandle.x + chatHandle.width / 2 + dragDelta,
			chatHandle.y + chatHandle.height / 2,
			{ steps: 10 },
		);
		await expect
			.poll(async () => (await page.getByTestId('confluence-mock-chat').boundingBox())!.width)
			.toBeGreaterThan(450);
		await expect.poll(() => gap('mock-floating-toolbar')).toBeCloseTo(24, 1);
		await expect(bar).toHaveCSS('transition-duration', '0s');
		await page.mouse.up();
		await page.getByRole('button', { name: 'Close Rovo', exact: true }).click();
		await expect.poll(() => gap('mock-floating-rovo')).toBeCloseTo(24, 1);
	});
}

for (const [direction, expectedShift] of [
	['ltr', -400],
	['rtl', 400],
] as const) {
	test(`Confluence controls move with the panel using transforms in ${direction}`, async ({
		page,
		browserName,
	}) => {
		// Firefox opens and closes the panels without motion, so it only checks where things settle.
		const hasMotion = browserName !== 'firefox';
		await page.setViewportSize({ width: 1440, height: 1000 });
		await page.emulateMedia({ reducedMotion: 'no-preference' });
		await page.visitExample<typeof import('../../../examples/confluence-mock')>(
			'design-system',
			'navigation-system',
			'confluence-mock',
			{
				featureFlag: `platform-dst-chat-panel-layout,platform-dst-motion-uplift-panel,${topLayerGates}`,
			},
		);
		await expect(page.getByTestId('mock-floating-toolbar')).toBeVisible();
		// eslint-disable-next-line playwright/no-conditional-in-test -- Firefox has no panel motion to sample; it checks where things settle.
		if (!hasMotion) {
			await page.evaluate((direction) => {
				document.documentElement.dir = direction;
			}, direction);
			await page.getByRole('button', { name: 'Open project', exact: true }).click();
			await expect
				.poll(async () => (await readLayout(page, direction)).toolbarGap)
				.toBeCloseTo(24, 0);
			await expect
				.poll(async () => (await readLayout(page, direction)).launcherGap)
				.toBeCloseTo(24, 0);
			return;
		}
		const gaps = await page.evaluate(async (direction) => {
			document.documentElement.dir = direction;
			// Start and sample in the page so Playwright's action waits cannot skip the entrance.
			const toolbar = document.querySelector('[data-testid="mock-floating-toolbar"]')!;
			const launcher = document.querySelector('[data-testid="mock-floating-rovo"]')!;
			toolbar.getBoundingClientRect();
			const open = Array.from(document.querySelectorAll('button')).find(
				(button) => button.textContent === 'Open project',
			)!;
			open.click();
			// Flush the click update before capturing animations. Waiting for a frame can
			// miss short animations on a busy browser, before we can pause and seek them.
			await Promise.resolve();
			const panel = document.querySelector('[data-testid="confluence-mock-panel--panel-slot"]')!;
			const transitions = [toolbar, launcher].map((element) =>
				element
					.getAnimations()
					.find(
						(animation) =>
							'transitionProperty' in animation && animation.transitionProperty === 'transform',
					),
			);
			if (transitions.some((animation) => !animation)) {
				throw new Error(
					'Floating controls must use transform transitions to follow the panel during redraw',
				);
			}
			// Pin both surfaces halfway through entry, before either has settled.
			for (const animation of [...panel.getAnimations(), ...transitions]) {
				animation!.pause();
				animation!.currentTime = 100;
			}
			const panelBounds = panel.getBoundingClientRect();
			return [toolbar, launcher].map((element) => {
				const bounds = element.getBoundingClientRect();
				return direction === 'ltr'
					? panelBounds.left - bounds.right
					: bounds.left - panelBounds.right;
			});
		}, direction);
		for (const gap of gaps) {
			expect(gap).toBeCloseTo(24, 0);
		}
	});

	test(`Confluence toolbar follows the panel and fades for comments in ${direction}`, async ({
		page,
	}) => {
		await page.setViewportSize({ width: 1440, height: 1000 });
		await page.emulateMedia({ reducedMotion: 'no-preference' });
		await page.visitExample<typeof import('../../../examples/confluence-mock')>(
			'design-system',
			'navigation-system',
			'confluence-mock',
			{
				featureFlag: `platform-dst-chat-panel-layout,platform-dst-motion-uplift-panel,${topLayerGates}`,
			},
		);
		await page.evaluate((dir) => {
			document.documentElement.dir = dir;
		}, direction);
		const bar = page.getByTestId('mock-floating-toolbar');
		const launcher = page.getByTestId('mock-floating-rovo');
		const navButton = page.getByTestId('mock-nav-rovo');
		const start = (await bar.boundingBox())!;
		await page.getByRole('button', { name: 'Open project', exact: true }).click();
		await expect
			.poll(async () => (await bar.boundingBox())!.x - start.x)
			.toBeCloseTo(expectedShift, 1);
		const barContent = bar.locator(':scope > div');
		const barBeforeChat = (await barContent.boundingBox())!;
		await navButton.click();
		await expect(bar).not.toHaveAttribute('aria-hidden');
		await expect(launcher).toHaveAttribute('inert', '');
		await expect(launcher.locator(':scope > div')).toHaveCSS('opacity', '0');
		await expect
			.poll(async () => (await barContent.boundingBox())!.y - barBeforeChat.y)
			.toBeCloseTo(56, 1);
		await expect(navButton).toBeHidden();
		await page.getByRole('button', { name: 'Close Rovo', exact: true }).click();
		await expect(navButton).toBeFocused();
		await expect(launcher).not.toHaveAttribute('inert');
		await expect
			.poll(async () => (await barContent.boundingBox())!.y)
			.toBeCloseTo(barBeforeChat.y, 1);
		await page.getByRole('button', { name: 'Close project', exact: true }).click();
		await expect.poll(async () => (await bar.boundingBox())!.x).toBeCloseTo(start.x, 1);
		const barBeforeComments = (await bar.boundingBox())!;
		await page.getByRole('button', { name: 'Open comments', exact: true }).click();
		await expect(bar).toHaveAttribute('inert', '');
		await expect
			.poll(async () => (await bar.boundingBox())!.x)
			.toBeCloseTo(barBeforeComments.x + (direction === 'ltr' ? -360 : 360), 1);
		await expect(page.getByRole('region', { name: 'Comments', exact: true })).toBeVisible();
		await expect(launcher).not.toHaveAttribute('inert');
	});
}

for (const [scenario, reducedMotion, featureFlag] of [
	['reduced motion', 'reduce', 'platform-dst-chat-panel-layout,platform-dst-motion-uplift-panel'],
	['motion gate off', 'no-preference', 'platform-dst-chat-panel-layout'],
] as const) {
	test(`Confluence controls skip transitions with ${scenario}`, async ({ page }) => {
		await page.setViewportSize({ width: 1440, height: 1000 });
		await page.emulateMedia({ reducedMotion });
		await page.visitExample<typeof import('../../../examples/confluence-mock')>(
			'design-system',
			'navigation-system',
			'confluence-mock',
			{ featureFlag: `${featureFlag},${topLayerGates}` },
		);
		await page.getByTestId('mock-nav-rovo').click();
		const state = await page.evaluate(() => {
			const toolbar = document.querySelector('[data-testid="mock-floating-toolbar"]')!;
			const nav = document.querySelector('[data-testid="mock-nav-rovo"]')!;
			return {
				durations: [toolbar, toolbar.firstElementChild!].map(
					(element) => getComputedStyle(element).transitionDuration,
				),
				navHidden: Boolean(nav.closest('[inert]')),
				navAnimations: nav.parentElement!.parentElement!.getAnimations().length,
			};
		});
		expect(state).toEqual({
			durations: ['0s', '0s'],
			navHidden: scenario === 'reduced motion',
			navAnimations: 0,
		});
		await page.getByRole('button', { name: 'Close Rovo', exact: true }).click();
		await expect(page.getByTestId('mock-nav-rovo')).toBeFocused();
	});
}

for (const direction of ['ltr', 'rtl'] as const) {
	test(`chat pushes the local panel and toolbar together in ${direction}`, async ({
		page,
		browserName,
	}) => {
		// Firefox opens and closes the panels without motion, so it only checks where things settle.
		const hasMotion = browserName !== 'firefox';
		await page.setViewportSize({ width: 1440, height: 1000 });
		await page.emulateMedia({ reducedMotion: 'no-preference' });
		await page.visitExample<typeof import('../../../examples/confluence-mock')>(
			'design-system',
			'navigation-system',
			'confluence-mock',
			{
				featureFlag: `platform-dst-chat-panel-layout,platform-dst-motion-uplift-panel,${topLayerGates}`,
			},
		);
		await page.evaluate((direction) => {
			document.documentElement.dir = direction;
		}, direction);
		await page.getByRole('button', { name: 'Open project', exact: true }).click();
		await page.getByTestId('confluence-mock-panel--panel-slot').evaluate(async (panel) => {
			await Promise.allSettled(panel.getAnimations({ subtree: true }).map((a) => a.finished));
		});
		await expect(page.getByTestId('confluence-mock-panel--panel-slot')).toHaveCSS(
			'animation-name',
			'none',
		);
		// eslint-disable-next-line playwright/no-conditional-in-test -- Firefox has no panel motion to sample; it checks where things settle.
		if (!hasMotion) {
			const before = await readLayout(page, direction);
			await page.getByTestId('mock-nav-rovo').click();
			await expect.poll(async () => (await readLayout(page, direction)).chatGap).toBeCloseTo(0, 0);
			await expect
				.poll(async () => (await readLayout(page, direction)).toolbarGap)
				.toBeCloseTo(24, 0);
			await expect
				.poll(async () => (await readLayout(page, direction)).mainWidth)
				.toBeCloseTo(before.mainWidth - 400, 1);
			return;
		}
		const frames = await page.evaluate(async (direction) => {
			const root = document.getElementById('unsafe-design-system-page-layout-root')!;
			const main = root.querySelector('[role="main"]')!;
			const toolbar = document.querySelector('[data-testid="mock-floating-toolbar"]')!;
			const launcher = document.querySelector('[data-testid="mock-floating-rovo"]')!;
			const panel = document.querySelector('[data-testid="confluence-mock-panel--panel-slot"]')!;
			const before = {
				x: toolbar.getBoundingClientRect().x,
				y: toolbar.firstElementChild!.getBoundingClientRect().y,
				launcherX: launcher.getBoundingClientRect().x,
				width: parseFloat(getComputedStyle(main).width),
			};
			(document.querySelector('[data-testid="mock-nav-rovo"]') as HTMLElement).click();
			// Flush the click update before capturing animations. Waiting for a frame can
			// miss short animations on a busy browser, before we can pause and seek them.
			await Promise.resolve();
			const chat = document.querySelector('[data-testid="confluence-mock-chat"]')!;
			// Each surface runs its own animation, so sample them all at the same time.
			const animations = document.getAnimations();
			const readAt = (time: number) => {
				for (const animation of animations) {
					animation.pause();
					animation.currentTime = time;
				}
				const p = panel.getBoundingClientRect(),
					c = chat.getBoundingClientRect(),
					bar = toolbar.getBoundingClientRect();
				return {
					panelGap: direction === 'ltr' ? c.left - p.right : p.left - c.right,
					toolbarGap: direction === 'ltr' ? p.left - bar.right : bar.left - p.right,
					x: bar.x,
					y: toolbar.firstElementChild!.getBoundingClientRect().y,
					launcherX: launcher.getBoundingClientRect().x,
					opacity: Number(getComputedStyle(launcher.firstElementChild!).opacity),
					width: parseFloat(getComputedStyle(main).width),
				};
			};
			return { before, early: readAt(20), late: readAt(100) };
		}, direction);
		for (const frame of [frames.early, frames.late]) {
			expect(frame.panelGap).toBeCloseTo(0, 0);
			expect(frame.toolbarGap).toBeCloseTo(24, 0);
			expect(frame.launcherX).toBeCloseTo(frames.before.launcherX, 1);
			expect(frame.opacity).toBeGreaterThan(0);
			expect(frame.opacity).toBeLessThan(1);
		}
		expect(frames.early.x).not.toBe(frames.before.x);
		expect(frames.early.y).toBeGreaterThan(frames.before.y);
		expect(frames.early.y).toBeLessThan(frames.before.y + 56);
		expect(frames.early.width).toBeCloseTo(frames.before.width, 1);
		expect(frames.late.width).toBeCloseTo(frames.before.width - 400, 1);
	});
}

test('toolbar stays beside the local panel when chat reallocates its width', async ({
	page,
	browserName,
}) => {
	// Firefox opens and closes the panels without motion, so it only checks where things settle.
	const hasMotion = browserName !== 'firefox';
	await page.setViewportSize({ width: 960, height: 900 });
	await page.emulateMedia({ reducedMotion: 'no-preference' });
	await page.visitExample<typeof import('../../../examples/confluence-mock')>(
		'design-system',
		'navigation-system',
		'confluence-mock',
		{ featureFlag: `platform-dst-motion-uplift-panel,${topLayerGates}` },
	);
	await page.getByRole('button', { name: 'Open project' }).click();
	await page.getByTestId('confluence-mock-panel--panel-slot').evaluate(async (panel) => {
		await Promise.allSettled(panel.getAnimations({ subtree: true }).map((a) => a.finished));
	});
	// The open motion ends on a React update after its animations finish. Until then, the panel
	// does not follow chat and the toolbar animates to its new place.
	await expect(page.getByTestId('confluence-mock-panel--panel-slot')).toHaveCSS(
		'animation-name',
		'none',
	);
	await expect(page.getByTestId('mock-floating-toolbar')).toHaveCSS('transition-duration', '0s');
	// eslint-disable-next-line playwright/no-conditional-in-test -- Firefox has no panel motion to sample; it checks where things settle.
	if (!hasMotion) {
		await page.getByTestId('mock-nav-rovo').click();
		await expect.poll(async () => Math.round((await readLayout(page, 'ltr')).panelWidth)).toBe(320);
		await expect.poll(async () => (await readLayout(page, 'ltr')).toolbarGap).toBeCloseTo(24, 0);
		return;
	}
	const frames = await page.getByTestId('mock-nav-rovo').evaluate(async (button) => {
		const panel = document.querySelector('[data-testid="confluence-mock-panel--panel-slot"]')!;
		const toolbar = document.querySelector('[data-testid="mock-floating-toolbar"]')!;
		(button as HTMLElement).click();
		await Promise.resolve();
		const animations = document.getAnimations();
		for (const animation of animations) {
			animation.pause();
		}
		const frames = [];
		for (const time of [20, 90, 150]) {
			for (const animation of animations) {
				animation.currentTime = time;
			}
			// Allow the size observer to publish the panel's actual width before sampling the frame.
			await new Promise<void>((resolve) =>
				requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
			);
			const surface = panel.getBoundingClientRect();
			frames.push({
				width: surface.width,
				gap: surface.left - toolbar.getBoundingClientRect().right,
			});
		}
		return frames;
	});
	expect(frames.map(({ width }) => Math.round(width))).toEqual([400, 320, 320]);
	for (const { gap } of frames) {
		expect(gap).toBeCloseTo(24, 0);
	}
});

for (const width of [600, 1280]) {
	test(`Main preserves scroll position through chat motion at ${width}px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 800 });
		await page.visitExample<typeof import('../../../examples/confluence-mock')>(
			'design-system',
			'navigation-system',
			'confluence-mock',
			{ featureFlag: `platform-dst-motion-uplift-panel,${topLayerGates}` },
		);
		const main = page.getByRole('main');
		await main.evaluate((element) => {
			const content = document.createElement('div');
			content.style.height = '3000px';
			element.prepend(content);
			element.scrollTop = 520;
		});
		for (const trigger of [
			page.getByTestId('mock-floating-rovo').getByRole('button'),
			page.getByRole('button', { name: 'Close Rovo' }),
		]) {
			const frame = await trigger.evaluate(async (button) => {
				const main = document.querySelector<HTMLElement>('[role="main"]')!;
				(button as HTMLButtonElement).click();
				await Promise.resolve();
				const motions = document.getAnimations();
				for (const motion of motions) {
					motion.currentTime = 80;
				}
				return { animating: motions.length > 0, scrollTop: main.scrollTop };
			});
			expect(frame).toEqual({ animating: true, scrollTop: 520 });
			await expect(page.locator('[data-layout-chat-phase]')).toHaveCount(0);
			expect(await main.evaluate((element) => element.scrollTop)).toBe(520);
		}
	});
}

test('returning controls use the comments and chat fade timings', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 1000 });
	await page.emulateMedia({ reducedMotion: 'no-preference' });
	await page.visitExample<typeof import('../../../examples/confluence-mock')>(
		'design-system',
		'navigation-system',
		'confluence-mock',
		{
			featureFlag: `platform-dst-chat-panel-layout,platform-dst-motion-uplift-panel,${topLayerGates}`,
		},
	);
	await page.getByRole('button', { name: 'Open comments', exact: true }).click();
	const bar = page.getByTestId('mock-floating-toolbar').locator(':scope > div');
	await expect(bar).toHaveCSS('opacity', '0');
	await page.getByRole('button', { name: 'Close comments', exact: true }).click();
	await expect(bar).toHaveCSS('transition-duration', '0.15s');
	await expect(bar).toHaveCSS('opacity', '1');
	await page.getByTestId('mock-nav-rovo').click();
	const launcher = page.getByTestId('mock-floating-rovo').locator(':scope > div');
	await expect(launcher).toHaveCSS('opacity', '0');
	await page.getByRole('button', { name: 'Close Rovo', exact: true }).click();
	await expect(launcher).toHaveCSS('transition-duration', '0.15s');
	await expect(launcher).toHaveCSS('transition-delay', '0.05s');
	await expect(launcher).toHaveCSS('opacity', '1');
});

for (const direction of ['ltr', 'rtl'] as const) {
	test(`comments stay painted up to chat and cover the fading launcher in ${direction}`, async ({
		page,
		browserName,
	}) => {
		// Firefox opens and closes the panels without motion, so it only checks where things settle.
		const hasMotion = browserName !== 'firefox';
		await page.setViewportSize({ width: 1440, height: 1000 });
		await page.emulateMedia({ reducedMotion: 'no-preference' });
		await page.visitExample<typeof import('../../../examples/confluence-mock')>(
			'design-system',
			'navigation-system',
			'confluence-mock',
			{
				featureFlag: `platform-dst-chat-panel-layout,platform-dst-motion-uplift-panel,${topLayerGates}`,
			},
		);
		await page.evaluate((direction) => {
			document.documentElement.dir = direction;
		}, direction);
		await page.getByRole('button', { name: 'Open comments', exact: true }).click();
		await page.getByTestId('confluence-mock-panel--panel-slot').evaluate(async (panel) => {
			await Promise.allSettled(panel.getAnimations({ subtree: true }).map((a) => a.finished));
		});
		await expect(page.getByTestId('confluence-mock-panel--panel-slot')).toHaveCSS(
			'animation-name',
			'none',
		);
		// eslint-disable-next-line playwright/no-conditional-in-test -- Firefox has no panel motion to sample; it checks where things settle.
		if (!hasMotion) {
			await page.getByTestId('mock-nav-rovo').click();
			await expect.poll(async () => (await readLayout(page, direction)).chatGap).toBeCloseTo(0, 0);
			return;
		}
		const result = await page.evaluate(async (direction) => {
			(document.querySelector('[data-testid="mock-nav-rovo"]') as HTMLElement).click();
			// Flush the click update before capturing animations. Waiting for a frame can
			// miss short animations on a busy browser, before we can pause and seek them.
			await Promise.resolve();
			for (const animation of document.getAnimations()) {
				animation.pause();
				// Sample after Main snaps, while the panel still extends beyond its track.
				animation.currentTime = 80;
			}
			const panel = document.querySelector('[data-testid="confluence-mock-panel--panel-slot"]')!;
			const chat = document.querySelector('[data-testid="confluence-mock-chat"]')!;
			const launcher = document.querySelector('[data-testid="mock-floating-rovo"]') as HTMLElement;
			const launcherContent = launcher.firstElementChild as HTMLElement;
			const bounds = panel.getBoundingClientRect();
			const chatBounds = chat.getBoundingClientRect();
			const edge = direction === 'ltr' ? bounds.right - 2 : bounds.left + 2;
			const edgeIsPainted = panel.contains(document.elementFromPoint(edge, bounds.y + 100));
			const launcherBounds = launcher.getBoundingClientRect();
			const opacity = Number(getComputedStyle(launcherContent).opacity);
			// Hit testing normally skips inert/fading controls. Temporarily include the launcher
			// to check its actual stacking order against the panel covering its old position.
			launcher.inert = false;
			launcherContent.style.pointerEvents = 'auto';
			const panelCoversLauncher = panel.contains(
				document.elementFromPoint(
					launcherBounds.x + launcherBounds.width / 2,
					launcherBounds.y + launcherBounds.height / 2,
				),
			);
			launcher.inert = true;
			launcherContent.style.removeProperty('pointer-events');
			return {
				edgeIsPainted,
				panelCoversLauncher,
				opacity,

				gap: direction === 'ltr' ? chatBounds.left - bounds.right : bounds.left - chatBounds.right,
			};
		}, direction);
		expect(result.gap).toBeCloseTo(0, 0);
		expect(result.edgeIsPainted).toBe(true);
		expect(result.opacity).toBeGreaterThan(0);
		expect(result.opacity).toBeLessThan(1);
		expect(result.panelCoversLauncher).toBe(true);
	});
}

for (const direction of ['ltr', 'rtl'] as const) {
	test(`top nav, floating toolbar and inline chat move together in ${direction}`, async ({
		page,
		browserName,
	}) => {
		// Firefox opens and closes the panels without motion, so it only checks where things settle.
		const hasMotion = browserName !== 'firefox';
		await page.setViewportSize({ width: 1644, height: 1000 });
		await page.emulateMedia({ reducedMotion: 'no-preference' });
		await page.visitExample<typeof import('../../../examples/confluence-mock')>(
			'design-system',
			'navigation-system',
			'confluence-mock',
			{
				featureFlag: `platform-dst-chat-panel-layout,platform-dst-motion-uplift-panel,${topLayerGates}`,
			},
		);
		await page.evaluate((direction) => {
			document.documentElement.dir = direction;
		}, direction);
		await page.getByRole('button', { name: 'Open project', exact: true }).click();
		await page.getByTestId('confluence-mock-panel--panel-slot').evaluate(async (panel) => {
			await Promise.allSettled(panel.getAnimations({ subtree: true }).map((a) => a.finished));
		});
		await expect(page.getByTestId('confluence-mock-panel--panel-slot')).toHaveCSS(
			'animation-name',
			'none',
		);
		// eslint-disable-next-line playwright/no-conditional-in-test -- Firefox has no panel motion to sample; it checks where things settle.
		if (!hasMotion) {
			for (const { navWidth, trigger } of [
				{ navWidth: 1244, trigger: page.getByTestId('mock-nav-rovo') },
				{ navWidth: 1644, trigger: page.getByRole('button', { name: 'Close Rovo', exact: true }) },
			]) {
				await trigger.click();
				await expect
					.poll(async () => (await readLayout(page, direction)).navWidth)
					.toBeCloseTo(navWidth, 0);
				await expect
					.poll(async () => (await readLayout(page, direction)).toolbarGap)
					.toBeCloseTo(24, 0);
			}
			return;
		}
		for (const { opening, trigger } of [
			{ opening: true, trigger: page.getByTestId('mock-nav-rovo') },
			{ opening: false, trigger: page.getByRole('button', { name: 'Close Rovo', exact: true }) },
		]) {
			const { frames, rest } = await trigger.evaluate(
				async (trigger, { direction, opening }) => {
					(trigger as HTMLElement).click();
					// Flush the click update before capturing animations. Waiting for a frame can
					// miss short animations on a busy browser, before we can pause and seek them.
					await Promise.resolve();
					const root = document.getElementById('unsafe-design-system-page-layout-root')!;
					const nav = root.querySelector('header')!;
					const navEnd = nav.querySelector('nav[aria-label="Actions"]')!;
					const chat = document.querySelector('[data-testid="confluence-mock-chat"]')!;
					const panel = document.querySelector(
						'[data-testid="confluence-mock-panel--panel-slot"]',
					)!;
					const toolbar = document.querySelector('[data-testid="mock-floating-toolbar"]')!;
					// Each surface runs its own animation with the same duration and easing.
					const animations = document.getAnimations();
					const edges = () => {
						const c = chat.getBoundingClientRect();
						const e = navEnd.getBoundingClientRect();
						return direction === 'ltr'
							? { chatEdge: c.left, endEdge: e.right }
							: { chatEdge: c.right, endEdge: e.left };
					};
					const frames = [20, 80, 150].map((time) => {
						for (const animation of animations) {
							animation.pause();
							animation.currentTime = time;
						}
						const c = chat.getBoundingClientRect();
						const p = panel.getBoundingClientRect();
						const bar = toolbar.firstElementChild!.getBoundingClientRect();
						const visibleChat = (direction === 'ltr' ? innerWidth - c.left : c.right) / c.width;
						return {
							...edges(),
							toolbarGap: direction === 'ltr' ? p.left - bar.right : bar.left - p.right,
							verticalGap: innerHeight - bar.bottom,
							expectedVerticalGap: 24 + 56 * (1 - visibleChat),
							width: nav.getBoundingClientRect().width,
						};
					});
					for (const animation of document.getAnimations()) {
						animation.finish();
					}
					const closedChatEdge = direction === 'ltr' ? innerWidth : 0;
					return {
						frames,
						rest: {
							...edges(),
							...(opening ? {} : { chatEdge: closedChatEdge }),
							width: nav.getBoundingClientRect().width,
						},
					};
				},
				{ direction, opening },
			);
			// The navigation's end group covers a fixed share of the chat panel's remaining travel: the
			// chat track, less the hidden action's slot, which closes at once.
			const share = (frame: { chatEdge: number; endEdge: number }) =>
				(frame.endEdge - rest.endEdge) / (frame.chatEdge - rest.chatEdge);
			// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
			expect(share(frames[0])).toBeGreaterThan(0);
			// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
			expect(share(frames[0])).toBeLessThan(1);
			for (const frame of frames) {
				// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
				expect(share(frame)).toBeCloseTo(share(frames[0]), 2);
				// The navigation takes its new width at once.
				expect(frame.width).toBeCloseTo(rest.width, 0);
				expect(frame.toolbarGap).toBeCloseTo(24, 0);
				expect(frame.verticalGap).toBeCloseTo(frame.expectedVerticalGap, 0);
			}
			expect(rest.width).toBeCloseTo(opening ? 1244 : 1644, 0);
		}
	});
}

for (const direction of ['ltr', 'rtl'] as const) {
	test(`chat following respects the toolbar viewport limit in ${direction}`, async ({ page }) => {
		await page.setViewportSize({ width: 600, height: 1000 });
		await page.emulateMedia({ reducedMotion: 'no-preference' });
		await page.visitExample<typeof import('../../../examples/confluence-mock')>(
			'design-system',
			'navigation-system',
			'confluence-mock',
			{
				featureFlag: `platform-dst-chat-panel-layout,platform-dst-motion-uplift-panel,${topLayerGates}`,
			},
		);
		await page.evaluate((direction) => {
			document.documentElement.dir = direction;
		}, direction);
		await page.getByRole('button', { name: 'Open project', exact: true }).click();
		await page.getByTestId('mock-floating-toolbar').evaluate(async (toolbar) => {
			await Promise.allSettled(toolbar.getAnimations().map((animation) => animation.finished));
		});
		for (const trigger of [
			page.getByTestId('mock-floating-rovo').getByRole('button'),
			page.getByRole('button', { name: 'Close Rovo', exact: true }),
		]) {
			const result = await trigger.evaluate(async (trigger, direction) => {
				const toolbar = document.querySelector('[data-testid="mock-floating-toolbar"]')!;
				const position = () => {
					const bounds = toolbar.getBoundingClientRect();
					return direction === 'ltr' ? bounds.left : innerWidth - bounds.right;
				};
				const before = position();
				(trigger as HTMLElement).click();
				// Flush the click update before capturing animations. Waiting for a frame can
				// miss short animations on a busy browser, before we can pause and seek them.
				await Promise.resolve();
				const frames = [0, 50, 100, 200].map((time) => {
					for (const animation of document.getAnimations()) {
						animation.pause();
						animation.currentTime = time;
					}
					return position();
				});
				for (const animation of document.getAnimations()) {
					animation.finish();
				}
				return { before, frames };
			}, direction);
			expect(result.frames[0]).toBeCloseTo(result.before, 0);
			for (const position of result.frames) {
				// Both surfaces overlay the same edge at this width; chat must not add
				// a second offset or move the controls away from the existing panel.
				expect(position).toBeCloseTo(result.before, 0);
			}
		}
	});
}

test('top-nav Ask Rovo rides behind the chat panel as its slot closes and reopens', async ({
	page,
	browserName,
}) => {
	// Firefox opens and closes the panels without motion, so it only checks where things settle.
	const hasMotion = browserName !== 'firefox';
	// Opening 400px chat crosses the threshold where regular nav actions move into overflow.
	await page.setViewportSize({ width: 1100, height: 1000 });
	await page.emulateMedia({ reducedMotion: 'no-preference' });
	await page.visitExample<typeof import('../../../examples/confluence-mock')>(
		'design-system',
		'navigation-system',
		'confluence-mock',
		{ featureFlag: `platform-dst-motion-uplift-panel,${topLayerGates}` },
	);
	const button = page.getByTestId('mock-nav-rovo');
	// The fade keyframes come from the motion theme, which loads after the page does.
	await page.waitForFunction(() =>
		[...document.styleSheets].some((sheet) =>
			[...sheet.cssRules].some(
				(rule) => rule instanceof CSSKeyframesRule && rule.name === 'FadeOut100to0',
			),
		),
	);
	const fullWidth = (await button.boundingBox())!.width;
	// eslint-disable-next-line playwright/no-conditional-in-test -- Firefox has no panel motion to sample; it checks where things settle.
	if (!hasMotion) {
		// The action hides and returns at once, and focus comes back to it.
		await button.click();
		await expect(button).toBeHidden();
		await page.getByRole('button', { name: 'Close Rovo' }).click();
		await expect(button).toBeVisible();
		await expect(button).toBeFocused();
		await expect(button).toHaveAccessibleName('Ask Rovo');
		await expect.poll(async () => (await button.boundingBox())!.width).toBeCloseTo(fullWidth, 0);
		return;
	}
	for (const [opening, trigger] of [
		[true, button],
		[false, page.getByRole('button', { name: 'Close Rovo' })],
	] as const) {
		const { frames, chatWidth } = await trigger.evaluate(async (trigger) => {
			const button = document.querySelector<HTMLElement>('[data-testid="mock-nav-rovo"]')!;
			const wrapper = button.closest<HTMLElement>('[data-layout-top-nav-action]')!;
			const header = button.closest('header')!;
			const navEnd = header.querySelector<HTMLElement>('nav[aria-label="Actions"]')!;
			(trigger as HTMLElement).click();
			await Promise.resolve();
			// Opening mounts the chat panel on the click, so look it up afterwards.
			const chatWidth = document
				.querySelector('[data-testid="confluence-mock-chat"]')!
				.getBoundingClientRect().width;
			const animations = document.getAnimations();
			const frames = [0, 20, 60, 140].map((time) => {
				for (const animation of animations) {
					animation.pause();
					animation.currentTime = time;
				}
				return {
					inert: wrapper.inert,
					slotWidth: wrapper.getBoundingClientRect().width,
					opacity: Number(getComputedStyle(wrapper).opacity),
					buttonWidth: button.getBoundingClientRect().width,
					// The width is measured on the actions group when the phase starts. The top
					// navigation itself is never written to.
					navStyle: header.getAttribute('style'),
					hiddenWidth: navEnd.style.getPropertyValue('--n_tnHiddenW'),
					// The group slides by transform, like the panel, so it keeps the panel's pace.
					slides: navEnd.getAnimations().length,
					// `matrix(a, b, c, d, tx, ty)`, or `none` at rest.
					offset: Number(getComputedStyle(navEnd).transform.split(',')[4] ?? 0),
					triggerConnected: button.isConnected,
				};
			});
			for (const animation of animations) {
				animation.finish();
			}
			return { frames, chatWidth };
		});
		for (const frame of frames) {
			expect(frame.triggerConnected).toBe(true);
			expect(frame.inert).toBe(opening);
			expect(frame.navStyle).toBeNull();
			expect(parseFloat(frame.hiddenWidth)).toBeCloseTo(fullWidth, 0);
			expect(frame.slides).toBe(1);
			// The slot changes at once. The action keeps its natural size and paints past it.
			expect(frame.slotWidth).toBeCloseTo(opening ? 0 : fullWidth, 0);
			expect(frame.buttonWidth).toBeCloseTo(fullWidth, 0);
		}
		const [first, , , last] = frames;
		// The group starts where the actions were, which is the chat track less the action's slot,
		// and settles at rest. Opening comes in from the end, closing goes back out to it.
		// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
		expect(first.offset).toBeCloseTo(opening ? chatWidth - fullWidth : fullWidth - chatWidth, 0);
		for (const [index, frame] of frames.slice(1).entries()) {
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(Math.abs(frame.offset) < Math.abs(frames[index].offset)).toBe(true);
		}
		// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
		expect(Math.abs(last.offset)).toBeLessThan(Math.abs(first.offset) / 2);
		// The action fades with the panel: out as it enters, in as it leaves.
		// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
		expect(first.opacity).toBe(opening ? 1 : 0);
		for (const [index, frame] of frames.slice(1).entries()) {
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(frame.opacity < frames[index].opacity).toBe(opening);
		}
		await expect(button).toBeVisible({ visible: !opening });
	}
	await expect(button).toBeFocused();
	await expect(button).toHaveAccessibleName('Ask Rovo');
	await expect.poll(async () => (await button.boundingBox())!.width).toBeCloseTo(fullWidth, 0);
});

for (const direction of ['ltr', 'rtl'] as const) {
	test(`floating toolbar follows overlay and inline layout changes in ${direction}`, async ({
		page,
	}) => {
		await page.setViewportSize({ width: 600, height: 1000 });
		await page.visitExample<typeof import('../../../examples/confluence-mock')>(
			'design-system',
			'navigation-system',
			'confluence-mock',
			{ featureFlag: `platform-dst-motion-uplift-panel,${topLayerGates}` },
		);
		await page.evaluate((direction) => {
			document.documentElement.dir = direction;
		}, direction);
		await page.getByRole('button', { name: 'Open project', exact: true }).click();
		await page.getByTestId('mock-floating-rovo').getByRole('button').click();
		for (const width of [600, 1000, 600]) {
			await page.setViewportSize({ width, height: 1000 });
			await expect
				.poll(() =>
					page.evaluate((direction) => {
						const panel = document
							.querySelector('[data-testid="confluence-mock-panel--panel-slot"]')!
							.getBoundingClientRect();
						const chat = document
							.querySelector('[data-testid="confluence-mock-chat"]')!
							.getBoundingClientRect();
						const toolbar = document
							.querySelector('[data-testid="mock-floating-toolbar"]')!
							.getBoundingClientRect();
						return direction === 'ltr'
							? Math.min(panel.left, chat.left) - toolbar.right
							: toolbar.left - Math.max(panel.right, chat.right);
					}, direction),
				)
				.toBeCloseTo(24, 0);
		}
	});

	test(`fading launcher stays put when inline chat constrains the local panel in ${direction}`, async ({
		page,
	}) => {
		await page.setViewportSize({ width: 760, height: 1000 });
		await page.visitExample<typeof import('../../../examples/confluence-mock')>(
			'design-system',
			'navigation-system',
			'confluence-mock',
			{ featureFlag: `platform-dst-motion-uplift-panel,${topLayerGates}` },
		);
		await page.evaluate((direction) => {
			document.documentElement.dir = direction;
		}, direction);
		await page.getByRole('button', { name: 'Open project', exact: true }).click();
		const panel = page.getByTestId('confluence-mock-panel--panel-slot');
		const launcher = page.getByTestId('mock-floating-rovo');
		await expect.poll(async () => (await panel.boundingBox())!.width).toBeCloseTo(400, 1);
		await launcher.evaluate(async (element) => {
			await Promise.allSettled(element.getAnimations().map((animation) => animation.finished));
		});
		const before = (await launcher.boundingBox())!;
		await launcher.getByRole('button').click();
		await expect.poll(async () => (await panel.boundingBox())!.width).toBeLessThan(400);
		await expect.poll(async () => (await launcher.boundingBox())!.x).toBeCloseTo(before.x, 1);
	});
}
