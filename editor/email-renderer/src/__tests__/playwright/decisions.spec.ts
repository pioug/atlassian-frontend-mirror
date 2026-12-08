import { expect, test } from '@af/integration-testing';
import { decisionItem, decisionList, doc, text } from '@atlaskit/adf-utils/builders';

import { renderEmail } from './email-preview';

test.describe('decisions in an email', () => {
	test('should show a decision with its icon', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(
				decisionList({ localId: 'decisions' })(
					decisionItem({ localId: 'decision', state: 'DECIDED' })(text('We decided')),
				),
			),
		);

		await expect(email.getByText('We decided')).toBeVisible();
		await expect(email.locator('.csg-decision-icon')).toBeVisible();
	});
});
