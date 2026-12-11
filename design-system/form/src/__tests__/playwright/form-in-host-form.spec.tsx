import { expect, type Page, test } from '@af/integration-testing';

async function openModalForm({ page, featureFlag }: { page: Page; featureFlag: string }) {
	await page.visitExample<typeof import('../../../examples/testing-form-in-host-form')>(
		'design-system',
		'form',
		'testing-form-in-host-form',
		{ featureFlag },
	);
	await page.getByRole('button', { name: 'Open modal' }).click();
	const modalForm = page.getByTestId('modal-form');
	await expect(modalForm).toBeVisible();
	return modalForm.evaluate((element) => element.parentElement?.closest('form') != null);
}

// A native submit reloads the page: the count goes back to 0 and the URL gets `modalName=`.
async function saveAndExpectNoReload({ page }: { page: Page }) {
	await page.getByRole('textbox', { name: 'Name' }).fill('Jane');
	await page.getByRole('button', { name: 'Save' }).click();
	await expect(page.getByTestId('modal-submit-count')).toHaveText('1');
	expect(page.url()).not.toContain('modalName=');
}

test('A form in a modal inside a host form submits without a page reload, and the host form does not submit (top layer on)', async ({
	page,
}) => {
	const isInHostForm = await openModalForm({ page, featureFlag: 'platform-dst-top-layer' });
	// The modal renders in place, inside the host form.
	expect(isInHostForm).toBe(true);

	await saveAndExpectNoReload({ page });
	await expect(page.getByTestId('host-submit-count')).toHaveText('0');
});

test('A form in a modal opened from a host form submits without a page reload (top layer off)', async ({
	page,
}) => {
	const isInHostForm = await openModalForm({ page, featureFlag: 'platform-dst-top-layer=false' });
	expect(isInHostForm).toBe(false);

	await saveAndExpectNoReload({ page });
});
