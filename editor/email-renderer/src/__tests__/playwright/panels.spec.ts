import { expect, test } from '@af/integration-testing';
import { p } from '@atlaskit/adf-utils/builders';

import { renderEmail } from './email-preview';

const panelDoc = (panelType: string) => ({
	type: 'doc',
	version: 1,
	content: [{ type: 'panel', attrs: { panelType }, content: [p('Panel text')] }],
});

const backgrounds = {
	info: 'rgb(222, 235, 255)',
	note: 'rgb(234, 230, 255)',
	success: 'rgb(227, 252, 239)',
	warning: 'rgb(255, 250, 230)',
	error: 'rgb(255, 235, 230)',
} as const;

test.describe('panels in an email', () => {
	for (const [panelType, background] of Object.entries(backgrounds)) {
		test(`should show the ${panelType} panel on its background colour`, async ({ page }) => {
			const email = await renderEmail(page, panelDoc(panelType));

			await expect(email.locator(`.csg-panel-type-${panelType}`)).toHaveCSS(
				'background-color',
				background,
			);
		});
	}

	test('should show the panel icon to the left of the panel text', async ({ page }) => {
		const email = await renderEmail(page, panelDoc('info'));

		const icon = email.locator('.csg-panel-icon');
		await expect(icon).toBeVisible();
		const iconBox = await icon.boundingBox();
		const textBox = await email.getByText('Panel text').boundingBox();
		expect(iconBox!.width).toBe(16);
		expect(iconBox!.x + iconBox!.width).toBeLessThanOrEqual(textBox!.x);
	});
});
