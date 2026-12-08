import { expect, test } from '@af/integration-testing';
import { doc, mention, p } from '@atlaskit/adf-utils/builders';

import { renderEmail } from './email-preview';

test.describe('mentions in an email', () => {
	test('should show the name of a mentioned person as one unit that does not wrap', async ({
		page,
	}) => {
		const email = await renderEmail(
			page,
			doc(p('Hello ', mention({ id: 'user-1', text: '@Jane Doe' }))),
		);

		const mentioned = email.getByText('@Jane Doe');
		await expect(mentioned).toHaveAttribute('data-user-id', 'user-1');
		await expect(mentioned).toHaveCSS('white-space', 'nowrap');
	});

	test('should show a mention of everyone as @all', async ({ page }) => {
		const email = await renderEmail(page, doc(p(mention({ id: 'all', text: '@everyone' }))));

		await expect(email.getByRole('paragraph')).toHaveText('@all');
	});

	test('should show @unknown for a mention with no name', async ({ page }) => {
		const email = await renderEmail(page, doc(p(mention({ id: 'user-2', text: '' }))));

		await expect(email.getByRole('paragraph')).toHaveText('@unknown');
	});
});
