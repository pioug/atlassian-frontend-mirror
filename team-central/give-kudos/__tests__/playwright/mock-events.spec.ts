/* eslint-disable testing-library/prefer-screen-queries -- Playwright queries the browser page, not testing-library's render result. */
import { expect, test } from '@af/integration-testing';

// These tests use the example page's "Open and post …" buttons rather than the stub form in the
// iframe: the page posts from its own origin, so they don't depend on the Workbench viewer serving
// the stub.
test.describe('GiveKudosLauncher mock events example', () => {
	test.beforeEach(async ({ page }) => {
		await page.visitExample<
			typeof import('../../examples/GiveKudosLauncherMockEvents.example.tsx')
		>('team-central', 'give-kudos', 'GiveKudosLauncherMockEvents');
		await expect(page.getByRole('button', { name: 'Give kudos', exact: true })).toBeVisible();
	});

	test('shows the success flag with its View kudos action and returns focus to the trigger', async ({
		page,
	}) => {
		await page.getByRole('button', { name: 'Open and post kudos-created' }).click();

		await expect(page.getByText('Kudos has been created')).toBeVisible();
		// One link in the description, one from isActionsEnabled.
		await expect(page.getByRole('link', { name: 'View kudos' })).toHaveCount(2);
		await expect(page.getByRole('button', { name: 'Give kudos', exact: true })).toBeFocused();
	});

	test('confirms before closing a dirty form, then closes in two steps', async ({ page }) => {
		await page.getByRole('button', { name: 'Open and post dirty' }).click();
		await expect(page.getByText('This page posted dirty')).toBeAttached();

		const backButton = page.getByRole('button', { name: 'Close drawer' });
		await backButton.click();
		const confirmModal = page.getByRole('dialog', { name: 'Confirm Close' });
		await expect(confirmModal).toBeVisible();

		await confirmModal.getByRole('button', { name: 'Cancel' }).click();
		await expect(confirmModal).toBeHidden();
		await expect(backButton).toBeFocused();

		await backButton.click();
		await confirmModal.getByRole('button', { name: 'Close', exact: true }).click();
		await expect(confirmModal).toBeHidden();
		await expect(backButton).toBeHidden();
		await expect(page.getByRole('button', { name: 'Give kudos', exact: true })).toBeFocused();
	});

	test('ignores a Jira gift link that is not https', async ({ page }) => {
		await page.getByRole('button', { name: 'Open and post jira-kudos-created-http' }).click();
		await expect(page.getByText('This page posted jira-kudos-created-http')).toBeAttached();

		await expect(page.getByRole('button', { name: 'Close drawer' })).toBeVisible();
		await expect(page.getByText('Kudos created', { exact: true })).toHaveCount(0);
	});
});
