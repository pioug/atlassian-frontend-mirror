import { expect, test } from '@af/integration-testing';
import { doc, emoji, p } from '@atlaskit/adf-utils/builders';

import { renderEmail } from './email-preview';

test.describe('emoji in an email', () => {
	test('should show the character of a standard emoji', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(p('Done ', emoji({ shortName: ':grin:', id: '1f601', text: '😁' }))),
		);

		await expect(email.getByRole('paragraph')).toHaveText('Done 😁');
	});

	test('should show the short name of an emoji that has no character', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(p('Done ', emoji({ shortName: ':custom:', id: 'custom-1' }))),
		);

		await expect(email.getByRole('paragraph')).toHaveText('Done :custom:');
	});
});
