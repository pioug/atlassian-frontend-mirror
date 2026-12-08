import { expect, test } from '@af/integration-testing';
import { date, doc, p } from '@atlaskit/adf-utils/builders';

import { renderEmail } from './email-preview';

// 19 December 2018, 12:00 UTC
const timestamp = '1545220800000';

test.describe('dates in an email', () => {
	test('should show a date as day, month and year on a grey background', async ({ page }) => {
		const email = await renderEmail(page, doc(p('Due ', date({ timestamp }))));

		const lozenge = email.getByText('19 Dec 2018');
		await expect(lozenge).toBeVisible();
		await expect(lozenge).toHaveCSS('background-color', 'rgb(223, 225, 230)');
	});
});
