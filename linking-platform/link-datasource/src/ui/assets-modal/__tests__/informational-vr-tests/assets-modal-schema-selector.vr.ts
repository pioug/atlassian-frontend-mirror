import type { Page } from '@playwright/test';

import { snapshotInformational } from '@af/visual-regression';

import WithAssetsModalVR from '../../../../../examples/vr/with-assets-modal-vr.vr.ap';

snapshotInformational(WithAssetsModalVR, {
	description: 'display assets modal schema selector dropdown',
	drawsOutsideBounds: true,
	prepare: async (page: Page) => {
		await page
			.locator('[data-testid="assets-datasource-modal--object-schema-select"]')
			.first()
			.click({ position: { x: 10, y: 10 } });
		await page.getByRole('listbox').getByText('objSchema1').waitFor({ state: 'visible' });
	},
});

// TODO(top-layer): with the gate on, `getByRole('textbox')` finds the modal's main search box, not
// the search of the open schema select, so the filter text goes to the wrong field. Scope the
// locator to the open select, then remove this pin.
snapshotInformational(WithAssetsModalVR, {
	description: 'display assets modal schema selector dropdown - filtered',
	drawsOutsideBounds: true,
	featureFlags: { 'platform-dst-top-layer': false },
	prepare: async (page: Page) => {
		await page
			.locator('[data-testid="assets-datasource-modal--object-schema-select"]')
			.first()
			.click({ position: { x: 10, y: 10 } });
		await page.getByRole('textbox').fill('objSchema');
		await page.getByRole('listbox').getByText('objSchema1').waitFor({ state: 'visible' });
	},
});

// TODO(top-layer): same cause as "filtered" above: the search text goes to the modal's main search
// box, so "No options" never shows in the select. Scope the locator, then remove this pin.
snapshotInformational(WithAssetsModalVR, {
	description: 'display assets modal schema selector dropdown - no options',
	drawsOutsideBounds: true,
	featureFlags: { 'platform-dst-top-layer': false },
	prepare: async (page: Page) => {
		await page
			.locator('[data-testid="assets-datasource-modal--object-schema-select"]')
			.first()
			.click({ position: { x: 10, y: 10 } });
		await page.getByRole('textbox').fill('nonExistentSchema');
		await page.getByRole('listbox').getByText('No options').waitFor({ state: 'visible' });
	},
});
