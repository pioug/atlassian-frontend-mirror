import { expect, test } from '@af/integration-testing';

test('replacing independently mounted panels does not expand main content between them', async ({
	page,
}) => {
	await page.setViewportSize({ width: 1600, height: 900 });
	await page.visitExample<typeof import('../../../examples/page-layout-panel-replacement')>(
		'design-system',
		'navigation-system',
		'page-layout-panel-replacement',
		{ featureFlag: 'platform-dst-motion-uplift-panel' },
	);
	await page.getByTestId('replacement-preview').evaluate(async (element) => {
		await Promise.all(
			element.getAnimations({ subtree: true }).map((animation) => animation.finished),
		);
	});
	const widths = await page.getByTestId('replace-panel').evaluate(async (button) => {
		const main = document.querySelector('[data-testid="replacement-main"]')!;
		const samples = [main.getBoundingClientRect().width];
		(button as HTMLButtonElement).click();
		const start = performance.now();
		while (performance.now() - start < 250) {
			await new Promise(requestAnimationFrame);
			samples.push(main.getBoundingClientRect().width);
		}
		return samples;
	});
	expect(widths[0]).toBe(1200);
	expect(Math.max(...widths)).toBe(widths[0]);
	expect(Math.min(...widths)).toBe(widths[0]);
	await expect(page.getByTestId('replacement-chat')).toBeVisible();
	await expect(page.getByTestId('replacement-preview')).toHaveCount(0);
});
