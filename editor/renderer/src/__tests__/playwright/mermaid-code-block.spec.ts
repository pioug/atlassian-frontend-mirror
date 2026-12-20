import { expect, test } from '@af/integration-testing';

test.describe('MermaidCodeBlock', () => {
	test('renders real Mermaid diagrams as isolated SVG data-URI images, toggles source, and falls back on invalid syntax', async ({
		page,
	}) => {
		const pageErrors: string[] = [];
		page.on('pageerror', (error) => {
			pageErrors.push(error.message);
		});

		await page.visitExample<typeof import('../../../examples/mermaid-code-block.tsx')>(
			'editor',
			'renderer',
			'mermaid-code-block',
		);

		const diagramImgs = page.getByTestId('renderer-mermaid-diagram-img');
		await expect(diagramImgs).toHaveCount(3);

		// Verify all 3 real diagrams (flowchart, sequence, state) loaded as base64 SVG images with real dimensions
		for (let i = 0; i < 3; i += 1) {
			const img = diagramImgs.nth(i);
			await expect(img).toBeVisible();
			await expect(img).toHaveAttribute('src', /^data:image\/svg\+xml;base64,/u);
			await expect(img).toHaveAttribute(
				'alt',
				'Mermaid diagram. Switch to Source view to read the diagram text.',
			);
		}

		const metrics = await page.evaluate(() => {
			const parser = new DOMParser();
			return Array.from(
				document.querySelectorAll<HTMLImageElement>('[data-testid="renderer-mermaid-diagram-img"]'),
				(img) => {
					const svgText = atob(img.src.replace('data:image/svg+xml;base64,', ''));
					const svgDoc = parser.parseFromString(svgText, 'image/svg+xml');
					return {
						complete: img.complete,
						naturalWidth: img.naturalWidth,
						naturalHeight: img.naturalHeight,
						decodedText: (svgDoc.documentElement.textContent ?? '').replace(/\s+/gu, ' '),
					};
				},
			);
		});

		expect(metrics).toHaveLength(3);
		// Horizontal flowchart must not collapse to ~300px
		// @ts-expect-error - TS2532: noUncheckedIndexedAccess may make this indexed value undefined.
		expect(metrics[0].complete).toBe(true);
		// @ts-expect-error - TS2532: noUncheckedIndexedAccess may make this indexed value undefined.
		expect(metrics[0].naturalWidth).toBeGreaterThan(400);
		// @ts-expect-error - TS2532: noUncheckedIndexedAccess may make this indexed value undefined.
		expect(metrics[0].naturalHeight).toBeGreaterThan(40);
		// @ts-expect-error - TS2532: noUncheckedIndexedAccess may make this indexed value undefined.
		expect(metrics[0].decodedText).toContain('Markdown in DB');
		// @ts-expect-error - TS2532: noUncheckedIndexedAccess may make this indexed value undefined.
		expect(metrics[0].decodedText).toContain('MermaidCodeBlock');

		// Sequence diagram
		// @ts-expect-error - TS2532: noUncheckedIndexedAccess may make this indexed value undefined.
		expect(metrics[1].complete).toBe(true);
		// @ts-expect-error - TS2532: noUncheckedIndexedAccess may make this indexed value undefined.
		expect(metrics[1].naturalWidth).toBeGreaterThan(200);
		// @ts-expect-error - TS2532: noUncheckedIndexedAccess may make this indexed value undefined.
		expect(metrics[1].naturalHeight).toBeGreaterThan(100);
		// @ts-expect-error - TS2532: noUncheckedIndexedAccess may make this indexed value undefined.
		expect(metrics[1].decodedText).toContain('Isolated SVG img');

		// State diagram
		// @ts-expect-error - TS2532: noUncheckedIndexedAccess may make this indexed value undefined.
		expect(metrics[2].complete).toBe(true);
		// @ts-expect-error - TS2532: noUncheckedIndexedAccess may make this indexed value undefined.
		expect(metrics[2].naturalWidth).toBeGreaterThan(80);
		// @ts-expect-error - TS2532: noUncheckedIndexedAccess may make this indexed value undefined.
		expect(metrics[2].naturalHeight).toBeGreaterThan(80);
		// @ts-expect-error - TS2532: noUncheckedIndexedAccess may make this indexed value undefined.
		expect(metrics[2].decodedText).toContain('InReview');

		// Confirm zero raw inline SVGs are injected into the host DOM inside diagram viewports
		await expect(page.locator('[data-testid="renderer-mermaid-diagram"] svg')).toHaveCount(0);

		// Toggle first diagram to Source and back to Diagram
		const firstBlock = page.getByTestId('renderer-mermaid-code-block').nth(0);
		await firstBlock.getByTestId('renderer-mermaid-view-source').click();
		await expect(firstBlock.getByTestId('renderer-mermaid-diagram')).toHaveCount(0);
		await expect(firstBlock.getByTestId('renderer-code-block')).toContainText('Markdown in DB');

		await firstBlock.getByTestId('renderer-mermaid-view-diagram').click();
		await expect(firstBlock.getByTestId('renderer-mermaid-diagram-img')).toBeVisible();

		// Invalid Mermaid falls back to status banner + readable source code
		const errorBanner = page.getByTestId('renderer-mermaid-error');
		await expect(errorBanner).toBeVisible();
		await expect(errorBanner).toHaveAttribute('role', 'status');
		await expect(errorBanner).toHaveAttribute('data-error-reason', 'invalid_syntax');
		const errorBlock = page.getByTestId('renderer-mermaid-code-block').nth(3);
		await expect(errorBlock.getByTestId('renderer-code-block')).toContainText(
			'graph ??? invalid syntax',
		);

		// Non-Mermaid sibling renders as stock AkCodeBlock
		await expect(page.getByText('export const answer = 42;')).toBeVisible();

		expect(pageErrors).toEqual([]);
	});
});
