import { expect, test } from '@af/integration-testing';
import { blockQuote, doc, p } from '@atlaskit/adf-utils/builders';

import { renderEmail } from './email-preview';

test.describe('block quotes in an email', () => {
	test('should expose a block quote with a line on its left side', async ({ page }) => {
		const email = await renderEmail(page, doc(blockQuote(p('Quoted text'))));

		const quote = email.getByRole('blockquote');
		await expect(quote).toHaveText('Quoted text');
		await expect(quote).toHaveCSS('border-left-width', '2px');
		await expect(quote).toHaveCSS('border-left-style', 'solid');
	});
});
