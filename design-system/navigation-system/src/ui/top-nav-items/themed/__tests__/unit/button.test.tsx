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

	beforeEach(() => {
		jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(106);
	});

	afterEach(() => {
		jest.restoreAllMocks();
	});

	it('should publish its width on the top navigation until it unmounts', () => {
		passGate('platform-dst-motion-uplift-panel');
		const { rerender } = renderInTopNav();

		const topNav = screen.getByTestId('top-nav');
		expect(topNav.style.getPropertyValue('--n_tnHiddenW')).toBe('106px');

		rerender(<div data-layout-slot data-testid="top-nav" />);
		expect(topNav.style.getPropertyValue('--n_tnHiddenW')).toBe('');
	});

	it('should not publish its width when panel motion is off', () => {
		failGate('platform-dst-motion-uplift-panel');
		renderInTopNav();

		expect(screen.getByTestId('top-nav').style.getPropertyValue('--n_tnHiddenW')).toBe('');
	});
});
