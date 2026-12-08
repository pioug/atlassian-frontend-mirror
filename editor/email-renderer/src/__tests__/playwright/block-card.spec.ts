import { expect, test } from '@af/integration-testing';
import { blockCard, doc, p } from '@atlaskit/adf-utils/builders';

import { renderEmail } from './email-preview';

test.describe('block smart links in an email', () => {
	test('should show a block card as a link on its own line', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(p('Above the card'), blockCard({ url: 'https://example.com/block' })),
		);

		const card = email.getByRole('link', { name: 'https://example.com/block' });
		await expect(card).toHaveAttribute('href', 'https://example.com/block');
		const above = await email.getByText('Above the card').boundingBox();
		const cardBox = await email.getByText('https://example.com/block').boundingBox();
		expect(cardBox!.y).toBeGreaterThanOrEqual(above!.y + above!.height);
	});

	test('should not make a block card wider than 400px', async ({ page }) => {
		const email = await renderEmail(page, doc(blockCard({ url: 'https://example.com/block' })));

		const box = await email.locator('.csg-blockCard-headingUrl').boundingBox();
		expect(box!.width).toBeLessThanOrEqual(400);
	});
});
