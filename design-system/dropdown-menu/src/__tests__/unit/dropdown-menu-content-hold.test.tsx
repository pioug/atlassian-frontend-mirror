import React, { useState } from 'react';

import { act, fireEvent, render, screen } from '@testing-library/react';

import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { DropdownItem } from '../../dropdown-item';
import { DropdownItemGroup } from '../../dropdown-item-group';
import { DropdownMenu } from '../../dropdown-menu';

/**
 * What `DropdownMenu` shows during its exit: the `children` from the last open render. The legacy
 * path does this with `ExitingPersistence` (in `Popup`). On the top-layer path, `Popover` does it.
 */

// An item that changes its own label and closes the menu, in one press.
function PinMenu() {
	const [isPinned, setIsPinned] = useState(false);
	return (
		<DropdownMenu trigger="Actions" testId="menu" placement="bottom-start">
			<DropdownItemGroup>
				<DropdownItem onClick={() => setIsPinned((current) => !current)}>
					{isPinned ? 'Unpin' : 'Pin'}
				</DropdownItem>
			</DropdownItemGroup>
		</DropdownMenu>
	);
}

function ControlledMenu({ isOpen, children }: { isOpen: boolean; children: React.ReactNode }) {
	return (
		<DropdownMenu trigger="Actions" testId="menu" placement="bottom-start" isOpen={isOpen}>
			{children}
		</DropdownMenu>
	);
}

// Runs the polyfill's task-queued `toggle` events, but not the exit.
function flushTasks() {
	act(() => {
		jest.advanceTimersByTime(1);
	});
}

describe.each([false, true])(
	'DropdownMenu content during the exit (platform-dst-top-layer=%s)',
	(isTopLayer) => {
		const originalMatchMedia = window.matchMedia;
		const originalGetAnimations = Object.getOwnPropertyDescriptor(
			HTMLElement.prototype,
			'getAnimations',
		);
		// Holds the top-layer exit open until a test settles it. Fake timers hold the legacy exit.
		let finishAnimation: () => void;

		beforeEach(() => {
			jest.useFakeTimers();
			if (isTopLayer) {
				passGate('platform-dst-top-layer');
			} else {
				failGate('platform-dst-top-layer');
			}
			window.matchMedia = () => ({ matches: false }) as MediaQueryList;
			const finished = new Promise<Animation>((resolve) => {
				finishAnimation = () => resolve({} as Animation);
			});
			const pendingAnimation = { finished } as Animation;
			Object.defineProperty(HTMLElement.prototype, 'getAnimations', {
				configurable: true,
				value: () => [pendingAnimation],
			});
		});

		afterEach(() => {
			jest.useRealTimers();
			window.matchMedia = originalMatchMedia;
			Object.defineProperty(
				HTMLElement.prototype,
				'getAnimations',
				// jsdom has no `getAnimations`. `undefined` is the same for the layers.
				originalGetAnimations ?? { configurable: true, value: undefined },
			);
		});

		// After a close. On the legacy path jsdom gives the exit no duration, so a timer would end it.
		function flushClose() {
			if (isTopLayer) {
				flushTasks();
			}
		}

		async function finishExit() {
			await act(async () => {
				finishAnimation();
				jest.runAllTimers();
			});
		}

		it('should keep the label of an item that changes its label and closes the menu', async () => {
			render(<PinMenu />);
			fireEvent.click(screen.getByTestId('menu--trigger'));
			flushTasks();

			fireEvent.click(screen.getByRole('menuitem', { name: 'Pin', hidden: true }));
			flushClose();
			expect(screen.getByRole('menuitem', { name: 'Pin', hidden: true })).toBeInTheDocument();
			expect(
				screen.queryByRole('menuitem', { name: 'Unpin', hidden: true }),
			).not.toBeInTheDocument();

			await finishExit();
			expect(screen.queryByRole('menuitem', { hidden: true })).not.toBeInTheDocument();
		});

		it('should keep its items when the consumer passes `null` with the close', async () => {
			const { rerender } = render(
				<ControlledMenu isOpen>
					<DropdownItemGroup>
						<DropdownItem>Edit</DropdownItem>
					</DropdownItemGroup>
				</ControlledMenu>,
			);
			flushTasks();
			rerender(<ControlledMenu isOpen={false}>{null}</ControlledMenu>);
			flushClose();
			expect(screen.getByRole('menuitem', { name: 'Edit', hidden: true })).toBeInTheDocument();

			await finishExit();
			expect(screen.queryByRole('menuitem', { hidden: true })).not.toBeInTheDocument();
		});

		it('should show the new items when it opens again during the exit', () => {
			const { rerender } = render(
				<ControlledMenu isOpen>
					<DropdownItem>First</DropdownItem>
				</ControlledMenu>,
			);
			flushTasks();
			rerender(
				<ControlledMenu isOpen={false}>
					<DropdownItem>Closed</DropdownItem>
				</ControlledMenu>,
			);
			flushClose();
			rerender(
				<ControlledMenu isOpen>
					<DropdownItem>Second</DropdownItem>
				</ControlledMenu>,
			);
			flushTasks();

			expect(screen.getByRole('menuitem', { name: 'Second', hidden: true })).toBeInTheDocument();
			expect(
				screen.queryByRole('menuitem', { name: 'Closed', hidden: true }),
			).not.toBeInTheDocument();
		});
	},
);
