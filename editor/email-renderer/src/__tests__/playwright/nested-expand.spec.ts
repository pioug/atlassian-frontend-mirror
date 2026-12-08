import { expect, test } from '@af/integration-testing';
import { doc, expand, nestedExpand, p } from '@atlaskit/adf-utils/builders';

import { renderEmail } from './email-preview';

test.describe('nested expands in an email', () => {
	test('should show a nested expand in the content of its parent', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(
				expand({ title: 'Outer' })(
					p('Outer body'),
					nestedExpand({ title: 'Inner' })(p('Inner body')),
				),
			),
		);

		const outer = email.locator('.csg-expand').first();
		const inner = outer.locator('.csg-expand');
		await expect(inner).toContainText('Inner');
		await expect(inner).toContainText('Inner body');

		const outerBox = await outer.boundingBox();
		const innerBox = await inner.boundingBox();
		expect(innerBox!.x).toBeGreaterThan(outerBox!.x);
		expect(innerBox!.x + innerBox!.width).toBeLessThanOrEqual(outerBox!.x + outerBox!.width);
	});
});
