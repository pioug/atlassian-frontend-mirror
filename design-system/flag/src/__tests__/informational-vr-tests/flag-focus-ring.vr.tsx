import type { Page } from '@playwright/test';

import { snapshotInformational } from '@af/visual-regression';

import {
	BoldErrorFlag,
	BoldInfoFlag,
	BoldSuccessFlag,
	BoldWarningFlag,
} from '../../../examples/vr-flag-bold-action-focus.vr.ap';

const featureFlags = {
	'platform-dst-focus-ring-inverse-on-bold': [true, false],
} as const;

// Light mode only: dark-mode VR snapshots aren't needed.
const variants = [{ name: 'light', environment: { colorScheme: 'light' as const } }];

// Bold flags show their actions only when expanded. Expand with the keyboard, so the action's
// focus ring shows as it does for a keyboard user.
const focusAction = async (page: Page) => {
	await page.getByTestId('flag-toggle').focus();
	await page.keyboard.press('Enter');
	const action = page.getByRole('button', { name: 'Undo' });
	await action.waitFor({ state: 'visible' });
	await action.focus();
};

snapshotInformational(BoldErrorFlag, {
	description: 'bold error flag action focused',
	drawsOutsideBounds: true,
	featureFlags,
	variants,
	prepare: focusAction,
});

snapshotInformational(BoldInfoFlag, {
	description: 'bold info flag action focused',
	drawsOutsideBounds: true,
	featureFlags,
	variants,
	prepare: focusAction,
});

snapshotInformational(BoldSuccessFlag, {
	description: 'bold success flag action focused',
	drawsOutsideBounds: true,
	featureFlags,
	variants,
	prepare: focusAction,
});

// Warning flags keep the default ring: neither new focus ring token meets 3:1 on warning.bold in
// both themes.
snapshotInformational(BoldWarningFlag, {
	description: 'bold warning flag action focused',
	drawsOutsideBounds: true,
	featureFlags,
	variants,
	prepare: focusAction,
});
