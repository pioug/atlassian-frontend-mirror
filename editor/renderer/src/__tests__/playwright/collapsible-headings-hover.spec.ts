import type { Page } from '@af/integration-testing';
import type { DocNode } from '@atlaskit/adf-schema/doc';

import { expect, rendererTestCase as test } from './not-libra';

test.use({ exampleName: 'testing' as keyof typeof import('../../../examples/99-testing.tsx') });

const heading = (level: number, text: string) => ({
	type: 'heading',
	attrs: { level },
	content: [{ type: 'text', text }],
});
const paragraph = (text: string) => ({
	type: 'paragraph',
	content: [{ type: 'text', text }],
});

const adf = {
	version: 1,
	type: 'doc',
	content: [
		heading(1, 'Alpha'),
		paragraph('Alpha content'),
		heading(2, 'Beta'),
		paragraph('Beta content'),
		heading(1, 'Gamma'),
		paragraph('Gamma content'),
	],
} as DocNode;

type HoverWindow = { __hoverObserver: MutationObserver; __hoverRecords: MutationRecord[] };

// The renderer reads these with isExperimentEnabled, which the example page overrides from the URL.
const enableCollapsibleHeadings = async (page: Page) => {
	await page.addInitScript(() => {
		const url = new URL(window.location.href);
		url.searchParams.set(
			'platformExperimentOverrides',
			JSON.stringify({
				platform_editor_collapsible_headings: { isEnabled: true },
				platform_editor_empty_section_toggle: { isEnabled: false },
			}),
		);
		window.history.replaceState(null, '', url);
	});
};

const getBetaToggle = (page: Page) =>
	page
		.getByTestId('renderer-heading-wrapper')
		.filter({ has: page.getByRole('heading', { name: 'Beta' }) })
		.getByRole('button', { name: 'Collapse section' })
		.locator('xpath=..');

// Counts every DOM mutation caused by hovering into and out of the Beta heading.
const countHoverMutations = async (page: Page): Promise<number> => {
	await page.evaluate(() => {
		const w = window as unknown as HoverWindow;
		w.__hoverRecords = [];
		w.__hoverObserver = new MutationObserver((records) => w.__hoverRecords.push(...records));
		w.__hoverObserver.observe(document.body, {
			attributes: true,
			characterData: true,
			childList: true,
			subtree: true,
		});
	});
	await page.getByRole('heading', { name: 'Beta' }).hover();
	await page.mouse.move(0, 0);
	return page.evaluate(() => {
		const w = window as unknown as HoverWindow;
		w.__hoverObserver.disconnect();
		return w.__hoverRecords.length;
	});
};

test.describe('collapsible heading toggle hover (CSS hover gate on)', () => {
	test.use({
		adf,
		rendererProps: { allowCollapsibleHeadings: true, appearance: 'full-page' },
		platformFeatureFlags: {
			platform_editor_collapsible_headings_css_hover: true,
			platform_editor_collapsible_headings_vc_fix: true,
		},
	});

	test.beforeEach(async ({ page }) => {
		await enableCollapsibleHeadings(page);
	});

	test('reveals the toggle while the heading is hovered', async ({ renderer }) => {
		const toggle = getBetaToggle(renderer.page);

		await expect(toggle).toHaveCSS('opacity', '0');
		await renderer.page.getByRole('heading', { name: 'Beta' }).hover();
		await expect(toggle).toHaveCSS('opacity', '1');
		await renderer.page.mouse.move(0, 0);
		await expect(toggle).toHaveCSS('opacity', '0');
	});

	test('hovering a heading makes no DOM change', async ({ renderer }) => {
		expect(await countHoverMutations(renderer.page)).toBe(0);
	});
});

test.describe('collapsible heading toggle hover (CSS hover gate off)', () => {
	test.use({
		adf,
		rendererProps: { allowCollapsibleHeadings: true, appearance: 'full-page' },
		platformFeatureFlags: {
			platform_editor_collapsible_headings_css_hover: false,
			platform_editor_collapsible_headings_vc_fix: true,
		},
	});

	test.beforeEach(async ({ page }) => {
		await enableCollapsibleHeadings(page);
	});

	test('reveals the toggle while the heading is hovered', async ({ renderer }) => {
		const toggle = getBetaToggle(renderer.page);

		await expect(toggle).toHaveCSS('opacity', '0');
		await renderer.page.getByRole('heading', { name: 'Beta' }).hover();
		await expect(toggle).toHaveCSS('opacity', '1');
		await renderer.page.mouse.move(0, 0);
		await expect(toggle).toHaveCSS('opacity', '0');
	});

	test('hovering a heading changes the toggle class', async ({ renderer }) => {
		expect(await countHoverMutations(renderer.page)).toBeGreaterThan(0);
	});
});
