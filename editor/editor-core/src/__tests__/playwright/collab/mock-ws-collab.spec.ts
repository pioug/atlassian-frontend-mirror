import { expect } from '@af/editor-libra/matchers';
import { editorMockCollaborativeTestCase as test } from '@af/editor-libra/mock-collab-test-case';
import { EditorPopupModel } from '@af/editor-libra/page-models/editor-popup-model';
import { EditorTableSelectorModel } from '@af/editor-libra/page-models/editor-table-selector-model';
import { EditorTelepointerModel } from '@af/editor-libra/page-models/editor-telepointer-model';
import { fixTest } from '@af/integration-testing';
import { BROWSERS } from '@af/integration-testing/config/constants';
import { doc, p, table, tr, tdEmpty, thEmpty } from '@atlaskit/editor-test-helpers/doc-builder';

test.describe('collab', () => {
	test.use({
		exampleName: 'collab' as keyof typeof import('../../../../examples/3-collab.tsx'),
	});

	test('collab should work', async ({ firstEditor, secondEditor, thirdEditor, page }) => {
		fixTest({
			jiraIssueId: 'TODO-123',
			reason: 'Firefox is skipped as it is a very slow browser on this test',
			browsers: [BROWSERS.firefox],
		});
		await firstEditor.focus();
		await firstEditor.keyboard.type('I am Rosa', { delay: 200 });

		await expect(secondEditor).toHaveDocument(doc(p('I am Rosa')));
		await expect(thirdEditor).toHaveDocument(doc(p('I am Rosa')));

		await secondEditor.waitForEditorStable();
		await secondEditor.focus();
		await secondEditor.keyboard.type('I am Malcolm', { delay: 200 });

		await firstEditor.waitForEditorStable();
		await thirdEditor.waitForEditorStable();

		await expect(firstEditor).toHaveDocument(doc(p('I am MalcolmI am Rosa')));
		await expect(secondEditor).toHaveDocument(doc(p('I am MalcolmI am Rosa')));
		await expect(thirdEditor).toHaveDocument(doc(p('I am MalcolmI am Rosa')));
		await expect(page).toBeAccessible({ violationCount: 1 });
	});

	test('rich text collab should work', async ({ firstEditor, secondEditor, thirdEditor, page }) => {
		await firstEditor.focus();
		await firstEditor.typeAhead.searchAndInsert('table');

		// The editor controls toolbar shows a table size picker instead of inserting immediately
		const tableSelector = EditorTableSelectorModel.from(EditorPopupModel.from(firstEditor));
		await tableSelector.toBeVisible();
		await tableSelector.insertTableFromSelector(3, 3);

		await expect(secondEditor).toMatchDocument(
			doc(
				table({ localId: expect.any(String), width: 760 })(
					tr(thEmpty, thEmpty, thEmpty),
					tr(tdEmpty, tdEmpty, tdEmpty),
					tr(tdEmpty, tdEmpty, tdEmpty),
				),
			),
		);
		await expect(thirdEditor).toMatchDocument(
			doc(
				table({ localId: expect.any(String), width: 760 })(
					tr(thEmpty, thEmpty, thEmpty),
					tr(tdEmpty, tdEmpty, tdEmpty),
					tr(tdEmpty, tdEmpty, tdEmpty),
				),
			),
		);
		await expect(page).toBeAccessible({ violationCount: 2 });
	});

	test('offline should resync', async ({ firstEditor, secondEditor, thirdEditor, page }) => {
		await firstEditor.focus();
		await firstEditor.keyboard.type('Hello', { delay: 200 });

		await expect(secondEditor).toHaveDocument(doc(p('Hello')));
		await expect(thirdEditor).toHaveDocument(doc(p('Hello')));

		// Disconnect second editor from NCS
		await secondEditor.page.getByTestId('disconnect_button_middle').click();

		await firstEditor.focus();
		await firstEditor.keyboard.type('World', { delay: 200 });

		await expect(firstEditor).toHaveDocument(doc(p('HelloWorld')));
		await expect(secondEditor).toHaveDocument(doc(p('Hello')));
		await expect(thirdEditor).toHaveDocument(doc(p('HelloWorld')));

		// Reconnect second editor from NCS
		await secondEditor.page.getByTestId('disconnect_button_middle').click();
		await expect(secondEditor.page.getByTestId('disconnect_button_middle')).toHaveText(
			'Disconnect',
		);

		await firstEditor.focus();
		await firstEditor.keyboard.type('!!!', { delay: 200 });
		await expect(firstEditor).toHaveDocument(doc(p('HelloWorld!!!')));
		await expect(thirdEditor).toHaveDocument(doc(p('HelloWorld!!!')));
		await expect(secondEditor).toHaveDocument(doc(p('HelloWorld!!!')), { timeout: 10000 });
		await expect(page).toBeAccessible({ violationCount: 1 });
	});

	test.describe('telepointer', () => {
		test.use({
			platformFeatureFlags: { platform_editor_block_controls_registry_fixes: true },
		});

		test('Should backspace when telepointers are in the same position', async ({
			firstEditor,
			secondEditor,
			thirdEditor,
			page,
		}) => {
			fixTest({
				jiraIssueId: 'TODO-123',
				reason: 'Firefox is skipped as it is a very slow browser on this test',
				browsers: [BROWSERS.firefox],
			});
			const secondEditorTelepointer = EditorTelepointerModel.from(secondEditor);

			await firstEditor.focus();
			await firstEditor.keyboard.type('Hello');

			// ensure second editor has received the text
			await secondEditor.waitForEditorStable();
			await thirdEditor.waitForEditorStable();
			await expect(secondEditor).toHaveDocument(doc(p('Hello')));
			await expect(thirdEditor).toHaveDocument(doc(p('Hello')));

			// ensure that both telepointers are in the correct place
			await firstEditor.keyboard.press('ArrowLeft');

			// Telepointer must be set to Hell<{}>o after left arrow
			await secondEditorTelepointer.centerClick();
			await secondEditor.keyboard.type('World');

			await expect(firstEditor).toHaveDocument(doc(p('HellWorldo')));
			await expect(thirdEditor).toHaveDocument(doc(p('HellWorldo')));
			await expect(page).toBeAccessible({ violationCount: 1 });
		});
	});
});
