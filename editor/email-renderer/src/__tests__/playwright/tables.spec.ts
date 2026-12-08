import { expect, test } from '@af/integration-testing';
import { doc, p, table, tableCell, tableHeader, tableRow } from '@atlaskit/adf-utils/builders';

import { renderEmail } from './email-preview';

test.describe('tables in an email', () => {
	test('should expose the header cells and the data cells of a table', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(
				table(
					tableRow([tableHeader()(p('Name')), tableHeader()(p('Role'))]),
					tableRow([tableCell()(p('Ada')), tableCell()(p('Engineer'))]),
				),
			),
		);

		const grid = email.getByRole('table');
		await expect(grid.getByRole('row')).toHaveCount(2);
		await expect(grid.getByRole('columnheader')).toHaveText(['Name', 'Role']);
		await expect(grid.getByRole('cell')).toHaveText(['Ada', 'Engineer']);
	});

	test('should show header cells in bold on a grey background', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(table(tableRow([tableHeader()(p('Name'))]), tableRow([tableCell()(p('Ada'))]))),
		);

		const header = email.getByRole('columnheader', { name: 'Name' });
		await expect(header).toHaveCSS('font-weight', '700');
		await expect(header).toHaveCSS('background-color', 'rgb(244, 245, 247)');
		await expect(email.getByRole('cell', { name: 'Ada' })).toHaveCSS(
			'background-color',
			'rgb(255, 255, 255)',
		);
	});
});
