import { expect, test } from '@af/integration-testing';
import { doc, p, textColor } from '@atlaskit/adf-utils/builders';

import { renderEmail } from './email-preview';

test.describe('text colours in an email', () => {
	test('should show text in its text colour', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(p(textColor({ color: '#ff5630' })('red text'), ' default text')),
		);

		await expect(email.getByText('red text')).toHaveCSS('color', 'rgb(255, 86, 48)');
	});

	test('should not colour the text around a coloured word', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(p('before ', textColor({ color: '#ff5630' })('red'), ' after')),
		);

		const paragraph = email.getByRole('paragraph');
		await expect(paragraph).toHaveText('before red after');
		await expect(paragraph).not.toHaveCSS('color', 'rgb(255, 86, 48)');
	});
});
