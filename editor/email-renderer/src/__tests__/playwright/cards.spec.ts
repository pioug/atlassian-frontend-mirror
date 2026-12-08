import { expect, test } from '@af/integration-testing';
import { doc, inlineCard, p } from '@atlaskit/adf-utils/builders';

import { renderEmail } from './email-preview';

test.describe('inline and embed smart links in an email', () => {
	test('should show an inline card as a link with its address as the text', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(p('See ', inlineCard({ url: 'https://example.com/inline' }))),
		);

		const card = email.getByRole('link', { name: 'https://example.com/inline' });
		await expect(card).toHaveAttribute('href', 'https://example.com/inline');
		// One line is 24px high. A card that broke the line would make the paragraph higher.
		const paragraph = await email.getByRole('paragraph').boundingBox();
		expect(paragraph!.height).toBeLessThan(48);
	});

	test('should show an embed card as a link', async ({ page }) => {
		const email = await renderEmail(page, {
			type: 'doc',
			version: 1,
			content: [
				{ type: 'embedCard', attrs: { url: 'https://example.com/embed', layout: 'center' } },
			],
		});

		await expect(email.getByRole('link', { name: 'https://example.com/embed' })).toHaveAttribute(
			'href',
			'https://example.com/embed',
		);
	});
});
