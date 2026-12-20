import { expect, test } from '@af/integration-testing';
import { doc, heading, text } from '@atlaskit/adf-utils/builders';

import { renderEmail } from './email-preview';

const levels = [1, 2, 3, 4, 5, 6] as const;
const fontSizes = ['29px', '24px', '20px', '16px', '14px', '12px'];

test.describe('headings in an email', () => {
	test('should expose each heading with its level', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(...levels.map((level) => heading({ level })(text(`Heading level ${level}`)))),
		);

		for (const level of levels) {
			await expect(email.getByRole('heading', { level })).toHaveText(`Heading level ${level}`);
		}
	});

	test('should make each heading level smaller than the level above it', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(...levels.map((level) => heading({ level })(text(`Heading level ${level}`)))),
		);

		for (const level of levels) {
			await expect(email.getByRole('heading', { level })).toHaveCSS(
				'font-size',
				// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
				fontSizes[level - 1],
			);
		}
	});

	test('should show a level 6 heading in uppercase', async ({ page }) => {
		const email = await renderEmail(page, doc(heading({ level: 6 })(text('Small heading'))));

		await expect(email.getByRole('heading', { level: 6 })).toHaveCSS('text-transform', 'uppercase');
	});
});
