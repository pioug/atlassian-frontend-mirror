import { expect, test } from '@af/integration-testing';

// The example sets its own resolver from `featureFlag` (`enableChatPanelLayout`), so the default-on
// gates of the test harness do not reach it. List them, so the panel runs on the top layer.
const topLayerGates = 'platform-dst-top-layer,platform-dst-top-layer-tooltip';

type MotionRecord = {
	usesTransform: boolean;
	name: string;
	duration: number | string;
	easing: string;
	width: number;
	inert: boolean;
	track: string;
};

type MotionWindow = typeof window & { chatMotions: MotionRecord[] };

for (const width of [1440, 600]) {
	for (const direction of ['ltr', 'rtl']) {
		test(`chat slides in and out at ${width}px in ${direction}`, async ({ page, browserName }) => {
			// Firefox opens and closes the panels without motion, so it only checks where things settle.
			const hasMotion = browserName !== 'firefox';
			await page.setViewportSize({ width, height: 900 });
			await page.emulateMedia({ reducedMotion: 'no-preference' });
			await page.visitExample<typeof import('../../../examples/page-layout-caller-owned-panel')>(
				'design-system',
				'navigation-system',
				'page-layout-caller-owned-panel',
				{ featureFlag: 'platform-dst-chat-panel-layout,platform-dst-motion-uplift-panel' },
			);
			await page.getByRole('button', { name: 'Close preview', exact: true }).click();
			await page.evaluate((dir) => {
				document.documentElement.dir = dir;
				(window as MotionWindow).chatMotions = [];
				document.onanimationstart = (event) => {
					const element = event.target as HTMLElement;
					if (element.dataset.testid !== 'caller-chat') {
						return;
					}
					const animation = element
						.getAnimations()
						.find((candidate) => (candidate as CSSAnimation).animationName === event.animationName);
					const timing = animation!.effect!.getTiming();
					(window as MotionWindow).chatMotions.push({
						name: event.animationName,
						usesTransform: (animation!.effect as KeyframeEffect)
							.getKeyframes()
							.some((frame) => 'transform' in frame),
						duration: Number(timing.duration),
						easing: getComputedStyle(element).animationTimingFunction,
						width: element.getBoundingClientRect().width,
						inert: element.inert,
						track: getComputedStyle(element.parentElement!)
							.getPropertyValue('--n_chatTrack')
							.trim(),
					});
				};
			}, direction);
			await page.getByRole('button', { name: 'Open chat', exact: true }).click();
			const chat = page.getByTestId('caller-chat');
			// eslint-disable-next-line playwright/no-conditional-in-test -- Firefox has no panel motion to sample; it checks where things settle.
			if (hasMotion) {
				await expect
					.poll(() => page.evaluate(() => (window as MotionWindow).chatMotions.length))
					.toBe(1);
				const entrance = await page.evaluate(() => (window as MotionWindow).chatMotions[0]);
				expect(entrance).toMatchObject({
					name:
						width === 600
							? `SlideIn100Percent${direction === 'rtl' ? 'Left' : 'Right'}`
							: expect.any(String),
					usesTransform: true,
					duration: 200,
					easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
					inert: false,
				});
			} else {
				await expect(chat).toBeVisible();
			}
			await chat.evaluate(async (el) =>
				Promise.allSettled(el.getAnimations({ subtree: true }).map((a) => a.finished)),
			);
			await page.getByRole('slider', { name: 'Resize chat', exact: true }).press('Home');
			await expect.poll(async () => (await chat.boundingBox())?.width).toBe(320);
			await page.getByRole('button', { name: 'Close chat', exact: true }).click();
			await expect(chat).toHaveCount(0);
			// eslint-disable-next-line playwright/no-conditional-in-test -- Firefox has no panel motion to sample; it checks where things settle.
			if (!hasMotion) {
				expect(await page.evaluate(() => (window as MotionWindow).chatMotions)).toEqual([]);
				return;
			}
			const exit = await page.evaluate(() => (window as MotionWindow).chatMotions[1]);
			expect(exit).toMatchObject({
				name:
					width === 600
						? `SlideOut100Percent${direction === 'rtl' ? 'Left' : 'Right'}`
						: expect.any(String),
				usesTransform: true,
				duration: 200,
				easing: 'cubic-bezier(0.25, 1, 0.5, 1)',
				inert: true,
				track: '0px',
			});
			// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
			expect(exit.width).toBeCloseTo(320, 2);
		});
	}
}

for (const mode of ['gate off', 'reduced motion']) {
	test(`chat opens and closes without animation with ${mode}`, async ({ page }) => {
		await page.emulateMedia({
			reducedMotion: mode === 'reduced motion' ? 'reduce' : 'no-preference',
		});
		await page.visitExample<typeof import('../../../examples/page-layout-chat-panel')>(
			'design-system',
			'navigation-system',
			'page-layout-chat-panel',
			{
				featureFlag:
					mode === 'gate off' ? topLayerGates : `platform-dst-motion-uplift-panel,${topLayerGates}`,
			},
		);
		await page.getByRole('button', { name: 'Ask Rovo', exact: true }).click();
		const chat = page.getByRole('region', { name: 'Chat panel', exact: true });
		expect(await chat.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0);
		await page.getByRole('button', { name: 'Close chat panel', exact: true }).click();
		await expect(chat).toHaveCount(0);
	});
}

