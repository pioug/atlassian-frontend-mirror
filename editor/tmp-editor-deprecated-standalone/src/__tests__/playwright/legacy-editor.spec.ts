import { expect, test, type Page } from '@af/integration-testing';

const GATE = 'platform_editor_standalone_use_copy';

const visitOriginal = (page: Page) =>
	page.visitExample<typeof import('../../../examples/2-editor-core-original.tsx')>(
		'editor',
		'tmp-editor-deprecated-standalone',
		'editor-core-original',
	);

const visitWrapper = (page: Page, gateOn: boolean) =>
	page.visitExample<typeof import('../../../examples/1-legacy-editor.tsx')>(
		'editor',
		'tmp-editor-deprecated-standalone',
		'legacy-editor',
		gateOn ? { featureFlag: GATE } : undefined,
	);

const variants = [
	{ name: 'the editor-core original', visit: visitOriginal, implementation: undefined },
	{
		name: 'the wrapper with the gate off',
		visit: (page: Page) => visitWrapper(page, false),
		implementation: 'editor-core',
	},
	{
		name: 'the wrapper with the gate on',
		visit: (page: Page) => visitWrapper(page, true),
		implementation: 'copy',
	},
];

const content = (page: Page) => page.locator('.ProseMirror[contenteditable="true"]');

// Ids are generated per render, and only one editor per page is registered for drag auto-scroll.
// Only attributes that hold an id are blanked, so every other attribute, including the other ARIA
// ones, is still compared.
const markup = (page: Page) =>
	page
		.locator('.akEditor')
		.evaluate((element) =>
			element.outerHTML
				.replace(
					/ (id|for|aria-(?:activedescendant|controls|describedby|labelledby|owns)|data-[a-z-]+-id)="[^"]*"/gu,
					' $1=""',
				)
				.replace(/ data-auto-scrollable="true"/gu, ''),
		);

// The editor finishes rendering its toolbars after the first paint, so read until it stops changing.
const settledMarkup = async (page: Page) => {
	let previous = '';
	await expect(async () => {
		const current = await markup(page);
		const settled = current === previous;
		previous = current;
		expect(settled).toBe(true);
	}).toPass();
	return previous;
};

// The same expectations for all three: the wrapper must behave as the original does.
for (const { name, visit, implementation } of variants) {
	test.describe(name, () => {
		test.beforeEach(async ({ page }) => {
			await visit(page);
			await expect(content(page)).toBeVisible();
		});

		if (implementation) {
			test('renders the implementation the gate selects', async ({ page }) => {
				await expect(page.getByTestId('standalone-implementation')).toHaveText(implementation);
			});
		}

		test('renders the default value in a full-page editor', async ({ page }) => {
			await expect(content(page).getByRole('heading', { level: 1 })).toHaveText('Legacy Editor');
			await expect(page.getByTestId('ak-editor-fp-content-area')).toBeVisible();
		});

		test('types and formats text', async ({ page }) => {
			await content(page).click();
			await page.keyboard.press('ControlOrMeta+a');
			await page.keyboard.type('Hello');
			await page.keyboard.press('ControlOrMeta+a');
			await page.keyboard.press('ControlOrMeta+b');

			await expect(content(page).locator('strong')).toHaveText('Hello');
		});

		test('inserts a table from quick insert', async ({ page }) => {
			const suggestions = page.getByRole('listbox');

			await content(page).click();
			await page.keyboard.press('ControlOrMeta+a');
			await page.keyboard.press('Backspace');
			await page.keyboard.type('/');
			await expect(suggestions.getByRole('option').first()).toBeVisible();
			await page.keyboard.type('table');
			await expect(suggestions.getByText('Table', { exact: true }).first()).toBeVisible();
			await page.keyboard.press('Enter');

			await expect(content(page).locator('table')).toBeVisible();
			await expect(content(page).locator('table th')).toHaveCount(3);
		});
	});
}

for (const gateOn of [false, true]) {
	test(`the wrapper with the gate ${gateOn ? 'on' : 'off'} renders the same markup as the editor-core original`, async ({
		page,
	}) => {
		await visitOriginal(page);
		await expect(content(page)).toBeVisible();
		const original = await settledMarkup(page);

		await visitWrapper(page, gateOn);
		await expect(content(page)).toBeVisible();

		await expect(async () => {
			expect(await markup(page)).toEqual(original);
		}).toPass();
	});
}
