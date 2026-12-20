import { editorTestCase as test } from '@af/editor-libra/editor-test-case';
import { expect } from '@af/editor-libra/matchers';
import {
	EditorInsertMenuModel,
	EditorMainToolbarModel,
} from '@af/editor-libra/page-models/editor-main-toolbar-model';
import { EditorModalElementBrowserModel } from '@af/editor-libra/page-models/editor-modal-element-browser-model';

test.use({
	exampleName: 'testing' as keyof typeof import('../../../../examples/99-testing.tsx'),
	editorProps: {
		appearance: 'full-width',
		elementBrowser: {
			showModal: true,
			replacePlusMenu: true,
		},
	},
});

test.describe('ElementBrowser', () => {
	test('should have element items visible in the container', async ({ editor }) => {
		const toolbar = EditorMainToolbarModel.from(editor);
		const elementBrowserModel = EditorModalElementBrowserModel.from(editor);
		const insertMenu = await toolbar.openInsertMenu();

		await insertMenu.viewMoreElementsButton.click();

		await expect(elementBrowserModel.modal).toBeVisible();
		await expect(elementBrowserModel.listItemsContainer).toBeVisible();
		await expect(elementBrowserModel.listItems.first()).toBeVisible();
	});

	test('should close on ESC and navigate inside', async ({ editor }) => {
		const toolbar = EditorMainToolbarModel.from(editor);
		const insertMenuModel = EditorInsertMenuModel.from(editor);
		const elementBrowserModel = EditorModalElementBrowserModel.from(editor);

		await toolbar.pinToTop();
		await insertMenuModel.insertMenu.press('Enter');
		await expect(toolbar.droplistContentMenuPopup).toBeVisible();
		await expect(elementBrowserModel.searchInput).toBeFocused();
		await elementBrowserModel.searchInput.press('Escape');
		await expect(toolbar.droplistContentMenuPopup).toBeHidden();
	});
});

test.describe('legacy Element Browser grid', () => {
	test.use({
		platformFeatureFlags: { platform_editor_slash_command: false },
		editorMountOptions: { withConfluenceMacrosExtensionProvider: true },
		viewport: { width: 1280, height: 520 },
	});

	test('keeps keyboard focus in the grid when arrowing into virtual rows', async ({
		editor,
		page,
	}) => {
		const toolbar = EditorMainToolbarModel.from(editor);
		const elementBrowser = EditorModalElementBrowserModel.from(editor);
		const insertMenu = await toolbar.openInsertMenu();
		await insertMenu.viewMoreElementsButton.click();

		const grid = elementBrowser.modal.getByRole('grid', { name: 'Select element' });
		// Wait for the asynchronous macro fixture so its initial update cannot reset grid navigation.
		await elementBrowser.searchInput.fill('Table chart');
		await expect(grid.getByRole('button', { name: 'Table chart', exact: true })).toBeVisible();
		await elementBrowser.searchInput.clear();
		const cells = grid.getByRole('gridcell');
		await expect(cells.nth(3)).toBeVisible();

		const firstItem = cells.first().getByRole('button');
		await firstItem.click();
		await expect(firstItem).toBeFocused();
		await expect(firstItem).toHaveAttribute('id', 'searched-item-0');
		const columnCount = await cells.evaluateAll((elements) => {
			// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
			const firstRowTop = elements[0].getBoundingClientRect().top;
			return elements.filter((cell) => cell.getBoundingClientRect().top === firstRowTop).length;
		});
		expect(columnCount).toBeGreaterThan(1);

		for (let row = 1; row <= 4; row++) {
			await page.keyboard.press('ArrowDown');
			await expect(grid.getByTestId(`element-item-${row * columnCount}`)).toBeFocused();
		}

		await expect.poll(() => grid.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
	});

	test('shows filtered results from the top of a scrolled grid and returns focus on Escape', async ({
		editor,
		page,
	}) => {
		const toolbar = EditorMainToolbarModel.from(editor);
		const elementBrowser = EditorModalElementBrowserModel.from(editor);
		const insertMenu = await toolbar.openInsertMenu();
		await insertMenu.viewMoreElementsButton.click();

		const grid = elementBrowser.modal.getByRole('grid', { name: 'Select element' });
		const tableChart = grid.getByRole('button', { name: 'Table chart', exact: true });
		const scrollTop = () => grid.evaluate((element) => element.scrollTop);

		// The macro provider updates the item count and replaces the virtual grid.
		await elementBrowser.searchInput.fill('Table chart');
		await expect(tableChart).toBeVisible();
		await elementBrowser.searchInput.clear();
		await expect(grid.getByRole('gridcell').first()).toBeInViewport();
		await elementBrowser.searchInput.click();
		await expect(elementBrowser.searchInput).toBeFocused();
		await grid.hover();
		await editor.page.mouse.wheel(0, 480);
		await expect.poll(scrollTop).toBeGreaterThan(0);
		await elementBrowser.searchInput.hover();

		await expect(elementBrowser.searchInput).toBeFocused();
		await page.keyboard.type('Table');
		await expect(elementBrowser.searchInput).toHaveValue('Table');
		await expect(tableChart).toBeInViewport();
		await expect.poll(scrollTop).toBe(0);
		await expect(elementBrowser.searchInput).toBeFocused();

		await elementBrowser.searchInput.press('Escape');
		await expect(elementBrowser.modal).toBeHidden();
		await expect.poll(() => editor.isEditorFocused()).toBe(true);
	});
});

test.describe('legacy Element Browser focus with the original dialog', () => {
	test.use({
		platformFeatureFlags: { platform_editor_slash_command: false, 'platform-dst-top-layer': false },
		editorMountOptions: { withConfluenceMacrosExtensionProvider: true },
		viewport: { width: 1280, height: 520 },
	});

	test('returns focus to the editor when Escape closes the dialog', async ({ editor, page }) => {
		const toolbar = EditorMainToolbarModel.from(editor);
		const elementBrowser = EditorModalElementBrowserModel.from(editor);
		const insertMenu = await toolbar.openInsertMenu();
		await insertMenu.viewMoreElementsButton.click();

		await elementBrowser.searchInput.click();
		await elementBrowser.searchInput.press('Escape');
		await expect(elementBrowser.modal).toBeHidden();
		await expect(page.getByRole('textbox', { name: /page editing area/iu })).toBeFocused();
	});

	test('keeps focus in the link input after inserting a link', async ({ editor, page }) => {
		const toolbar = EditorMainToolbarModel.from(editor);
		const elementBrowser = EditorModalElementBrowserModel.from(editor);
		const insertMenu = await toolbar.openInsertMenu();
		await insertMenu.viewMoreElementsButton.click();
		await elementBrowser.searchInput.fill('Link');
		await elementBrowser.modal.getByRole('button', { name: 'Link', exact: true }).click();
		await elementBrowser.modal.getByTestId('ModalElementBrowser__insert-button').click();
		await expect(elementBrowser.modal).toBeHidden();

		const linkInput = page.getByTestId('link-url');
		await expect(linkInput).toBeFocused();
		await page.keyboard.type('https://example.com/');
		await expect(linkInput).toHaveValue('https://example.com/');
	});
});