test('reopening chat during exit keeps one interactive panel', async ({ page, browserName }) => {
	// Firefox opens and closes the panels without motion, so it only checks where things settle.
	const hasMotion = browserName !== 'firefox';
	await page.visitExample<typeof import('../../../examples/page-layout-caller-owned-panel')>(
		'design-system',
		'navigation-system',
		'page-layout-caller-owned-panel',
		{ featureFlag: 'platform-dst-chat-panel-layout,platform-dst-motion-uplift-panel' },
	);
	await page.getByRole('button', { name: 'Open chat', exact: true }).click();
	const chat = page.getByTestId('caller-chat');
	await chat.evaluate(async (el) =>
		Promise.allSettled(el.getAnimations({ subtree: true }).map((a) => a.finished)),
	);
	await page.getByRole('button', { name: 'Close chat', exact: true }).click();
	// eslint-disable-next-line playwright/no-conditional-in-test -- Firefox has no panel motion to sample; it checks where things settle.
	if (hasMotion) {
		await expect(chat).toHaveAttribute('inert', '');
	} else {
		// There is no exit to interrupt: the panel is removed at once.
		await expect(chat).toHaveCount(0);
	}
	await page.getByRole('button', { name: 'Open chat', exact: true }).click();
	await expect(chat).toHaveCount(1);
	await expect(chat).not.toHaveAttribute('inert', '');
	await expect(page.getByRole('button', { name: 'Close chat', exact: true })).toBeVisible();
});

test('chat opens and closes with motion in every browser but Firefox', async ({
	page,
	browserName,
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.emulateMedia({ reducedMotion: 'no-preference' });
	await page.visitExample<typeof import('../../../examples/page-layout-caller-owned-panel')>(
		'design-system',
		'navigation-system',
		'page-layout-caller-owned-panel',
		{ featureFlag: 'platform-dst-chat-panel-layout,platform-dst-motion-uplift-panel' },
	);
	await page.evaluate(() => {
		(window as MotionWindow).chatMotions = [];
		document.onanimationstart = (event) => {
			// The example's loading spinner sits outside the layout. Only the layout's motion counts.
			if (!(event.target as HTMLElement).closest('#unsafe-design-system-page-layout-root')) {
				return;
			}
			(window as MotionWindow).chatMotions.push({ name: event.animationName } as MotionRecord);
		};
	});
	const settle = () =>
		page.evaluate(async () => {
			await Promise.allSettled(document.getAnimations().map((animation) => animation.finished));
		});
	await page.getByRole('button', { name: 'Open chat', exact: true }).click();
	const chat = page.getByTestId('caller-chat');
	await expect(chat).toBeVisible();
	await settle();
	await expect(chat).not.toHaveAttribute('inert', '');
	await page.getByRole('button', { name: 'Close chat', exact: true }).click();
	await expect(chat).toHaveCount(0);
	// In Firefox the panel has no motion, and nothing in the layout moves with it.
	const motions = await page.evaluate(() => (window as MotionWindow).chatMotions);
	expect(motions.length > 0).toBe(browserName !== 'firefox');
});

test('the top navigation slides with chat in every browser but Firefox', async ({
	page,
	browserName,
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.emulateMedia({ reducedMotion: 'no-preference' });
	await page.visitExample<typeof import('../../../examples/page-layout-chat-panel')>(
		'design-system',
		'navigation-system',
		'page-layout-chat-panel',
		{ featureFlag: `platform-dst-motion-uplift-panel,${topLayerGates}` },
	);
	await page.evaluate(() => {
		(window as MotionWindow).chatMotions = [];
		document.onanimationstart = (event) => {
			const element = event.target as HTMLElement;
			// Only the navigation's slides count: its hidden action fades, which is not a transform.
			if (!element.closest('header')) {
				return;
			}
			const animation = element
				.getAnimations()
				.find((candidate) => (candidate as CSSAnimation).animationName === event.animationName);
			const usesTransform = (animation!.effect as KeyframeEffect)
				.getKeyframes()
				.some((frame) => 'transform' in frame);
			if (usesTransform) {
				(window as MotionWindow).chatMotions.push({ name: event.animationName } as MotionRecord);
			}
		};
	});
	const slides = () => page.evaluate(() => (window as MotionWindow).chatMotions.length);
	const settle = () =>
		page.evaluate(async () => {
			await Promise.allSettled(document.getAnimations().map((animation) => animation.finished));
		});
	// TopNavMiddle and TopNavEnd each slide once as chat opens, and once more as it closes.
	// eslint-disable-next-line playwright/no-conditional-in-test -- Firefox has no panel motion, so nothing slides with it.
	const slidesPerPhase = browserName === 'firefox' ? 0 : 2;
	await page.getByRole('button', { name: 'Ask Rovo', exact: true }).click();
	const chat = page.getByRole('region', { name: 'Chat panel', exact: true });
	await expect(chat).toBeVisible();
	await settle();
	expect(await slides()).toBe(slidesPerPhase);
	await page.getByRole('button', { name: 'Close chat panel', exact: true }).click();
	await expect(chat).toHaveCount(0);
	expect(await slides()).toBe(slidesPerPhase * 2);
});
