import React from 'react';

import { fireEvent, render, screen, within } from '@testing-library/react';

import noop from '@atlaskit/ds-lib/noop';
import { Box } from '@atlaskit/primitives/compiled/box';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import Flag from '../../flag';
import { type AppearanceTypes, type FlagProps } from '../../types';

// eslint-disable-next-line @atlassian/a11y/require-jest-coverage
describe('actions prop', () => {
	const generateFlag = (extraProps: Partial<FlagProps>) => (
		// eslint-disable-next-line @repo/internal/react/no-unsafe-spread-props
		<Flag id="" icon={<Box />} title="Flag" {...extraProps} />
	);

	it('actions with normal appearance should be rendered with dots', () => {
		const actionSpy = jest.fn();
		render(
			generateFlag({
				testId: 'flag-action-test',
				actions: [
					{ content: 'Hello!', onClick: actionSpy },
					{ content: 'Goodbye!', onClick: actionSpy },
					{ content: 'with href', href: 'hrefString' },
				],
			}),
		);

		const actions = screen.getByTestId('flag-action-test-actions');

		expect(actions).toHaveTextContent('Hello!·Goodbye!·with href');
	});

	it.each([undefined, 'https://example.com/usage'])(
		'normal actions have no padding or label margin (href: %s)',
		(href) => {
			passGate('platform_dst_flag_action_padding_fix');

			render(
				generateFlag({
					actions: [{ content: 'Hello!', onClick: noop, href }],
				}),
			);

			const action = screen.getByRole(href ? 'link' : 'button', { name: 'Hello!' });
			const styles = window.getComputedStyle(action);

			expect(styles.paddingTop).toBe('0px');
			expect(styles.paddingRight).toBe('0px');
			expect(styles.paddingBottom).toBe('0px');
			expect(styles.paddingLeft).toBe('0px');
			// Check the label as well: zero button padding alone does not remove
			// the compact button's internal content margin.
			const labelStyles = window.getComputedStyle(within(action).getByText('Hello!'));
			expect(labelStyles.marginLeft).toBe('0px');
			expect(labelStyles.marginRight).toBe('0px');
		},
	);

	it('actions should retain legacy default appearance padding when the new style model is disabled', () => {
		failGate('platform_dst_flag_action_padding_fix');

		render(
			generateFlag({
				actions: [{ content: 'Hello!', onClick: noop }],
			}),
		);

		const action = screen.getByRole('button', { name: 'Hello!' });
		const styles = window.getComputedStyle(action);

		expect(styles.paddingTop).toBe('0px');
		expect(styles.paddingRight).toBe('0px');
		expect(styles.paddingBottom).toBe('0px');
		expect(styles.paddingLeft).toBe('0px');
	});

	it('actions with bold appearance should be rendered without dots', () => {
		(['info', 'warning', 'error', 'success'] as Array<AppearanceTypes>).forEach((appearance) => {
			const { unmount } = render(
				generateFlag({
					testId: 'flag-action-test',
					actions: [
						{ content: 'Hello!', onClick: noop },
						{ content: 'Goodbye!', onClick: noop },
						{ content: 'with href', href: 'hrefString' },
					],
					appearance: appearance,
				}),
			);

			fireEvent.click(screen.getByTestId('flag-action-test-toggle'));
			const actions = screen.getByTestId('flag-action-test-actions');

			expect(actions).toHaveTextContent('Hello!Goodbye!with href');

			unmount();
		});
	});

	it('actions with bold appearance should retain inline padding', () => {
		passGate('platform_dst_flag_action_padding_fix');

		render(
			generateFlag({
				testId: 'flag-action-test',
				actions: [{ content: 'Hello!', onClick: noop }],
				appearance: 'error',
			}),
		);

		fireEvent.click(screen.getByTestId('flag-action-test-toggle'));

		const action = screen.getByRole('button', { name: 'Hello!' });
		const styles = window.getComputedStyle(action);

		expect(styles.paddingTop).toBe('0px');
		expect(styles.paddingRight).toBe('var(--ds-space-100,8px)');
		expect(styles.paddingBottom).toBe('0px');
		expect(styles.paddingLeft).toBe('var(--ds-space-100,8px)');
	});

	it('actions without a href should should be rendered as a button', () => {
		render(
			generateFlag({
				testId: 'flag-action-test',
				actions: [{ content: 'Hello!', onClick: noop }],
				appearance: 'error',
			}),
		);

		fireEvent.click(screen.getByTestId('flag-action-test-toggle'));

		const action = within(screen.getByTestId('flag-action-test-actions')).getByRole('button');

		expect(action).toBeInTheDocument();
	});

	it('actions with href should be rendered as an anchor', () => {
		render(
			generateFlag({
				testId: 'flag-action-test',
				actions: [{ content: 'Hello!', onClick: noop, href: 'google.com' }],
			}),
		);

		const action = within(screen.getByTestId('flag-action-test-actions')).getByRole('link');

		expect(action).toBeInTheDocument();
	});

	it('action onClick should be triggered on click', () => {
		const actionSpy = jest.fn();
		render(
			generateFlag({
				testId: 'flag-action-test',
				actions: [
					{ content: 'Hello!', onClick: actionSpy },
					{ content: 'Goodbye!', onClick: actionSpy },
					{ content: 'with href', href: 'hrefString' },
				],
			}),
		);

		fireEvent.click(screen.getByText('Hello!'));

		expect(actionSpy).toHaveBeenCalledTimes(1);
	});

	it('should pass down href and target to the button', () => {
		render(
			generateFlag({
				actions: [
					{
						content: 'Hello!',
						href: 'https://some-unique-url.org',
						target: '_blank',
					},
				],
				description: 'Hi there',
			}),
		);

		const button = screen.getByRole('link', { name: 'Hello!' });

		if (!button) {
			throw new Error('unable to find button');
		}

		expect(button).toHaveAttribute('href', 'https://some-unique-url.org');
		expect(button).toHaveAttribute('target', '_blank');
	});
});
