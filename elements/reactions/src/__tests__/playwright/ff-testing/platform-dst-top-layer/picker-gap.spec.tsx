import { expect, test } from '@af/integration-testing';

/**
 * The reaction picker sets a 4px gap through a Popper `offset` modifier. The top-layer Popper
 * ignores `modifiers`, so the picker passes the gap as `offset` there. Both paths must keep 4px.
 */

const variants = [
	{ name: 'with the top layer', featureFlag: 'platform-dst-top-layer', isInPopover: true },
	{
		name: 'without the top layer',
		featureFlag: 'platform-dst-top-layer=false',
		isInPopover: false,
	},
] as const;

test.beforeEach(({ skipAxeCheck }) => {
	skipAxeCheck();
});

for (const variant of variants) {
	test(`the picker panel sits 4px below its trigger, ${variant.name}`, async ({ page }) => {
		await page.visitExample<typeof import('../../../../../examples/08-reaction-picker-only.tsx')>(
			'elements',
			'reactions',
			'reaction-picker-only',
			{ featureFlag: variant.featureFlag },
		);
		const trigger = page.getByTestId('render-trigger-button').first();
		await trigger.click();
		const panel = page.getByTestId('reactionPickerPanel-testid');
		await expect(panel).toBeVisible();
		// Proves which path ran.
		await expect(panel.locator('xpath=ancestor-or-self::*[@popover]')).toHaveCount(
			variant.isInPopover ? 1 : 0,
		);

		const triggerBox = await trigger.boundingBox();
		const panelBox = await panel.boundingBox();
		expect(panelBox!.y - (triggerBox!.y + triggerBox!.height)).toBeCloseTo(4, 0);
	});
}
