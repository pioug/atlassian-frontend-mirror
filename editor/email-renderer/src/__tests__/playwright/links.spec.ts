import { expect, test } from '@af/integration-testing';
import { doc, link, p } from '@atlaskit/adf-utils/builders';

import { renderEmail } from './email-preview';

test.describe('links in an email', () => {
	test('should expose a link with its text and its address', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(p('Go to ', link({ href: 'https://www.atlassian.com/' })('Atlassian'))),
		);

		await expect(email.getByRole('link', { name: 'Atlassian' })).toHaveAttribute(
			'href',
			'https://www.atlassian.com/',
		);
	});

	test('should show a link in blue with no underline', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(p(link({ href: 'https://www.atlassian.com/' })('Atlassian'))),
		);

		const anchor = email.getByRole('link', { name: 'Atlassian' });
		await expect(anchor).toHaveCSS('color', 'rgb(0, 82, 204)');
		await expect(anchor).toHaveCSS('text-decoration-line', 'none');
	});
});
