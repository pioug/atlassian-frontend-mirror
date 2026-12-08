import { expect, test } from '@af/integration-testing';
import { doc, p } from '@atlaskit/adf-utils/builders';

import { openEmailExample } from './email-preview';

test.describe('ADF to email example', () => {
	test('should show the email of the default document', async ({ page }) => {
		const email = await openEmailExample(page);

		await expect(
			email.getByRole('heading', { level: 1, name: 'Heading 1', exact: true }),
		).toBeVisible();
	});

	test('should serialize the document again when the ADF input changes', async ({ page }) => {
		const email = await openEmailExample(page);

		await page.locator('#renderer-value-input').fill(JSON.stringify(doc(p('Changed input'))));

		await expect(email.getByText('Changed input')).toBeVisible();
		await expect(email.getByRole('heading')).toHaveCount(0);
	});

	test('should remove the email when the ADF input is not valid JSON', async ({ page }) => {
		await openEmailExample(page);

		await page.locator('#renderer-value-input').fill('{ not json');

		await expect(page.getByTitle('Email HTML Preview')).toHaveCount(0);
	});
});
