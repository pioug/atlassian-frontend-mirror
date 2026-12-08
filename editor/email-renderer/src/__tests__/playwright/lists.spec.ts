import { expect, test } from '@af/integration-testing';
import { bulletList, doc, listItem, orderedList, p } from '@atlaskit/adf-utils/builders';

import { renderEmail } from './email-preview';

test.describe('lists in an email', () => {
	test('should expose a bullet list with its items', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(bulletList(listItem([p('Bullet one')]), listItem([p('Bullet two')]))),
		);

		await expect(email.getByRole('list')).toHaveCount(1);
		await expect(email.getByRole('listitem')).toHaveText(['Bullet one', 'Bullet two']);
	});

	test('should indent a nested list below its parent item', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(bulletList(listItem([p('Parent item'), bulletList(listItem([p('Nested item')]))]))),
		);

		const parent = email.getByRole('listitem').filter({ hasText: 'Parent item' });
		await expect(parent.getByRole('list').getByRole('listitem')).toHaveText('Nested item');

		const parentBox = await email.getByText('Parent item').boundingBox();
		const nestedBox = await email.getByText('Nested item').boundingBox();
		expect(nestedBox!.x).toBeGreaterThan(parentBox!.x);
		expect(nestedBox!.y).toBeGreaterThan(parentBox!.y);
	});

	test('should start an ordered list at the given number', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(orderedList({ order: 3 })(listItem([p('Third')]), listItem([p('Fourth')]))),
		);

		const list = email.getByRole('list');
		await expect(list).toHaveJSProperty('start', 3);
		await expect(list.getByRole('listitem')).toHaveText(['Third', 'Fourth']);
	});
});
