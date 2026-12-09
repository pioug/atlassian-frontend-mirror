import { expect, type Locator, type Page, test } from '@af/integration-testing';

const exampleComponent = "[data-testid='giveKudosLauncher']";
const exampleLoadTimeout = 10_000;

const reloadIfNotRendered = async (page: Page, locator: Locator) => {
	const isRendered = await locator.waitFor({ state: 'attached', timeout: exampleLoadTimeout }).then(
		() => true,
		() => false,
	);
	if (!isRendered) {
		await page.reload();
	}
};

test('GiveKudos should be able to be identified by data-testid', async ({ page }) => {
	await page.visitExample<typeof import('../../examples/01-giveKudosLauncher.tsx')>(
		'team-central',
		'give-kudos',
		'giveKudosLauncher',
	);
	await reloadIfNotRendered(page, page.locator(exampleComponent));
	expect(await page.webdriverCompatUtils.isAttached(exampleComponent)).toBe(true);
});

test('should capture and report a11y violations', async ({ page }) => {
	await page.visitExample<typeof import('../../examples/01-giveKudosLauncher.tsx')>(
		'team-central',
		'give-kudos',
		'giveKudosLauncher',
	);
	await reloadIfNotRendered(page, page.locator(exampleComponent));

	await expect(page).toBeAccessible();
});
