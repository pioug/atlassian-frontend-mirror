import { snapshotInformational } from '@af/visual-regression';

import FlyoutMenuItemAsyncContentExample from '../../../../../examples/flyout-menu-item-async-content.vr.ap';

snapshotInformational(FlyoutMenuItemAsyncContentExample, {
	description: 'short skeleton',
	async prepare(page) {
		await page.getByRole('button', { name: 'Recent' }).click();
	},
});

// TODO(top-layer): with the gate on, the flyout opens 53px higher and covers the top nav; the
// trigger row fill and the highlighted row also change. Needs a look.
snapshotInformational(FlyoutMenuItemAsyncContentExample, {
	description: 'long content after short skeleton',
	featureFlags: { 'platform-dst-top-layer': false },
	async prepare(page) {
		await page.getByRole('button', { name: 'Recent' }).click();
		await page.getByRole('button', { name: 'Load items' }).click();
	},
});

// TODO(top-layer): with the gate on, the flyout opens 53px higher and covers the top nav.
// Needs a look.
snapshotInformational(FlyoutMenuItemAsyncContentExample, {
	description: 'long skeleton',
	featureFlags: { 'platform-dst-top-layer': false },
	async prepare(page) {
		await page.getByRole('button', { name: 'Starred' }).click();
	},
});

// TODO(top-layer): with the gate on, the flyout opens 85px higher and covers the top nav, though
// there is room below. Needs a look.
snapshotInformational(FlyoutMenuItemAsyncContentExample, {
	description: 'short content after long skeleton',
	featureFlags: { 'platform-dst-top-layer': false },
	async prepare(page) {
		await page.getByRole('button', { name: 'Starred' }).click();
		await page.getByRole('button', { name: 'Load items' }).click();
	},
});
