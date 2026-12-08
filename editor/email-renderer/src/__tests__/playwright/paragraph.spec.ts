import { expect, test } from '@af/integration-testing';
import { doc, p } from '@atlaskit/adf-utils/builders';

import { renderEmail } from './email-preview';

test.describe('paragraphs in an email', () => {
	test('should show each paragraph as its own block', async ({ page }) => {
		const email = await renderEmail(page, doc(p('First paragraph'), p('Second paragraph')));

		const paragraphs = email.getByRole('paragraph');
		await expect(paragraphs).toHaveText(['First paragraph', 'Second paragraph']);

		const first = await paragraphs.nth(0).boundingBox();
		const second = await paragraphs.nth(1).boundingBox();
		expect(second!.y).toBeGreaterThanOrEqual(first!.y + first!.height);
	});

	test('should keep the height of an empty paragraph', async ({ page }) => {
		const email = await renderEmail(page, doc(p('Above'), p(), p('Below')));

		const paragraphs = email.getByRole('paragraph');
		await expect(paragraphs).toHaveCount(3);
		await expect(paragraphs.nth(1)).toHaveHeight(31);
	});
});
