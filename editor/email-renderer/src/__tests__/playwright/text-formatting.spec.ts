import { expect, test } from '@af/integration-testing';
import { doc, em, p, strike, strong, underline } from '@atlaskit/adf-utils/builders';

import { renderEmail } from './email-preview';

test.describe('text formatting in an email', () => {
	test('should show strong text in bold and emphasised text in italics', async ({ page }) => {
		const email = await renderEmail(page, doc(p(strong('bold'), ' ', em('italic'))));

		await expect(email.getByText('bold', { exact: true })).toHaveCSS('font-weight', '700');
		await expect(email.getByText('italic', { exact: true })).toHaveCSS('font-style', 'italic');
	});

	test('should apply two marks to the same text', async ({ page }) => {
		const email = await renderEmail(page, doc(p(strong(em('bold italic')))));

		const text = email.getByText('bold italic', { exact: true });
		await expect(text).toHaveCSS('font-weight', '700');
		await expect(text).toHaveCSS('font-style', 'italic');
	});

	test('should draw a line under underlined text and through struck text', async ({ page }) => {
		const email = await renderEmail(page, doc(p(underline('underlined'), ' ', strike('struck'))));

		await expect(email.getByText('underlined')).toHaveCSS('text-decoration-line', 'underline');
		await expect(email.getByText('struck')).toHaveCSS('text-decoration-line', 'line-through');
	});
});
