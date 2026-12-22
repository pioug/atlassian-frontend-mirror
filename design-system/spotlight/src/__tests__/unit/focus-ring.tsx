import React from 'react';

import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { screen } from '@atlassian/testing-library/screen';
import { render } from '@atlassian/testing-library/testing-library/react';

import { SpotlightDismissControl } from '../../ui/dismiss-control';
import { SpotlightPrimaryAction } from '../../ui/primary-action';
import { SpotlightPrimaryLink } from '../../ui/primary-link';
import { SpotlightSecondaryAction } from '../../ui/secondary-action';
import { SpotlightSecondaryLink } from '../../ui/secondary-link';
import { SpotlightShowMoreControl } from '../../ui/show-more-control';

const GATE = 'platform-dst-focus-ring-inverse-on-bold';
const INVERSE_RING = 'var(--ds-border-focused-inverse,#fff)';

const controls = [
	{
		name: 'SpotlightPrimaryAction',
		element: <SpotlightPrimaryAction testId="control">Done</SpotlightPrimaryAction>,
	},
	{
		name: 'SpotlightSecondaryAction',
		element: <SpotlightSecondaryAction testId="control">Back</SpotlightSecondaryAction>,
	},
	{ name: 'SpotlightDismissControl', element: <SpotlightDismissControl testId="control" /> },
	{ name: 'SpotlightShowMoreControl', element: <SpotlightShowMoreControl testId="control" /> },
	{
		name: 'SpotlightPrimaryLink',
		element: (
			<SpotlightPrimaryLink testId="control" href="https://atlassian.design">
				Learn more
			</SpotlightPrimaryLink>
		),
	},
	{
		name: 'SpotlightSecondaryLink',
		element: (
			<SpotlightSecondaryLink testId="control" href="https://atlassian.design">
				Learn more
			</SpotlightSecondaryLink>
		),
	},
];

describe('Spotlight focus ring on the bold card', () => {
	controls.forEach(({ name, element }) => {
		describe(name, () => {
			it(`uses the inverse focus ring when ${GATE} is on`, () => {
				passGate(GATE);
				render(element);

				expect(screen.getByTestId('control')).toHaveCompiledCss('outline-color', INVERSE_RING, {
					target: ':focus-visible',
				});
			});

			it(`keeps the default focus ring when ${GATE} is off`, () => {
				failGate(GATE);
				render(element);

				expect(screen.getByTestId('control')).not.toHaveCompiledCss('outline-color', INVERSE_RING, {
					target: ':focus-visible',
				});
			});
		});
	});
});
