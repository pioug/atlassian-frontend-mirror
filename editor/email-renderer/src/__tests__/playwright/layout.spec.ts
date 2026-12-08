import { expect, test } from '@af/integration-testing';
import { doc, layoutColumn, layoutSection, p } from '@atlaskit/adf-utils/builders';

import { renderEmail } from './email-preview';

test.describe('layouts in an email', () => {
	test('should show the columns of a layout below each other, in document order', async ({
		page,
	}) => {
		const email = await renderEmail(
			page,
			doc(
				layoutSection()([
					layoutColumn({ width: 50 })([p('Left column')]),
					layoutColumn({ width: 50 })([p('Right column')]),
				]),
			),
		);

		const left = email.getByText('Left column');
		const right = email.getByText('Right column');
		await expect(left).toBeVisible();
		await expect(right).toBeVisible();
		const leftBox = await left.boundingBox();
		const rightBox = await right.boundingBox();
		expect(rightBox!.x).toBeCloseTo(leftBox!.x, 1);
		expect(rightBox!.y).toBeGreaterThanOrEqual(leftBox!.y + leftBox!.height);
	});

	test('should keep the content before and after a layout in document order', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(
				p('Before the layout'),
				layoutSection()([
					layoutColumn({ width: 50 })([p('First column')]),
					layoutColumn({ width: 50 })([p('Second column')]),
				]),
				p('After the layout'),
			),
		);

		await expect(email.getByRole('paragraph')).toHaveText([
			'Before the layout',
			'First column',
			'Second column',
			'After the layout',
		]);
	});
});
