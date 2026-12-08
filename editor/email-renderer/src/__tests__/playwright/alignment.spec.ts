import { expect, test } from '@af/integration-testing';
import { alignment, doc, heading, p, text } from '@atlaskit/adf-utils/builders';

import { renderEmail } from './email-preview';

test.describe('alignment in an email', () => {
	test('should align a paragraph to the centre and to the end', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(
				alignment({ align: 'center' })(p('Centred text')),
				alignment({ align: 'end' })(p('End aligned text')),
			),
		);

		await expect(email.getByText('Centred text')).toHaveCSS('text-align', 'center');
		await expect(email.getByText('End aligned text')).toHaveCSS('text-align', 'right');
	});

	test('should align a heading to the centre', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(alignment({ align: 'center' })(heading({ level: 2 })(text('Centred heading')))),
		);

		await expect(email.getByRole('heading', { level: 2 })).toHaveCSS('text-align', 'center');
	});
});
