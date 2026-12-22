import React from 'react';

import { render, screen } from '@testing-library/react';

import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import Link from '../../index';

const GATE = 'platform-dst-focus-ring-inverse-on-bold';
const INVERSE_RING = 'var(--ds-border-focused-inverse,#fff)';

const renderLink = (appearance: 'default' | 'subtle' | 'inverse') =>
	render(
		<Link href="https://atlassian.design" appearance={appearance} testId="link">
			Atlassian Design
		</Link>,
	);

describe('Link focus ring', () => {
	it(`uses the inverse focus ring on inverse links when ${GATE} is on`, () => {
		passGate(GATE);
		renderLink('inverse');

		expect(screen.getByTestId('link')).toHaveCompiledCss('outline-color', INVERSE_RING, {
			target: ':focus-visible',
		});
	});

	it(`keeps the default focus ring on inverse links when ${GATE} is off`, () => {
		failGate(GATE);
		renderLink('inverse');

		expect(screen.getByTestId('link')).not.toHaveCompiledCss('outline-color', INVERSE_RING, {
			target: ':focus-visible',
		});
	});

	// Link reads the gate only for inverse links, so default and subtle links don't depend on it.
	// `passGate` fails a test that never reads the gate it turned on, so these run without it.
	it.each(['default', 'subtle'] as const)(
		'keeps the default focus ring on %s links',
		(appearance) => {
			renderLink(appearance);

			expect(screen.getByTestId('link')).not.toHaveCompiledCss('outline-color', INVERSE_RING, {
				target: ':focus-visible',
			});
		},
	);
});
