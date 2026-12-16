import { expect, test, type Page } from '@af/integration-testing';

async function openPicker(page: Page, picker: string) {
	await page.visitExample<typeof import('../../../../../examples/999-editor-comment-in-modal')>(
		'editor',
		'editor-core',
		'editor-comment-in-modal',
		{ featureFlag: 'platform-dst-top-layer' },
	);
	await page.getByRole('button', { name: 'Open modal' }).click();
	const modal = page.getByRole('dialog', { name: 'Editor inside Modal' });
	const editor = modal.locator('.ProseMirror[contenteditable=true]');
	await editor.click();
	await page.keyboard.type(`/${picker}`);
	await modal
		.getByRole('option', { name: new RegExp(picker, 'iu') })
		.first()
		.click();
	return { modal, editor };
}

for (const { picker, field, value, result } of [
	{
		picker: 'date',
		field: ':popover-open input[name="datetextfield"]',
		value: '5/5/2030',
		result: /2030/u,
	},
	{
		picker: 'status',
		field: ':popover-open[role="dialog"][aria-label="Status editor"] input',
		value: 'Ready',
		result: /ready/iu,
	},
]) {
	test(`edit and dismiss the ${picker} picker inside a dialog`, async ({ page }) => {
		const { modal, editor } = await openPicker(page, picker);
		const input = modal.locator(field);
		await expect(input).toBeFocused();
		await input.fill(value);
		await input.press('Enter');
		await expect(input).toBeHidden();
		await expect(editor).toBeFocused();

		await editor.getByText(result).click();
		await input.click();
		await expect(input).toBeFocused();
		await input.press('Escape');
		await expect(input).toBeHidden();
		await expect(modal).toBeVisible();
		await expect(editor).toBeFocused();
	});

	test(`clicking outside the ${picker} picker keeps the dialog open`, async ({ page }) => {
		const { modal } = await openPicker(page, picker);
		const input = modal.locator(field);
		await expect(input).toBeFocused();
		await modal.getByRole('heading', { name: 'Editor inside Modal' }).click();
		await expect(input).toBeHidden();
		await expect(modal).toBeVisible();
	});
}

for (const picker of ['date', 'status']) {
	test(`Escape closes the legacy ${picker} picker`, async ({ page }) => {
		await page.visitExample<typeof import('../../../../../examples/999-editor-comment-in-modal')>(
			'editor',
			'editor-core',
			'editor-comment-in-modal',
			{ featureFlag: 'platform-dst-top-layer=false' },
		);
		const editor = page.locator('.ProseMirror[contenteditable=true]');
		await editor.click();
		await page.keyboard.type(`/${picker}`);
		await page
			.getByRole('option', { name: new RegExp(picker, 'iu') })
			.first()
			.click();
		const input = page.getByTestId('popup-wrapper').locator('input');
		await expect(input).toBeFocused();
		await input.press('Escape');
		await expect(input).toBeHidden();
		await expect(editor).toBeFocused();
	});
}
