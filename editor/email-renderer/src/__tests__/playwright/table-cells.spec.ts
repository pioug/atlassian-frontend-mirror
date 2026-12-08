import { expect, test } from '@af/integration-testing';
import { doc, p, table, tableCell, tableRow } from '@atlaskit/adf-utils/builders';

import { renderEmail } from './email-preview';

test.describe('table cells in an email', () => {
	test('should show a cell on its background colour', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(table(tableRow([tableCell({ background: '#deebff' })(p('Blue cell'))]))),
		);

		await expect(email.getByRole('cell', { name: 'Blue cell' })).toHaveCSS(
			'background-color',
			'rgb(222, 235, 255)',
		);
	});

	test('should make a merged cell as wide as the columns it spans', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(
				table(
					tableRow([tableCell()(p('Left')), tableCell()(p('Right'))]),
					tableRow([tableCell({ colspan: 2 })(p('Merged cell'))]),
				),
			),
		);

		const left = await email.getByRole('cell', { name: 'Left' }).boundingBox();
		const right = await email.getByRole('cell', { name: 'Right' }).boundingBox();
		const merged = await email.getByRole('cell', { name: 'Merged cell' }).boundingBox();
		expect(merged!.width).toBeCloseTo(left!.width + right!.width, 0);
	});

	test('should add a number column of 42px when the table has row numbers', async ({ page }) => {
		const email = await renderEmail(page, {
			type: 'doc',
			version: 1,
			content: [
				{
					...table(tableRow([tableCell()(p('Numbered row'))])),
					attrs: { isNumberColumnEnabled: true },
				},
			],
		});

		const cells = email.getByRole('cell');
		await expect(cells).toHaveCount(2);
		await expect(cells.first()).toHaveWidth(42);
		await expect(cells.last()).toHaveText('Numbered row');
	});
});
