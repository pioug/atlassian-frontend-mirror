import React from 'react';

import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { render } from '@atlassian/testing-library/render';
import { screen } from '@atlassian/testing-library/screen';

import { Button } from '../../button';
import { ThemedButton } from '../../themed-button';
import { ThemedIconButton } from '../../themed-icon-button';
import { ThemedLinkIconButton } from '../../themed-link-icon-button';

describe('ThemedButton', () => {
	it('should not pass through styles', () => {
		render(
			<ThemedButton
				// @ts-expect-error
				// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop
				style={{ color: 'red' }}
			>
				Hello World
			</ThemedButton>,
		);

		const button = screen.getByRole('button', { name: 'Hello World' });
		expect(button).not.toHaveStyle({ color: 'red' });
	});
});

describe('ThemedIconButton', () => {
	it('should not pass through styles', () => {
		render(
			<ThemedIconButton
				label="Hello World"
				icon={() => null}
				// @ts-expect-error
				// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop
				style={{ color: 'red' }}
			/>,
		);

		const button = screen.getByRole('button', { name: 'Hello World' });
		expect(button).not.toHaveStyle({ color: 'red' });
	});
});

describe('ThemedLinkIconButton', () => {
	it('should not pass through styles', () => {
		render(
			<ThemedLinkIconButton
				label="Hello World"
				icon={() => null}
				href="https://www.atlassian.com/"
				// @ts-expect-error
				// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop
				style={{ color: 'red' }}
			/>,
		);

		const button = screen.getByRole('link', { name: 'Hello World' });
		expect(button).not.toHaveStyle({ color: 'red' });
	});
});

describe('Button that hides', () => {
	const renderInTopNav = () =>
		render(
			<div data-layout-slot data-testid="top-nav">
				<Button isHidden={false}>Ask Rovo</Button>
			</div>,
		);

	// A `style` attribute added to the top navigation after hydration counts as a visual change
	// for TTVC (HOT-309393). The action must not measure itself or write to the top navigation.
	it('should not write styles to the top navigation when panel motion is on', () => {
		passGate('platform-dst-motion-uplift-panel');
		const offsetWidth = jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get');
		const { rerender } = renderInTopNav();

		const topNav = screen.getByTestId('top-nav');
		expect(topNav).not.toHaveAttribute('style');

		rerender(
			<div data-layout-slot data-testid="top-nav">
				<Button isHidden>Ask Rovo</Button>
			</div>,
		);
		expect(topNav).not.toHaveAttribute('style');
		expect(offsetWidth).not.toHaveBeenCalled();

		offsetWidth.mockRestore();
	});

	it('should not write styles to the top navigation when panel motion is off', () => {
		failGate('platform-dst-motion-uplift-panel');
		renderInTopNav();

		expect(screen.getByTestId('top-nav')).not.toHaveAttribute('style');
	});
});
