import { expect, fixTest } from '@af/integration-testing';

import { test } from './fixtures';

test.describe('TTAI: timers', () => {
	test.use({
		examplePage: 'ttai-with-timers',
	} satisfies {
		__exampleDependency?: typeof import('../../examples/07-ttai-with-timers.tsx');
		examplePage: 'ttai-with-timers';
	});

	test.describe('when there is nested setTimeout simulating a clock behavior', () => {
		test('it should mark the TTAI as soon as the first nested timer function dispatches', async ({
			page,
			browserName,
			getSectionVisibleAt,
		}) => {
			// This suite's fixtures don't set the browserName annotation that `browsers` relies on,
			// so pass the condition explicitly.
			fixTest({
				jiraIssueId: 'EDITOR-10596',
				reason:
					'On Playwright 1.62 Chromium data-is-ttai-ready never appears for nested setTimeout clocks (30s timeout, both retries). Passes on 1.57.',
				condition: browserName === 'chromium',
			});

			const divWithTTAI = page.locator('[data-is-ttai-ready="true"]');

			await getSectionVisibleAt('sectionNine');

			await expect(divWithTTAI).toBeVisible();
		});
	});
});
