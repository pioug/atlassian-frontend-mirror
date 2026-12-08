import { expect, test } from '@af/integration-testing';
import { doc, p, rule } from '@atlaskit/adf-utils/builders';

import { renderEmail } from './email-preview';

test.describe('rules in an email', () => {
	test('should show a rule as a separator between two paragraphs', async ({ page }) => {
		const email = await renderEmail(page, doc(p('Above the rule'), rule(), p('Below the rule')));

		const separator = email.getByRole('separator');
		await expect(separator).toBeVisible();
		const above = await email.getByText('Above the rule').boundingBox();
		const below = await email.getByText('Below the rule').boundingBox();
		const line = await separator.boundingBox();
		expect(line!.y).toBeGreaterThanOrEqual(above!.y + above!.height);
		expect(below!.y).toBeGreaterThanOrEqual(line!.y + line!.height);
	});
});
