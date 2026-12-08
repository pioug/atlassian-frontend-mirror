import { expect } from '@af/integration-testing';
import { skipAutoA11yFile } from '@atlassian/a11y-playwright-testing/skip-file-decorator';

import { test } from './user-picker';
// This file exposes one or more accessibility violations. Testing is currently skipped but violations need to
// be fixed in a timely manner or result in escalation. Once all violations have been fixed, you can remove
// the next line and associated import. For more information, see go/afm-a11y-tooling:playwright
skipAutoA11yFile();

const EXAMPLE = 'creatable-with-locale';

test.describe('Creatable User Picker with Locale', () => {
	test('should load user picker with allowEmail enabled and default locale', async ({
		userPicker,
		page,
	}) => {
		await page.visitExample<typeof import('../../../examples/12-creatable-with-locale.tsx')>(
			'elements',
			'user-picker',
			EXAMPLE,
		);

		// Check that the user picker is loaded
		await expect(userPicker.placeholder).toBeVisible();

		// Click the input until the options show. In CI the options sometimes never showed after
		// a single click, and with nothing typed nothing else opens the menu. Clicking the input
		// again while the menu is open keeps it open.
		await expect(async () => {
			await userPicker.input.nth(1).click();
			await expect(userPicker.firstOption).toBeVisible({ timeout: 2000 });
		}).toPass({ timeout: 30000 });
	});

	test('should create new email option when typing valid email', async ({ userPicker, page }) => {
		await page.visitExample<typeof import('../../../examples/12-creatable-with-locale.tsx')>(
			'elements',
			'user-picker',
			EXAMPLE,
		);

		// Click input and type a valid email address
		await userPicker.input.nth(1).click();
		await userPicker.input.nth(1).fill('integration_test@example.com');

		// Wait for any options to appear
		await expect(userPicker.firstOption).toBeVisible();

		// The create option should contain the email address
		await expect(userPicker.firstOption).toContainText('integration_test@example.com');

		// Select the created email option
		await userPicker.firstOption.click();

		// Verify the email is added as a selected value
		await expect(userPicker.selectedMultiValue).toContainText('integration_test@example.com');
	});

	test('should handle multiple email creations', async ({ userPicker, page }) => {
		await page.visitExample<typeof import('../../../examples/12-creatable-with-locale.tsx')>(
			'elements',
			'user-picker',
			EXAMPLE,
		);

		// Add first email
		await userPicker.input.nth(1).click();
		await userPicker.input.nth(1).fill('integration_test_1@example.com');
		await expect(userPicker.firstOption).toBeVisible();
		await userPicker.firstOption.click();

		// Add second email
		await userPicker.input.nth(1).fill('integration_test_2@example.com');
		await expect(userPicker.firstOption).toBeVisible();
		await userPicker.firstOption.click();

		// Verify both emails are selected
		await expect(userPicker.selectedMultiValue).toHaveCount(2);
		await expect(userPicker.selectedMultiValue.first()).toContainText(
			'integration_test_1@example.com',
		);
		await expect(userPicker.selectedMultiValue.nth(1)).toContainText(
			'integration_test_2@example.com',
		);
	});

	test('should not create option for invalid email format', async ({ userPicker, page }) => {
		await page.visitExample<typeof import('../../../examples/12-creatable-with-locale.tsx')>(
			'elements',
			'user-picker',
			EXAMPLE,
		);

		// Type an invalid email address
		await userPicker.input.nth(1).click();
		await userPicker.input.nth(1).fill('integration_test_invalid@');

		// Verify no create option appears for invalid email
		await expect(userPicker.firstOption).toBeVisible();
		await expect(userPicker.firstOption).toContainText('integration_test_invalid@');
		await expect(userPicker.firstOption).toHaveAttribute('aria-disabled', 'true');
	});

	test('should remove created email option', async ({ userPicker, page }) => {
		await page.visitExample<typeof import('../../../examples/12-creatable-with-locale.tsx')>(
			'elements',
			'user-picker',
			EXAMPLE,
		);

		// Create and add an email
		await userPicker.input.nth(1).click();
		await userPicker.input.nth(1).fill('remove@test.com');

		await expect(userPicker.firstOption).toBeVisible();
		await userPicker.firstOption.click();

		// Verify email is added
		await expect(userPicker.selectedMultiValue).toHaveCount(1);

		// Remove the email using the clear button
		const removeButton = userPicker.multiValueClearButton.first();
		await removeButton.click();

		// Verify email is removed
		await expect(userPicker.selectedMultiValue).toHaveCount(0);
	});
});
