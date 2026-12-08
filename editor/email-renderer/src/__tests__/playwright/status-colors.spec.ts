import { expect, test } from '@af/integration-testing';

import { renderEmail } from './email-preview';

const colors = {
	blue: { background: 'rgb(222, 235, 255)', text: 'rgb(7, 71, 166)' },
	red: { background: 'rgb(255, 235, 230)', text: 'rgb(191, 38, 0)' },
	yellow: { background: 'rgb(255, 240, 179)', text: 'rgb(23, 43, 77)' },
	green: { background: 'rgb(227, 252, 239)', text: 'rgb(0, 102, 68)' },
	purple: { background: 'rgb(234, 230, 255)', text: 'rgb(64, 50, 148)' },
	neutral: { background: 'rgb(223, 225, 230)', text: 'rgb(66, 82, 110)' },
} as const;

test.describe('status colours in an email', () => {
	for (const [color, expected] of Object.entries(colors)) {
		test(`should show a ${color} status in its colours`, async ({ page }) => {
			const email = await renderEmail(page, {
				type: 'doc',
				version: 1,
				content: [
					{
						type: 'paragraph',
						content: [{ type: 'status', attrs: { text: 'In review', color, localId: 'status' } }],
					},
				],
			});

			const lozenge = email.getByText('In review');
			await expect(lozenge).toHaveCSS('background-color', expected.background);
			await expect(lozenge).toHaveCSS('color', expected.text);
		});
	}
});
