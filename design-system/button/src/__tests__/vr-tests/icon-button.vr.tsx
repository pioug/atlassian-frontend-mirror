import { snapshot } from '@af/visual-regression';

import IconButtonExample from '../../../examples/07-icon-button.vr.ap';
import { themeVariants } from './utils';

// Hover can finish before the tooltip appears. Wait for it before capture.
const tooltipVisible = { selector: { byRole: 'tooltip' }, state: 'visible' } as const;

snapshot(IconButtonExample, {
	description: 'Default',
	variants: themeVariants,
});

snapshot(IconButtonExample, {
	description: 'Standard tooltip',
	variants: themeVariants,
	states: [
		{
			state: 'hovered',
			selector: { byTestId: 'default' },
		},
		tooltipVisible,
	],
	drawsOutsideBounds: true,
});

snapshot(IconButtonExample, {
	description: 'Label overridden',
	variants: themeVariants,
	states: [
		{
			state: 'hovered',
			selector: { byTestId: 'label-overridden' },
		},
		tooltipVisible,
	],
	drawsOutsideBounds: true,
});

snapshot(IconButtonExample, {
	description: 'Tooltip disabled',
	variants: themeVariants,
	states: [
		{
			state: 'hovered',
			selector: { byTestId: 'disabled' },
		},
	],
	drawsOutsideBounds: true,
});

snapshot(IconButtonExample, {
	description: 'Tooltip position right',
	variants: themeVariants,
	states: [
		{
			state: 'hovered',
			selector: { byTestId: 'position-right' },
		},
		tooltipVisible,
	],
	drawsOutsideBounds: true,
});

snapshot(IconButtonExample, {
	description: 'Link icon button with tooltip',
	variants: themeVariants,
	states: [
		{
			state: 'hovered',
			selector: { byTestId: 'link-icon-button' },
		},
		tooltipVisible,
	],
	drawsOutsideBounds: true,
});
