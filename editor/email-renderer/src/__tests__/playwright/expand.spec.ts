import { expect, test } from '@af/integration-testing';
import { doc, expand, p } from '@atlaskit/adf-utils/builders';

import { renderEmail } from './email-preview';

test.describe('expands in an email', () => {
	test('should show the title and the content of an expand at the same time', async ({ page }) => {
		const email = await renderEmail(page, doc(expand({ title: 'Details' })(p('Expand body'))));

		const title = email.getByText('Details');
		const body = email.getByText('Expand body');
		await expect(title).toBeVisible();
		await expect(body).toBeVisible();
		const titleBox = await title.boundingBox();
		const bodyBox = await body.boundingBox();
		expect(bodyBox!.y).toBeGreaterThanOrEqual(titleBox!.y + titleBox!.height);
	});

	test('should show a default title for an expand that has no title', async ({ page }) => {
		const email = await renderEmail(page, doc(expand({ title: '' })(p('Untitled body'))));

		await expect(email.getByText('Click here to expand...')).toBeVisible();
		await expect(email.getByText('Untitled body')).toBeVisible();
	});
});
