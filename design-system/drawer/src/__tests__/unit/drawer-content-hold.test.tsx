import React, { useEffect, useSyncExternalStore } from 'react';

import { act, render, screen } from '@testing-library/react';

import { Popover } from '@atlaskit/top-layer/popover/popover';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { Drawer } from '../../drawer';

/**
 * What `Drawer` shows during its exit: the `children` from the last open render. The legacy path
 * does this with `ExitingPersistence`. On the top-layer path, `Dialog` does it.
 * `drawer-close-parity.test.tsx` has the cases for new content and for `onCloseComplete`.
 */

function ContentAfterClose({ onMount }: { onMount: jest.Mock }) {
	useEffect(() => {
		onMount();
	}, [onMount]);
	return <div data-testid="after-close-content" />;
}

type TStore = {
	subscribe: (listener: () => void) => () => void;
	getValue: () => string;
	setValue: (value: string) => void;
};

function createStore(initial: string): TStore {
	let value = initial;
	const listeners = new Set<() => void>();
	return {
		subscribe(listener) {
			listeners.add(listener);
			return () => listeners.delete(listener);
		},
		getValue: () => value,
		setValue(next) {
			value = next;
			listeners.forEach((listener) => listener());
		},
	};
}

function StoreContent({ store }: { store: TStore }) {
	const value = useSyncExternalStore(store.subscribe, store.getValue, store.getValue);
	return <div data-testid="store-content">{value}</div>;
}

function noop() {}

function TestDrawer({ isOpen, children }: { isOpen: boolean; children: React.ReactNode }) {
	return (
		<Drawer testId="drawer" label="drawer" isOpen={isOpen}>
			{children}
		</Drawer>
	);
}

// Runs the polyfill's task-queued `cancel`, Dialog toggles, and legacy timers, but not the exit.
function flushTasks() {
	act(() => {
		jest.advanceTimersByTime(1);
	});
}

describe.each([false, true])(
	'Drawer content during the exit (platform-dst-top-layer=%s)',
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

		async function finishExit() {
			await act(async () => {
				finishAnimation();
				jest.runAllTimers();
			});
		}

		it('should keep its content when the consumer passes `null` with the close', async () => {
			const { rerender } = render(
				<TestDrawer isOpen>
					<div data-testid="content" />
				</TestDrawer>,
			);
			flushTasks();
			rerender(<TestDrawer isOpen={false}>{null}</TestDrawer>);
			flushTasks();
			expect(screen.getByTestId('content')).toBeInTheDocument();

			await finishExit();
			expect(screen.queryByTestId('content')).not.toBeInTheDocument();
		});

		// So an exit style that the content sets from `isOpen` does not apply. Legacy is the same.
		it('should not give the content a change that depends on `isOpen`', async () => {
			function Tree({ isOpen }: { isOpen: boolean }) {
				return (
					<TestDrawer isOpen={isOpen}>
						<div data-testid="content" data-is-open={String(isOpen)} />
					</TestDrawer>
				);
			}
			const { rerender } = render(<Tree isOpen />);
			flushTasks();
			rerender(<Tree isOpen={false} />);
			flushTasks();
			expect(screen.getByTestId('content')).toHaveAttribute('data-is-open', 'true');

			await finishExit();
		});

		it('should show the new content when it opens again during the exit', () => {
			const onMount = jest.fn();
			const { rerender } = render(
				<TestDrawer isOpen>
					<div data-testid="content">First</div>
				</TestDrawer>,
			);
			flushTasks();
			rerender(
				<TestDrawer isOpen={false}>
					<ContentAfterClose onMount={onMount} />
				</TestDrawer>,
			);
			flushTasks();
			rerender(
				<TestDrawer isOpen>
					<div data-testid="content">Second</div>
				</TestDrawer>,
			);
			flushTasks();

			expect(screen.getByTestId('content')).toHaveTextContent('Second');
			expect(onMount).toHaveBeenCalledTimes(0);
		});

		// A hold keeps props, not subscriptions. Legacy is the same.
		it('should render a store change in content that reads the store itself', async () => {
			const store = createStore('before');
			const { rerender } = render(
				<TestDrawer isOpen>
					<StoreContent store={store} />
				</TestDrawer>,
			);
			flushTasks();
			rerender(
				<TestDrawer isOpen={false}>
					<StoreContent store={store} />
				</TestDrawer>,
			);
			act(() => store.setValue('reset'));
			flushTasks();
			expect(screen.getByTestId('store-content')).toHaveTextContent('reset');

			await finishExit();
		});

		// The held copy keeps `isOpen={true}` for the popover, so the popover does not show again.
		// On the top layer it is then under the drawer.
		it('should not show a nested popover that shares `isOpen` again after a reopen during the exit (top-layer only)', () => {
			const shown: string[] = [];
			const dialogPrototype: HTMLDialogElement = Object.getPrototypeOf(
				document.createElement('dialog'),
			);
			const originalShowModal = dialogPrototype.showModal;
			const originalShowPopover = HTMLElement.prototype.showPopover;
			jest.spyOn(dialogPrototype, 'showModal').mockImplementation(function (
				this: HTMLDialogElement,
			) {
				shown.push('drawer');
				originalShowModal.call(this);
			});
			jest.spyOn(HTMLElement.prototype, 'showPopover').mockImplementation(function (
				this: HTMLElement,
			) {
				shown.push('popover');
				originalShowPopover.call(this);
			});

			function Tree({ isOpen }: { isOpen: boolean }) {
				return (
					<TestDrawer isOpen={isOpen}>
						<Popover isOpen={isOpen} role="dialog" label="inner" mode="manual" onClose={noop}>
							<div>Inner</div>
						</Popover>
					</TestDrawer>
				);
			}
			const { rerender } = render(<Tree isOpen />);
			flushTasks();
			rerender(<Tree isOpen={false} />);
			flushTasks();
			shown.length = 0;
			rerender(<Tree isOpen />);
			flushTasks();

			expect(screen.getByText('Inner')).toBeInTheDocument();
			if (isTopLayer) {
				expect(shown).toEqual(['drawer']);
			}
			jest.restoreAllMocks();
		});
	},
);
