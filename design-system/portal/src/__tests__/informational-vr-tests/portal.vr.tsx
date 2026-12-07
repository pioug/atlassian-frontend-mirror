import { type Hooks, snapshotInformational, type SnapshotTestOptions } from '@af/visual-regression';

import ComplexLayeringExample from '../../../examples/1-complex-layering.vr.ap';
import StackingContextExample from '../../../examples/2-stacking-context.vr.ap';
import ReRenderExample from '../../../examples/4-portal-re-render.vr.ap';

const variants: SnapshotTestOptions<Hooks>['variants'] = [
	{ name: 'Light', environment: { colorScheme: 'light' } },
];

snapshotInformational(StackingContextExample, { variants, drawsOutsideBounds: true });

snapshotInformational(ReRenderExample, {
	description: 'changing z-index should not change stacking context',
	variants,
	drawsOutsideBounds: true,
	async prepare(page) {
		await page.getByRole('button', { name: 'Toggle z-index' }).click();
	},
});

snapshotInformational(ReRenderExample, {
	description: 'changing children should not change stacking context',
	variants,
	drawsOutsideBounds: true,
	async prepare(page) {
		await page.getByRole('button', { name: 'Change child value of Portal 2' }).click();
	},
});

// TODO(top-layer): with the gate on, the lower modal is not hidden from `getByRole`, so
// `getByRole('button', { name: 'Show an flag' })` finds the button in both open modals (strict
// mode error). Scope the locator to the top modal, then remove this pin.
snapshotInformational(ComplexLayeringExample, {
	variants,
	drawsOutsideBounds: true,
	featureFlags: { 'platform-dst-top-layer': false },
	async prepare(page) {
		await page.getByRole('button', { name: 'Open Dialog' }).click();

		await page.getByRole('button', { name: 'Open another' }).click();

		await page.getByRole('button', { name: 'Show an flag' }).click();

		await page.getByRole('button', { name: 'Show onboarding' }).click();
	},
});
