import type { FrameLocator, Page } from '@playwright/test';

import { expect } from '@af/integration-testing';

const PREVIEW = 'iframe[title="Email HTML Preview"]';

/**
 * Opens the "ADF to email" example and returns the iframe that shows the serialized email.
 */
export async function openEmailExample(page: Page): Promise<FrameLocator> {
	await page.visitExample<typeof import('../../../examples/0-adf-to-email.tsx')>(
		'editor',
		'email-renderer',
		'adf-to-email',
	);
	return page.frameLocator(PREVIEW);
}

/**
 * Serializes the given ADF document through the example and returns the iframe with the email.
 * The input is cleared first. That removes the iframe, so the returned frame never holds
 * the HTML of the default document.
 */
export async function renderEmail(page: Page, adf: object): Promise<FrameLocator> {
	const email = await openEmailExample(page);
	const input = page.locator('#renderer-value-input');
	await input.fill('');
	await expect(page.locator(PREVIEW)).toHaveCount(0);
	await input.fill(JSON.stringify(adf));
	return email;
}
