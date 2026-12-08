import { expect, test } from '@af/integration-testing';
import { code, doc, p, subsup } from '@atlaskit/adf-utils/builders';

import { renderEmail } from './email-preview';

test.describe('inline code, subscript and superscript in an email', () => {
	test('should show inline code on a grey background', async ({ page }) => {
		const email = await renderEmail(page, doc(p('Run ', code('yarn test'))));

		const inlineCode = email.getByRole('code');
		await expect(inlineCode).toHaveText('yarn test');
		await expect(inlineCode).toHaveCSS('background-color', 'rgb(244, 245, 247)');
	});

	test('should lower subscript text and raise superscript text', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(p('H', subsup({ type: 'sub' })('2'), 'O x', subsup({ type: 'sup' })('3'))),
		);

		await expect(email.getByRole('subscript')).toHaveText('2');
		await expect(email.getByRole('superscript')).toHaveText('3');
	});
});
