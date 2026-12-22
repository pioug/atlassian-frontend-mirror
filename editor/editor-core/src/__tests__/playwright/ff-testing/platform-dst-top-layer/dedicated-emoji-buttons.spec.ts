import { expect, test, type Page } from '@af/integration-testing';

async function setup(page: Page, trigger: 'toolbar' | 'panel') {
	await page.visitExample<typeof import('../../../../../examples/999-editor-comment-in-modal')>(
		'editor',
		'editor-core',
		'editor-comment-in-modal',
		{ featureFlag: 'platform-dst-top-layer' },
	);
	await page.getByRole('button', { name: 'Open with new toolbar' }).click();
	const modal = page.getByRole('dialog', { name: 'Editor inside Modal' });
	const editor = modal.locator('.ProseMirror[contenteditable=true]');
	if (trigger === 'panel') {
		await editor.click();
		await page.keyboard.type('/info');
		await modal.getByRole('option', { name: /info/iu }).first().click();
		await page.keyboard.type('Panel');
	}

	const button = modal.getByRole('button', {
		name: trigger === 'panel' ? 'Add emoji' : /^Emoji/iu,
	});
	return { button, editor, modal };
}

for (const trigger of ['toolbar', 'panel'] as const) {
	test(`dedicated ${trigger} emoji button opens one dialog and restores focus on Escape`, async ({
		page,
	}) => {
		const { button, editor, modal } = await setup(page, trigger);
		const picker = modal.getByRole('dialog', { name: 'Emoji picker' });
		const search = picker.getByRole('searchbox');
		await expect(button).toBeEnabled();
		await button.press('Enter');
		await expect(search).toBeVisible();
		await expect(picker).toHaveCount(1);
		await expect(picker.getByRole('dialog')).toHaveCount(0);
		await page.keyboard.press('Tab');
		await expect(picker.locator(':focus')).toHaveCount(1);
		// Tab order varies by browser. Move off the category and let its tooltip close
		// so the picker owns the next Escape.
		await search.focus();
		await expect(page.locator('[role="tooltip"]:popover-open')).toHaveCount(0);
		await page.keyboard.press('Escape');
		await expect(picker).toBeHidden();
		await expect(button).toBeFocused();

		await button.click();
		await search.fill('grinning');
		await picker
			.getByRole('button', { name: 'Change emoji, currently grinning face', exact: true })
			.click();
		await expect(picker).toBeHidden();
		await expect(
			editor.locator(
				trigger === 'panel'
					? '[data-panel-icon=":grinning:"]'
					: '[data-emoji-short-name=":grinning:"]',
			),
		).toHaveCount(1);
	});
}

test('typing continues after the toolbar emoji selected with Enter', async ({ page }) => {
	const { button, editor, modal } = await setup(page, 'toolbar');
	await editor.click();
	await page.keyboard.type('Before');
	await button.press('Enter');
	const picker = modal.getByRole('dialog', { name: 'Emoji picker' });
	await picker.getByRole('searchbox').fill('grinning');
	await picker
		.getByRole('button', { name: 'Change emoji, currently grinning face', exact: true })
		.press('Enter');

	await expect(picker).toBeHidden();
	await expect(editor).toBeFocused();
	await page.keyboard.type('after');
	const emoji = editor.locator('[data-emoji-short-name=":grinning:"]');
	await expect(emoji).toBeVisible();
	expect(
		await emoji.evaluate((node) => {
			const range = document.createRange();
			range.selectNodeContents(node.closest('p')!);
			range.setStartAfter(node);
			return range.toString();
		}),
	).toBe(' after');
});

test('the panel emoji trigger can close the picker in a short viewport', async ({ page }) => {
	await page.setViewportSize({ width: 768, height: 600 });
	const { button, modal } = await setup(page, 'panel');
	const picker = modal.getByRole('dialog', { name: 'Emoji picker' });

	await button.click();
	await expect(picker.getByRole('searchbox')).toBeVisible();
	await button.click();
	await expect(picker).toBeHidden();
});

test('typing continues in the panel after selecting an icon with Enter', async ({ page }) => {
	const { button, editor, modal } = await setup(page, 'panel');
	await button.press('Enter');
	const picker = modal.getByRole('dialog', { name: 'Emoji picker' });
	await picker.getByRole('searchbox').fill('grinning');
	await picker
		.getByRole('button', { name: 'Change emoji, currently grinning face', exact: true })
		.press('Enter');

	await expect(picker).toBeHidden();
	await expect(editor).toBeFocused();
	await page.keyboard.type(' text');
	await expect(editor.locator('[data-panel-icon=":grinning:"]')).toContainText('Panel text');
});
