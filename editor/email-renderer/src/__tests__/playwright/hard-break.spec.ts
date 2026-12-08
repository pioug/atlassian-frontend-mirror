import { expect, test } from '@af/integration-testing';
import { doc, hardBreak, p } from '@atlaskit/adf-utils/builders';

import { renderEmail } from './email-preview';

test.describe('hard breaks in an email', () => {
	test('should start a new line at a hard break', async ({ page }) => {
		const email = await renderEmail(page, doc(p('Line one', hardBreak(), 'Line two')));

		const paragraph = email.getByRole('paragraph');
		await expect(paragraph).toHaveText('Line oneLine two');
		await expect(paragraph.locator('br')).toHaveCount(1);
		// One line is 24px high. The padding of the paragraph adds 7px.
		await expect(paragraph).toHaveHeight(55);
	});
});
