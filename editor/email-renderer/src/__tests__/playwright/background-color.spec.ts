import { expect, test } from '@af/integration-testing';
import { backgroundColor, doc, p } from '@atlaskit/adf-utils/builders';

import { renderEmail } from './email-preview';

test.describe('background colours in an email', () => {
	test('should show highlighted text on its background colour', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(p(backgroundColor({ color: '#fedec8' })('highlighted'), ' default text')),
		);

		await expect(email.getByText('highlighted')).toHaveCSS(
			'background-color',
			'rgb(254, 222, 200)',
		);
	});
});
