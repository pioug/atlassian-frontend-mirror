import { expect, test } from '@af/integration-testing';
import { doc, heading, link, p, strong } from '@atlaskit/adf-utils/builders';

import { renderEmail } from './email-preview';

test.describe('links with other marks in an email', () => {
	test('should keep other marks on a link', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(p(strong(link({ href: 'https://example.com/bold' })('Bold link')))),
		);

		await expect(email.getByRole('link', { name: 'Bold link' })).toHaveCSS('font-weight', '700');
	});

	test('should keep a link in a heading', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(heading({ level: 2 })(link({ href: 'https://example.com/heading' })('Heading link'))),
		);

		await expect(
			email.getByRole('heading', { level: 2 }).getByRole('link', { name: 'Heading link' }),
		).toHaveAttribute('href', 'https://example.com/heading');
	});
});
