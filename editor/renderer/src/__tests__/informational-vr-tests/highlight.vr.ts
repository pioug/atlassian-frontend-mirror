import type { Locator, Page } from '@playwright/test';

import { snapshotInformational } from '@af/visual-regression';

import { BackgroundColorYellow, HighlightPadding } from './highlight.fixture.vr.ap';

snapshotInformational(BackgroundColorYellow, {
	description: 'should overlap highlight with selection',
	variants: [
		{
			name: 'default',
			environment: {},
		},
		{
			name: 'light mode',
			environment: {
				colorScheme: 'light',
			},
		},
	],
	prepare: async (page: Page) => {
		await partialSelectTextOnRenderer(page.getByText('Custom:'));
	},
});

async function partialSelectTextOnRenderer(locator: Locator) {
	return await locator.evaluate((element: HTMLElement) => {
		const selection = window.getSelection();
		const range = document.createRange();
		// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
		range.setStart(element.childNodes[0], 0);
		// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
		range.setEnd(element.childNodes[0], element?.innerText?.length / 2);
		selection?.removeAllRanges();
		selection?.addRange(range);
	});
}

snapshotInformational(HighlightPadding, {
	description:
		'should add padding around standalone highlight while should not add padding for non-standalone highlight',
});
