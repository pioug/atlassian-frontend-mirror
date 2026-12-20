import { expect, test, type Page } from '@af/integration-testing';

const contexts = {
	outside: async (page: Page) => page.locator('body'),
	inside: async (page: Page) => {
		await page.getByRole('button', { name: 'Open modal' }).click();
		return page.getByRole('dialog');
	},
};

for (const [context, openEditor] of Object.entries(contexts)) {
	for (const [trigger, query, result, insertedNode] of [
		['/', 'code', 'Code snippet', '[data-testid="code-block--code"]'],
		['@', 'Carolyn', '@Carolyn', '[data-mention-id]'],
		[':', 'grinning', ':grinning:', '[data-emoji-short-name]'],
	]) {
		test(`selects and dismisses ${trigger} suggestions ${context} a dialog`, async ({ page }) => {
			await page.visitExample<typeof import('../../../../../examples/999-editor-comment-in-modal')>(
				'editor',
				'editor-core',
				'editor-comment-in-modal',
				{ featureFlag: 'platform-dst-top-layer' },
			);
			const scope = await openEditor(page);
			await expect(scope.getByRole('button', { name: 'Mention @' })).toBeEnabled();
			await expect(scope.getByRole('button', { name: 'Emoji :' })).toBeEnabled();
			const editor = scope.locator('.ProseMirror[contenteditable=true]');
			const list = scope.locator(':popover-open').getByRole('listbox');
			const search = async () => {
				// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
				await page.keyboard.type(trigger);
				await expect(editor.getByRole('combobox')).toBeFocused();
				await expect(list.getByRole('option').first()).toBeVisible();
				// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
				await page.keyboard.type(query);
				// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
				await expect(list.getByText(result, { exact: true }).first()).toBeVisible();
			};
			await editor.click();
			await search();
			await page.keyboard.press('Escape');
			await expect(list).toBeHidden();
			await expect(editor).toBeFocused();
			await page.keyboard.press('ControlOrMeta+a');
			await page.keyboard.press('Backspace');
			await search();
			await page.keyboard.press('Enter');
			await expect(list).toBeHidden();
			// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
			await expect(editor.locator(insertedNode).first()).toBeVisible();
		});
	}
}

test('opens the registered slash menu on the first slash inside a dialog and restores editing on Escape', async ({
	page,
}) => {
	await page.visitExample<typeof import('../../../../../examples/999-editor-comment-in-modal')>(
		'editor',
		'editor-core',
		'editor-comment-in-modal',
		{
			featureFlag: 'platform-dst-top-layer',
			platformExperimentOverrides: JSON.stringify({
				platform_editor_slash_command: { isEnabled: true },
			}),
		},
	);
	const dialog = await contexts.inside(page);
	const editor = dialog.getByRole('textbox', { name: /Main content area/u });
	await editor.click();
	await page.keyboard.type('/');

	const menu = dialog.locator(':popover-open').getByTestId('registered-type-ahead-menu');
	await menu.getByRole('option').first().click({ trial: true });
	await page.keyboard.press('Escape');

	await expect(menu).toBeHidden();
	await expect(dialog).toBeVisible();
	await expect(editor).toBeFocused();
});

for (const key of ['Escape', 'Enter']) {
	test(`hides the ordinary slash menu before its anchor disappears on ${key}`, async ({ page }) => {
		await page.visitExample<typeof import('../../../../../examples/999-editor-comment-in-modal')>(
			'editor',
			'editor-core',
			'editor-comment-in-modal',
			{
				featureFlag: 'platform-dst-top-layer',
				platformExperimentOverrides: JSON.stringify({
					platform_editor_slash_command: { isEnabled: false },
				}),
			},
		);
		const dialog = await contexts.inside(page);
		const editor = dialog.getByRole('textbox', { name: /Main content area/u });
		await editor.click();
		await page.keyboard.type('/');
		const popup = dialog.locator(':popover-open').filter({ has: page.getByRole('listbox') });
		await expect(popup.getByRole('option').first()).toBeVisible();
		await page.keyboard.type('code');
		await expect(popup.getByRole('option', { name: 'Code snippet' })).toBeVisible();

		const teardown = await popup.evaluateHandle((host) => {
			const anchor = document.activeElement?.closest('[data-type-ahead-query]');
			if (!anchor) {
				throw new Error('Expected focus inside the typeahead decoration');
			}
			return {
				visibleAfterRemoval: new Promise<boolean>((resolve) => {
					const observer = new MutationObserver(() => {
						if (!anchor.isConnected) {
							observer.disconnect();
							resolve(host.getClientRects().length > 0);
						}
					});
					observer.observe(document.body, { childList: true, subtree: true });
				}),
			};
		});
		await page.keyboard.press(key);
		expect(await teardown.evaluate(({ visibleAfterRemoval }) => visibleAfterRemoval)).toBe(false);
	});
}
