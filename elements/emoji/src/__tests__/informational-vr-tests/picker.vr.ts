import { snapshotInformational } from '@af/visual-regression';

import { EmojiPickerWithUpload } from './picker.fixture.vr.ap';

snapshotInformational(EmojiPickerWithUpload, {
	description: 'Emoji picker with preview',
	featureFlags: {
		platform_emoji_search_top: [true, false],
		platform_ally_emoji_fixes_various: true,
	},
	ignoredErrors: [
		{
			pattern: /Can't perform a React state update on a component that hasn't mounted yet/,
			ignoredBecause: 'React 18 causes a warning to occur',
			jiraIssueId: 'TODO-123',
		},
	],
	prepare: async (page) => {
		await page.getByTestId('sprite-emoji-:grinning:').hover();
		await page.getByRole('searchbox', { name: 'Search emoji by name' }).focus();
	},
});

// A11Y-54951 / WCAG 1.4.10 Reflow. At a 320 x 256 CSS px viewport the picker used to be 350px wide,
// which made the whole page scroll horizontally. It must now fit the viewport width, and scroll its
// own content rather than clipping it away.
snapshotInformational(EmojiPickerWithUpload, {
	description: 'Emoji picker reflowed into a 320 x 256 viewport',
	featureFlags: {
		platform_emoji_search_top: true,
		platform_ally_emoji_fixes_various: true,
		platform_ally_emoji_fixes_various_2: true,
	},
	ignoredErrors: [
		{
			pattern: /Can't perform a React state update on a component that hasn't mounted yet/,
			ignoredBecause: 'React 18 causes a warning to occur',
			jiraIssueId: 'TODO-123',
		},
	],
	prepare: async (page) => {
		await page.setViewportSize({ width: 320, height: 256 });
		await page.getByRole('searchbox', { name: 'Search emoji by name' }).waitFor();

		const pickerWidth = await page
			.locator('[data-emoji-picker-container]')
			.evaluate((element) => element.getBoundingClientRect().width);

		if (pickerWidth > 320) {
			throw new Error(
				`The emoji picker must fit a 320 CSS px viewport so the page does not scroll in two dimensions, but it is ${pickerWidth}px wide.`,
			);
		}
	},
});
