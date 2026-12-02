import { expect, test } from './fixtures';

test.describe('React UFO pending presses', () => {
	test.use({
		examplePage: 'pending-press',
	} satisfies {
		examplePage: 'pending-press';
		__exampleDependency?: typeof import('../../examples/42-pending-press.tsx');
	});

	test('keeps the trace that was active during the native click listener', async ({
		page,
		waitForReactUFOInteractionPayload,
	}) => {
		await page.getByRole('button', { name: 'Open popup' }).click();
		await expect(page.getByRole('status')).toHaveText('Confirmed the native listener trace');
		const payload = await waitForReactUFOInteractionPayload();
		expect(payload?.attributes.properties).toMatchObject({
			'experience:name': 'inner-press',
			interactionMetrics: { type: 'press' },
		});
	});

	test('confirms a nested button press when the nested button stops propagation', async ({
		page,
		waitForReactUFOInteractionPayload,
	}) => {
		const outerButton = page.getByRole('button', { name: 'Outer button', exact: true });
		await outerButton.getByRole('button', { name: 'Nested button', exact: true }).click();
		await expect(page.getByRole('status')).toHaveText(
			'Nested button confirmed the press and stopped propagation',
		);
		const payload = await waitForReactUFOInteractionPayload();
		expect(payload?.attributes.properties['experience:name']).toBe('inner-press');
	});

	test('discards a press when an uninstrumented child stops the click', async ({ page }) => {
		await page.getByRole('button', { name: 'Stop propagation' }).click();
		await expect(page.getByRole('status')).toHaveText('Discarded the pending press');
	});
});
