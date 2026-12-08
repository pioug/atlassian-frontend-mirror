import { expect, test } from '@af/integration-testing';
import { doc, p, status } from '@atlaskit/adf-utils/builders';

import { renderEmail } from './email-preview';

test.describe('status lozenges in an email', () => {
	test('should show the status text in bold uppercase', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(p(status({ text: 'In review', color: 'blue', localId: 'status' }))),
		);

		const lozenge = email.getByText('In review');
		await expect(lozenge).toHaveCSS('text-transform', 'uppercase');
		await expect(lozenge).toHaveCSS('font-weight', '700');
	});

	test('should keep a status in the line of its paragraph', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(p('Before ', status({ text: 'In review', color: 'blue', localId: 'status' }), ' after')),
		);

		// One line is 24px high. A status that broke the line would make the paragraph higher.
		const paragraph = await email.getByRole('paragraph').boundingBox();
		expect(paragraph!.height).toBeLessThan(48);
	});
});
