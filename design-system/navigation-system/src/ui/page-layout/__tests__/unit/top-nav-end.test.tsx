import React, { useState } from 'react';

import SettingsIcon from '@atlaskit/icon/core/settings';
import { UNSAFE_useMediaQuery } from '@atlaskit/primitives/compiled/use-media-query';
import { passGate, failGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { act } from '@atlassian/testing-library/act';
import { render } from '@atlassian/testing-library/render';
import { screen } from '@atlassian/testing-library/screen';
import { userEvent } from '@atlassian/testing-library/user-event';

import { EndItem } from '../../../top-nav-items/end-item';
import { Button as TopNavButton } from '../../../top-nav-items/themed/button';
import { ChatPhaseContext } from '../../chat-panel-layout-context';
import { TopNavElementContext } from '../../top-nav/top-nav-element-context';
import { TopNavEnd } from '../../top-nav/top-nav-end';

jest.mock('@atlaskit/primitives/compiled/use-media-query', () => ({
	...jest.requireActual('@atlaskit/primitives/compiled/use-media-query'),
	UNSAFE_useMediaQuery: jest.fn(() => ({
		matches: false, // default value
	})),
}));

const mockUseMediaQuery = UNSAFE_useMediaQuery as jest.Mock;

describe('TopNavEnd', () => {
	beforeEach(() => {
		// Default to large viewport
		mockUseMediaQuery.mockReturnValue({ matches: false });
	});

	afterEach(() => {
		jest.clearAllMocks();
	});

	const BasicAction = () => <EndItem icon={SettingsIcon} label="Settings" />;

	it('should keep overflow open when a viewport event does not change the container layout', async () => {
		passGate('platform-dst-chat-panel-layout');
		const compact = { belowSm: true, hasMeasured: true };
		render(
			<TopNavElementContext.Provider value={compact}>
				<TopNavEnd>
					<BasicAction />
				</TopNavEnd>
			</TopNavElementContext.Provider>,
		);
		await userEvent.click(screen.getByRole('button', { name: 'Show more' }));
		const onViewportChange = mockUseMediaQuery.mock.calls
			.filter(([, onChange]) => typeof onChange === 'function')
			.at(-1)![1];
		act(() => onViewportChange({ matches: true }));
		expect(screen.getByRole('button', { name: 'Show more' })).toHaveAttribute(
			'aria-expanded',
			'true',
		);
	});

	it.each([false, true])(
		'should retain viewport closing without a container provider (gate: %s)',
		async (enabled) => {
			(enabled ? passGate : failGate)('platform-dst-chat-panel-layout');
			mockUseMediaQuery.mockReturnValue({ matches: true });
			render(
				<TopNavEnd>
					<BasicAction />
				</TopNavEnd>,
			);
			await userEvent.click(screen.getByRole('button', { name: 'Show more' }));
			mockUseMediaQuery.mockReturnValue({ matches: false });
			act(() =>
				mockUseMediaQuery.mock.calls
					.filter(([, onChange]) => typeof onChange === 'function')
					.at(-1)![1]({ matches: false }),
			);
			expect(screen.queryByRole('button', { name: 'Show more' })).not.toBeInTheDocument();
			mockUseMediaQuery.mockReturnValue({ matches: true });
			act(() =>
				mockUseMediaQuery.mock.calls
					.filter(([, onChange]) => typeof onChange === 'function')
					.at(-1)![1]({ matches: true }),
			);
			expect(screen.getByRole('button', { name: 'Show more' })).toHaveAttribute(
				'aria-expanded',
				'false',
			);
		},
	);

	describe('persistent actions', () => {
		it.each([
			{ isMobile: false, precedingAction: 'Settings' },
			{ isMobile: true, precedingAction: 'Show more' },
		])(
			'should place persistent actions last when isMobile is $isMobile',
			({ isMobile, precedingAction }) => {
				passGate('platform-dst-chat-panel-layout');
				mockUseMediaQuery.mockReturnValue({ matches: isMobile });
				render(
					<TopNavEnd persistentItems={<button>Ask Rovo</button>}>
						<BasicAction />
					</TopNavEnd>,
				);
				// DOM order determines both the flex layout and the keyboard sequence.
				expect(screen.getAllByRole('button', { hidden: true })).toEqual([
					screen.getByRole('button', { name: precedingAction, hidden: true }),
					screen.getByRole('button', { name: 'Ask Rovo' }),
				]);
			},
		);

		it('should keep an action mounted across viewport and overflow changes', async () => {
			passGate('platform-dst-chat-panel-layout');
			function PersistentAction() {
				const [count, setCount] = useState(0);
				return (
					<div role="list">
						<div role="listitem">
							<button onClick={() => setCount(count + 1)}>Persistent {count}</button>
						</div>
					</div>
				);
			}
			const component = (
				<TopNavEnd persistentItems={<PersistentAction />}>
					<BasicAction />
				</TopNavEnd>
			);
			const { rerender } = render(component);
			const button = screen.getByRole('button', { name: 'Persistent 0' });
			await userEvent.click(button);

			mockUseMediaQuery.mockReturnValue({ matches: true });
			rerender(
				<TopNavEnd persistentItems={<PersistentAction />}>
					<BasicAction />
				</TopNavEnd>,
			);
			expect(screen.getByRole('button', { name: 'Persistent 1' })).toBe(button);
			await userEvent.click(screen.getByRole('button', { name: 'Show more' }));
			expect(screen.getAllByRole('button', { name: 'Persistent 1' })).toHaveLength(1);

			mockUseMediaQuery.mockReturnValue({ matches: false });
			rerender(
				<TopNavEnd persistentItems={<PersistentAction />}>
					<BasicAction />
				</TopNavEnd>,
			);
			expect(screen.getByRole('button', { name: 'Persistent 1' })).toBe(button);
		});

		it('should omit persistent actions when the gate is off', () => {
			failGate('platform-dst-chat-panel-layout');
			render(
				<TopNavEnd persistentItems={<button>Persistent</button>}>
					<BasicAction />
				</TopNavEnd>,
			);
			expect(screen.queryByRole('button', { name: 'Persistent' })).not.toBeInTheDocument();
		});
	});

	it('should be labelled', () => {
		render(
			<TopNavEnd label="Actions">
				<BasicAction />
			</TopNavEnd>,
		);

		expect(screen.getByRole('navigation', { name: 'Actions' })).toBeVisible();
	});

	it('should be accessible for large viewports', async () => {
		mockUseMediaQuery.mockReturnValue({ matches: false });

		const { container } = render(
			<TopNavEnd>
				<BasicAction />
			</TopNavEnd>,
		);

		await expect(container).toBeAccessible();
		// Using `hidden: true` as the element becomes visible through a CSS media query, which we can't mock in the test.
		expect(screen.getByRole('list', { hidden: true })).toBeInTheDocument();
	});

	it('should be accessible for small viewports', async () => {
		mockUseMediaQuery.mockReturnValue({ matches: true });

		const { container } = render(
			<TopNavEnd>
				<BasicAction />
			</TopNavEnd>,
		);

		await expect(container).toBeAccessible();

		// Open popup content
		const button = screen.getByRole('button', { name: 'Show more' });
		await userEvent.click(button);

		expect(screen.getByRole('list')).toBeVisible();
	});

	it('should render actions if provided', () => {
		const count = 4;
		const actions = [];

		for (let i = 0; i < count; i++) {
			actions.push(<BasicAction key={i} />);
		}

		expect(actions).toHaveLength(count);

		render(<TopNavEnd>{actions}</TopNavEnd>);
		expect(screen.getAllByRole('button', { hidden: true })).toHaveLength(count);
	});

	describe("TopNavEnd 'show more' buttons", () => {
		it('should be visible in small viewports', () => {
			mockUseMediaQuery.mockReturnValue({ matches: true });

			render(
				<TopNavEnd label="Actions">
					<EndItem icon={SettingsIcon} label="End item" />
				</TopNavEnd>,
			);

			expect(screen.getByRole('button', { name: 'Show more' })).toBeInTheDocument();
		});

		it('should be hidden for large viewports', () => {
			mockUseMediaQuery.mockReturnValue({ matches: false });

			render(
				<TopNavEnd label="Actions">
					<EndItem icon={SettingsIcon} label="End item" />
				</TopNavEnd>,
			);

			expect(screen.queryByRole('button', { name: 'Show more' })).not.toBeInTheDocument();
		});

		it('should open the popup when on click triggers', async () => {
			mockUseMediaQuery.mockReturnValue({ matches: true });

			render(
				<TopNavEnd label="Actions">
					<EndItem icon={SettingsIcon} label="End item" />
				</TopNavEnd>,
			);

			const button = screen.getByRole('button', { name: 'Show more' });
			await userEvent.click(button);

			expect(button).toHaveAttribute('aria-expanded', 'true');
		});
	});

	describe('following the chat panel', () => {
		const hiddenWidthVar = '--n_tnHiddenW';
		let rectSpy: jest.SpyInstance;

		beforeEach(() => {
			// jsdom has no layout. The action's button is 108px wide, and nothing else has a width.
			rectSpy = jest
				.spyOn(HTMLElement.prototype, 'getBoundingClientRect')
				.mockImplementation(function (this: HTMLElement) {
					const width = this.matches('[data-layout-top-nav-action] > span > *') ? 108 : 0;
					return { width, height: 0, top: 0, left: 0, right: width, bottom: 0 } as DOMRect;
				});
		});

		afterEach(() => {
			rectSpy.mockRestore();
		});

		const renderWithAction = (isHidden: boolean, phase?: 'entering' | 'exiting') => {
			return (
				<ChatPhaseContext.Provider value={phase}>
					<TopNavEnd label="Actions">
						<TopNavButton isHidden={isHidden}>Ask Rovo</TopNavButton>
					</TopNavEnd>
				</ChatPhaseContext.Provider>
			);
		};

		it('should write nothing to the navigation when it mounts with no chat phase', () => {
			passGate('platform-dst-motion-uplift-panel');
			render(renderWithAction(true));

			const style = screen.getByRole('navigation', { name: 'Actions' }).getAttribute('style');
			expect(style).toBeNull();
			expect(rectSpy).not.toHaveBeenCalled();
		});

		it('should measure the hidden action when chat enters, and clear it when the phase ends', () => {
			passGate('platform-dst-motion-uplift-panel');
			const { rerender } = render(renderWithAction(false));
			const nav = screen.getByRole('navigation', { name: 'Actions' });

			rerender(renderWithAction(true, 'entering'));
			expect(nav.style.getPropertyValue(hiddenWidthVar)).toBe('108px');

			rerender(renderWithAction(true));
			expect(nav.style.getPropertyValue(hiddenWidthVar)).toBe('');
		});

		it('should measure the action that reappears when chat exits', () => {
			passGate('platform-dst-motion-uplift-panel');
			const { rerender } = render(renderWithAction(true));
			const nav = screen.getByRole('navigation', { name: 'Actions' });

			rerender(renderWithAction(false, 'exiting'));
			expect(nav.style.getPropertyValue(hiddenWidthVar)).toBe('108px');
		});

		it.each([
			['entering', false],
			['exiting', true],
		] as const)(
			'should not subtract an action whose slot did not change as chat %s',
			(phase, isHidden) => {
				passGate('platform-dst-motion-uplift-panel');
				render(renderWithAction(isHidden, phase));

				expect(
					screen
						.getByRole('navigation', { name: 'Actions' })
						.style.getPropertyValue(hiddenWidthVar),
				).toBe('');
			},
		);

		it('should not measure when the motion gate is off', () => {
			failGate('platform-dst-motion-uplift-panel');
			render(renderWithAction(true, 'entering'));

			expect(rectSpy).not.toHaveBeenCalled();
			expect(
				screen.getByRole('navigation', { name: 'Actions' }).style.getPropertyValue(hiddenWidthVar),
			).toBe('');
		});
	});
});
