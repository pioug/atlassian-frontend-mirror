import { expect, type Page, test } from '@af/integration-testing';

/**
 * With `platform-dst-top-layer` on, the menu popover is at least the control's
 * width. A consumer `styles.menu` width, min width or max width (a percentage
 * too) resolves against the control's width; an intrinsic width such as
 * `max-content` sizes the menu to its options. A menu wider than its control
 * stays on screen.
 */

const featureFlag = 'platform-dst-top-layer';

type TBox = { start: number; end: number; width: number };

async function measure(page: Page, name: string) {
	const field = page.locator(`[data-menu-width="${name}"]`);
	const control = field.locator('.-control');
	const menu = field.locator('.-menu');
	const popover = field.locator('[popover]');
	await expect(menu).toBeVisible();
	const box = async (locator: typeof menu): Promise<TBox> => {
		const rect = await locator.evaluate((el) => {
			const r = el.getBoundingClientRect();
			return { start: r.left, end: r.right, width: (el as HTMLElement).offsetWidth };
		});
		return rect;
	};
	return {
		control: await box(control),
		menu: await box(menu),
		popover: await box(popover),
		viewportWidth: await page.evaluate(() => window.innerWidth),
	};
}

async function visit(page: Page, atViewportEdge: boolean) {
	await page.visitExample<typeof import('../../examples/testing-top-layer-menu-width.tsx')>(
		'design-system',
		'react-select',
		'testing-top-layer-menu-width',
		{ featureFlag, ...(atViewportEdge ? { atViewportEdge: 'true' } : {}) },
	);
}

test.describe('react-select: top-layer menu width', () => {
	test('a consumer menu width resolves against the control', async ({ page }) => {
		await visit(page, false);

		for (const name of ['none', 'min-width-below-control', 'width-100', 'width-auto']) {
			const { control, menu, popover } = await measure(page, name);
			expect({ name, menu: menu.width, popover: popover.width }).toEqual({
				name,
				menu: control.width,
				popover: control.width,
			});
		}

		for (const name of ['max-width', 'width-px']) {
			const { control, menu, popover } = await measure(page, name);
			expect({ name, menu: menu.width, popover: popover.width }).toEqual({
				name,
				menu: 200,
				popover: control.width,
			});
			expect(menu.start).toBe(control.start);
		}

		const minWidthAbove = await measure(page, 'min-width-above-control');
		expect(minWidthAbove.menu.width).toBe(450);
		expect(minWidthAbove.popover.width).toBe(450);
		expect(minWidthAbove.menu.start).toBe(minWidthAbove.control.start);
	});

	test('an intrinsic consumer menu width sizes the menu to its options', async ({ page }) => {
		await visit(page, false);

		const { control, menu, popover } = await measure(page, 'max-content');
		expect(menu.width).toBeGreaterThan(control.width);
		expect(popover.width).toBe(menu.width);
		expect(menu.start).toBe(control.start);
	});

	test('a menu wider than its control stays on screen at the viewport edge', async ({ page }) => {
		await visit(page, true);

		for (const name of [
			'min-width-below-control',
			'width-px',
			'max-content',
			'min-width-above-control',
		]) {
			const { control, menu, popover, viewportWidth } = await measure(page, name);
			expect({ name, wider: menu.width > control.width }).toEqual({ name, wider: true });
			expect({ name, start: menu.start >= 0, end: menu.end <= viewportWidth }).toEqual({
				name,
				start: true,
				end: true,
			});
			expect(popover.width).toBe(menu.width);
		}
	});
});
