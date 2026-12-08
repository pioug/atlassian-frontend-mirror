import { expect, test } from '@af/integration-testing';
import { date, doc, taskItem, taskList, text } from '@atlaskit/adf-utils/builders';

import { renderEmail } from './email-preview';

// 19 December 2018, 12:00 UTC
const timestamp = '1545220800000';

test.describe('dates in tasks in an email', () => {
	test('should show a past date in red in a task that is not done', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(
				taskList({ localId: 'list' })(
					taskItem({ localId: 'open', state: 'TODO' })(text('Overdue '), date({ timestamp })),
				),
			),
		);

		const lozenge = email.getByText('19 Dec 2018');
		await expect(lozenge).toHaveCSS('background-color', 'rgb(255, 235, 230)');
		await expect(lozenge).toHaveCSS('color', 'rgb(191, 38, 0)');
	});

	test('should not show a past date in red in a task that is done', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(
				taskList({ localId: 'list' })(
					taskItem({ localId: 'done', state: 'DONE' })(text('Finished '), date({ timestamp })),
				),
			),
		);

		await expect(email.getByText('19 Dec 2018')).toHaveCSS(
			'background-color',
			'rgb(223, 225, 230)',
		);
	});
});
