import { expect, test } from '@af/integration-testing';
import { doc, taskItem, taskList, text } from '@atlaskit/adf-utils/builders';

import { renderEmail } from './email-preview';

test.describe('tasks in an email', () => {
	test('should show each task with an icon to the left of its text', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(
				taskList({ localId: 'list' })(
					taskItem({ localId: 'open', state: 'TODO' })(text('Open task')),
					taskItem({ localId: 'done', state: 'DONE' })(text('Done task')),
				),
			),
		);

		const icons = email.locator('.csg-taskItem-img');
		await expect(icons).toHaveCount(2);
		for (const [index, label] of ['Open task', 'Done task'].entries()) {
			const icon = await icons.nth(index).boundingBox();
			const textBox = await email.getByText(label).boundingBox();
			expect(icon!.width).toBe(16);
			expect(icon!.x + icon!.width).toBeLessThanOrEqual(textBox!.x);
		}
	});

	test('should use different icons for an open task and a done task', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(
				taskList({ localId: 'list' })(
					taskItem({ localId: 'open', state: 'TODO' })(text('Open task')),
					taskItem({ localId: 'done', state: 'DONE' })(text('Done task')),
				),
			),
		);

		const icons = email.locator('.csg-taskItem-img');
		await expect(icons).toHaveCount(2);
		const [open, done] = await icons.evaluateAll((images: HTMLImageElement[]) =>
			images.map((image) => ({ src: image.src, loaded: image.naturalWidth > 0 })),
		);
		// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
		expect(open.loaded).toBe(true);
		// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
		expect(done.loaded).toBe(true);
		// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
		expect(open.src).not.toBe(done.src);
	});

	test('should indent a nested task list', async ({ page }) => {
		const email = await renderEmail(
			page,
			doc(
				taskList({ localId: 'list' })(
					taskItem({ localId: 'parent', state: 'TODO' })(text('Parent task')),
					taskList({ localId: 'nested' })(
						taskItem({ localId: 'child', state: 'TODO' })(text('Nested task')),
					),
				),
			),
		);

		const parent = await email.getByText('Parent task').boundingBox();
		const nested = await email.getByText('Nested task').boundingBox();
		expect(nested!.x).toBeGreaterThan(parent!.x);
	});
});
