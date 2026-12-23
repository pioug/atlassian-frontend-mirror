import { expect, test, type Page } from '@af/integration-testing';

async function openElementBrowser(page: Page, registered: boolean) {
	await page.visitExample<typeof import('../../../../../examples/999-editor-comment-in-modal')>(
		'editor',
		'editor-core',
		'editor-comment-in-modal',
		{
			featureFlag: 'platform-dst-top-layer',
			platformExperimentOverrides: JSON.stringify({
				platform_editor_slash_command: { isEnabled: registered },
			}),
		},
	);
	await page.getByRole('button', { name: 'Open with Insert menu' }).click();
	const dialog = page.getByRole('dialog', { name: 'Editor inside Modal' });
	const editor = dialog.getByRole('textbox', { name: /Main content area/u });
	await editor.click();
	const trigger = dialog.getByRole('button', { name: 'Insert elements', exact: true });
	await trigger.click();
	const menu = dialog.getByTestId('popup-wrapper');
	await menu.getByRole(registered ? 'option' : 'button', { name: 'View all elements' }).click();
	const browser = page.getByTestId(
		registered ? 'registry-element-browser-modal' : 'element-browser-modal-dialog',
	);
	await expect(menu).toBeHidden();
	const search = browser.getByRole(registered ? 'textbox' : 'combobox');
	if (registered) {
		await expect(search).toBeFocused();
	} else {
		await expect(browser.locator(':scope:modal:focus-within')).toBeVisible();
	}
	return { dialog, editor, browser, search };
}

function testInsertMenu(registered: boolean) {
	test('Escape closes the element browser and returns focus to the editor', async ({ page }) => {
		const { dialog, editor, browser } = await openElementBrowser(page, registered);
		await page.keyboard.press('Escape');
		await expect(browser).toBeHidden();
		await expect(editor).toBeFocused();
		await expect(dialog).toBeVisible();
	});

	test('inserts an element from the browser into the editor inside the dialog', async ({
		page,
	}) => {
		const { dialog, editor, browser, search } = await openElementBrowser(page, registered);
		await search.fill('Code snippet');
		await browser
			.getByRole(registered ? 'option' : 'button', { name: 'Code snippet', exact: true })
			.click();
		await browser.getByRole('button', { name: 'Insert', exact: true }).click();
		await expect(editor.getByTestId('code-block--code')).toBeVisible();
		await expect(browser).toBeHidden();
		await expect(editor).toBeFocused();
		await expect(dialog).toBeVisible();
	});
}

test.describe('Registered Insert menu', () => {
	testInsertMenu(true);
});

test.describe('Legacy Insert menu', () => {
	testInsertMenu(false);
});

test.describe('Insert menu in a short viewport', () => {
	test.use({ viewport: { width: 1280, height: 480 } });

	for (const registered of [true, false]) {
		test(`keeps the footer visible and list scrollable with the ${registered ? 'registered' : 'legacy'} menu`, async ({
			page,
		}) => {
			await page.visitExample<typeof import('../../../../../examples/999-editor-comment-in-modal')>(
				'editor',
				'editor-core',
				'editor-comment-in-modal',
				{
					featureFlag: 'platform-dst-top-layer',
					platformExperimentOverrides: JSON.stringify({
						platform_editor_slash_command: { isEnabled: registered },
					}),
				},
			);
			await page.getByRole('button', { name: 'Open with Insert menu' }).click();
			const dialog = page.getByRole('dialog', { name: 'Editor inside Modal' });
			await dialog.getByRole('textbox', { name: /Main content area/u }).click();
			await dialog.getByRole('button', { name: 'Insert elements', exact: true }).click();
			const menu = dialog.getByTestId('popup-wrapper');
			const footer = menu.getByRole(registered ? 'option' : 'button', {
				name: 'View all elements',
			});
			await expect(footer).toBeVisible();
			const footerBounds = await footer.boundingBox();
			expect(footerBounds).not.toBeNull();
			expect(footerBounds!.y).toBeGreaterThanOrEqual(0);
			expect(footerBounds!.y + footerBounds!.height).toBeLessThanOrEqual(480);
			const item = menu.getByText('Code snippet', { exact: true });
			await item.hover();
			await page.mouse.wheel(0, 160);
			await expect(footer).toBeInViewport();
			await footer.click();
			await expect(
				page.getByTestId(
					registered ? 'registry-element-browser-modal' : 'element-browser-modal-dialog',
				),
			).toBeVisible();
			await expect(menu).toBeHidden();
		});
	}
});
