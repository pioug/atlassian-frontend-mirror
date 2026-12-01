import { expect } from '@af/integration-testing';
import { skipAutoA11yFile } from '@atlassian/a11y-playwright-testing/skip-file-decorator';

import { test } from './user-picker';
// This file exposes one or more accessibility violations. Testing is currently skipped but violations need to
// be fixed in a timely manner or result in escalation. Once all violations have been fixed, you can remove
// the next line and associated import. For more information, see go/afm-a11y-tooling:playwright
skipAutoA11yFile({
	exceptTests: ['should load multi user picker with placeholder text'],
});

const EXAMPLE = 'multi';

test.describe('Multi User Picker', () => {
	for (const upliftEnabled of [false, true]) {
		test(`shows the active selected value while navigating with tag uplift=${upliftEnabled}`, async ({
			userPicker,
			page,
		}) => {
			await page.visitExample<typeof import('../../../examples/01-multi.vr.ap.tsx')>(
				'elements',
				'user-picker',
				EXAMPLE,
				upliftEnabled ? { featureFlag: 'platform-dst-lozenge-tag-badge-visual-uplifts' } : {},
			);
			await userPicker.input.click();
			await userPicker.firstOption.click();
			await userPicker.firstOption.click();
			await expect(userPicker.selectedMultiValue).toHaveCount(2);
			await expect(page.locator('[data-user-picker-multi-value]')).toHaveCount(
				upliftEnabled ? 2 : 0,
			);
			const firstValue = userPicker.selectedMultiValue.nth(0);
			const secondValue = userPicker.selectedMultiValue.nth(1);
			const firstValueText = await firstValue.innerText();

			await userPicker.input.press('ArrowLeft');
			await expect(secondValue).not.toHaveCSS('box-shadow', 'none');
			await expect(firstValue).toHaveCSS('box-shadow', 'none');
			await expect(userPicker.input).toBeFocused();

			await userPicker.input.press('ArrowLeft');
			await expect(firstValue).not.toHaveCSS('box-shadow', 'none');
			await expect(secondValue).toHaveCSS('box-shadow', 'none');

			await userPicker.input.press('ArrowRight');
			await expect(secondValue).not.toHaveCSS('box-shadow', 'none');
			await expect(firstValue).toHaveCSS('box-shadow', 'none');

			await userPicker.input.press('Backspace');
			await expect(userPicker.selectedMultiValue).toHaveCount(1);
			await expect(firstValue).toContainText(firstValueText);
			await expect(userPicker.input).toBeFocused();
		});
	}

	test('keeps the compact focus outline inside the value container', async ({
		userPicker,
		page,
	}) => {
		await page.visitExample<typeof import('../../../examples/06-multi-compact.tsx')>(
			'elements',
			'user-picker',
			'multi-compact',
			{ featureFlag: 'platform-dst-lozenge-tag-badge-visual-uplifts' },
		);
		await userPicker.input.click();
		await userPicker.firstOption.click();
		await userPicker.input.press('Escape');
		await userPicker.input.press('ArrowLeft');

		const tag = page.locator('[data-user-picker-multi-value]');
		await expect(tag).toHaveCSS('outline-style', 'solid');
		await expect(userPicker.input).toBeFocused();
		const { outlineExtent, availableSpace } = await tag.evaluate((element) => {
			const { outlineWidth, outlineOffset } = getComputedStyle(element);
			const tagRect = element.getBoundingClientRect();
			const container = element.closest('.fabric-user-picker__value-container');
			if (!container) {
				throw new Error('Expected a value container for the selected tag');
			}
			const containerRect = container.getBoundingClientRect();
			return {
				outlineExtent: parseFloat(outlineWidth) + parseFloat(outlineOffset),
				availableSpace: Math.min(
					tagRect.top - containerRect.top,
					containerRect.bottom - tagRect.bottom,
				),
			};
		});
		expect(outlineExtent).toBeGreaterThan(0);
		expect(outlineExtent).toBeLessThanOrEqual(availableSpace);
	});

	test('should load multi user picker with placeholder text', async ({ userPicker, page }) => {
		await page.visitExample<typeof import('../../../examples/01-multi.vr.ap.tsx')>(
			'elements',
			'user-picker',
			EXAMPLE,
		);
		await expect(userPicker.placeholder).toBeVisible();
	});

	test('should display options when clicking on input', async ({ userPicker, page }) => {
		await page.visitExample<typeof import('../../../examples/01-multi.vr.ap.tsx')>(
			'elements',
			'user-picker',
			EXAMPLE,
		);
		await userPicker.input.click();

		// Wait for options to be visible
		await expect(userPicker.firstOption).toBeVisible();

		// Select the first option
		await userPicker.firstOption.click();

		// Assert that the selected multi value is visible
		await expect(userPicker.selectedMultiValue).toHaveCount(1);

		// Select another option
		await userPicker.firstOption.click();

		// Assert that two multi values are selected
		await expect(userPicker.selectedMultiValue).toHaveCount(2);
	});

	test('should filter options when typing in input', async ({ userPicker, page }) => {
		await page.visitExample<typeof import('../../../examples/01-multi.vr.ap.tsx')>(
			'elements',
			'user-picker',
			EXAMPLE,
		);
		await userPicker.input.click();

		// Type search text to filter options
		await userPicker.input.fill('team');

		// Wait for filtered options to appear
		await expect(userPicker.firstOption).toBeVisible();

		// Check that filtered results contain the search term
		await expect(userPicker.firstOption).toContainText('team', { ignoreCase: true });
	});

	test('should remove selected option when clicking remove button', async ({
		userPicker,
		page,
	}) => {
		await page.visitExample<typeof import('../../../examples/01-multi.vr.ap.tsx')>(
			'elements',
			'user-picker',
			EXAMPLE,
		);
		await userPicker.input.click();

		// Fill and select an option
		await expect(userPicker.firstOption).toBeVisible();

		// Select two options
		await userPicker.firstOption.click();
		await userPicker.firstOption.click();

		// Assert that the selected multi value are visible
		await expect(userPicker.selectedMultiValue).toHaveCount(2);

		// Click the one clear button
		const removeButton = userPicker.multiValueClearButton.first();
		await removeButton.click();

		// Assert that one selection is removed
		await expect(userPicker.selectedMultiValue).toHaveCount(1);
	});

	test('should clear input after selecting an option', async ({ userPicker, page }) => {
		await page.visitExample<typeof import('../../../examples/01-multi.vr.ap.tsx')>(
			'elements',
			'user-picker',
			EXAMPLE,
		);
		await userPicker.input.click();

		// Fill text and select option
		await userPicker.input.fill('team');
		await expect(userPicker.firstOption).toBeVisible();
		await userPicker.firstOption.click();

		// Verify input is cleared after selection
		await expect(userPicker.input).toHaveValue('');
	});

	test('should maintain focus on input after making selections', async ({ userPicker, page }) => {
		await page.visitExample<typeof import('../../../examples/01-multi.vr.ap.tsx')>(
			'elements',
			'user-picker',
			EXAMPLE,
		);
		await userPicker.input.click();

		// Make a selection
		await userPicker.input.fill('team');
		await expect(userPicker.firstOption).toBeVisible();
		await userPicker.firstOption.click();

		// Verify input maintains focus for additional selections
		await expect(userPicker.input).toBeFocused();

		// Should be able to type immediately for next selection
		await userPicker.input.fill('user');
		await expect(userPicker.firstOption).toBeVisible();
	});

	test('should handle keyboard navigation in options menu', async ({ userPicker, page }) => {
		await page.visitExample<typeof import('../../../examples/01-multi.vr.ap.tsx')>(
			'elements',
			'user-picker',
			EXAMPLE,
		);
		await userPicker.input.click();
		await userPicker.input.fill('team');

		// Wait for options to be visible
		await expect(userPicker.firstOption).toBeVisible();

		const secondOptionText = await userPicker.option.nth(1).innerText();

		// Use arrow keys to navigate
		await userPicker.input.press('ArrowDown');

		// Select with Enter key
		await userPicker.input.press('Enter');

		// Verify selection was made - look for selected items
		await expect(userPicker.selectedMultiValue).toContainText(secondOptionText, {
			ignoreCase: true,
		});
	});
});
