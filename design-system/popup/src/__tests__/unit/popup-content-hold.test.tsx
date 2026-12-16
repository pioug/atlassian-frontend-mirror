import React, { useEffect, useState, useSyncExternalStore } from 'react';

import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { screen } from '@atlassian/testing-library/screen';
import { act, fireEvent, render } from '@atlassian/testing-library/testing-library/react';

import { Popup } from '../../popup';
import type { ContentProps } from '../../types';

/**
 * What `Popup` shows during its exit: the content from the last open render. The legacy path does
 * this with `ExitingPersistence`. On the top-layer path, `Popover` does it.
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

type TTestPopupProps = {
	isOpen: boolean;
	content: (props: ContentProps) => React.ReactNode;
	testId?: string;
	onClose?: () => void;
};

// Not `auto`: the legacy path has no exit animation for the `auto` placement.
function TestPopup({ isOpen, content, testId = 'popup', onClose }: TTestPopupProps) {
	return (
		<Popup
			isOpen={isOpen}
			onClose={onClose}
			placement="bottom-start"
			testId={testId}
			content={content}
			trigger={(triggerProps) => (
				<button type="button" {...triggerProps}>
					{testId} trigger
				</button>
			)}
		/>
	);
}

// Runs the polyfill's task-queued `toggle` events, but not the exit.
function flushTasks() {
	act(() => {
		jest.advanceTimersByTime(1);
	});
}

describe.each([false, true])(
	'Popup content during the exit (platform-dst-top-layer=%s)',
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
			jest.restoreAllMocks();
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

		it('should keep its content when the consumer passes `null` with the close', async () => {
			const { rerender } = render(
				<TestPopup isOpen content={() => <div data-testid="content">Content</div>} />,
			);
			flushTasks();
			rerender(<TestPopup isOpen={false} content={() => null} />);
			flushClose();
			expect(screen.getByTestId('content')).toBeInTheDocument();

			await finishExit();
			expect(screen.queryByTestId('content')).not.toBeInTheDocument();
		});

		it('should not mount content that the consumer changes with the close', async () => {
			const onMount = jest.fn();
			const { rerender } = render(
				<TestPopup isOpen content={() => <div data-testid="content">Content</div>} />,
			);
			flushTasks();
			rerender(
				<TestPopup isOpen={false} content={() => <ContentAfterClose onMount={onMount} />} />,
			);
			flushClose();
			expect(screen.getByTestId('content')).toBeInTheDocument();
			expect(screen.queryByTestId('after-close-content')).not.toBeInTheDocument();

			await finishExit();
			expect(screen.queryByTestId('content')).not.toBeInTheDocument();
			expect(onMount).toHaveBeenCalledTimes(0);
		});

		// So an exit style that the content sets from `isOpen` does not apply. Legacy is the same.
		it('should give the content `isOpen: true` during the exit', async () => {
			const content = ({ isOpen }: ContentProps) => (
				<div data-testid="content" data-is-open={String(isOpen)} />
			);
			const { rerender } = render(<TestPopup isOpen content={content} />);
			flushTasks();
			rerender(<TestPopup isOpen={false} content={content} />);
			flushClose();
			expect(screen.getByTestId('content')).toHaveAttribute('data-is-open', 'true');

			await finishExit();
		});

		it('should show the new content when it opens again during the exit', async () => {
			const onMount = jest.fn();
			const { rerender } = render(
				<TestPopup isOpen content={() => <div data-testid="content">First</div>} />,
			);
			flushTasks();
			rerender(
				<TestPopup isOpen={false} content={() => <ContentAfterClose onMount={onMount} />} />,
			);
			flushClose();
			rerender(<TestPopup isOpen content={() => <div data-testid="content">Second</div>} />);
			flushClose();

			expect(screen.getByTestId('content')).toHaveTextContent('Second');
			expect(onMount).toHaveBeenCalledTimes(0);
		});

		// A hold keeps props, not subscriptions. Legacy is the same.
		it('should render a store change in content that reads the store itself', async () => {
			const store = createStore('before');
			const content = () => <StoreContent store={store} />;
			const { rerender } = render(<TestPopup isOpen content={content} />);
			flushTasks();
			rerender(<TestPopup isOpen={false} content={content} />);
			act(() => store.setValue('reset'));
			flushClose();
			expect(screen.getByTestId('store-content')).toHaveTextContent('reset');

			await finishExit();
		});

		it('should keep a button that the press which closes the popup removes', async () => {
			function Consumer() {
				const [isOpen, setIsOpen] = useState(true);
				return (
					<TestPopup
						isOpen={isOpen}
						content={() =>
							isOpen ? (
								<button type="button" onClick={() => setIsOpen(false)}>
									Cancel
								</button>
							) : (
								<span>Closed</span>
							)
						}
					/>
				);
			}
			render(<Consumer />);
			flushTasks();
			fireEvent.click(screen.getByRole('button', { name: 'Cancel', hidden: true }));
			flushClose();
			expect(screen.getByRole('button', { name: 'Cancel', hidden: true })).toBeInTheDocument();
			expect(screen.queryByText('Closed')).not.toBeInTheDocument();

			await finishExit();
		});

		// Records the order of `showPopover()` calls. The top layer stacks layers in that order.
		function recordShown(): string[] {
			const shown: string[] = [];
			const originalShowPopover = HTMLElement.prototype.showPopover;
			jest.spyOn(HTMLElement.prototype, 'showPopover').mockImplementation(function (
				this: HTMLElement,
			) {
				shown.push(this.getAttribute('data-testid') ?? '');
				originalShowPopover.call(this);
			});
			return shown;
		}

		function InnerWithOwnState() {
			const [isOpen] = useState(true);
			return <TestPopup testId="inner" isOpen={isOpen} content={() => <div>Inner</div>} />;
		}

		// The held copy keeps `isOpen={true}` for the inner popup, so it does not show again.
		// The top layer then has the inner popup under the outer one.
		it('should not show a nested popup that shares `isOpen` again after a reopen during the exit (top-layer only)', () => {
			function Tree({ isOpen }: { isOpen: boolean }) {
				return (
					<TestPopup
						testId="outer"
						isOpen={isOpen}
						content={() => (
							<TestPopup testId="inner" isOpen={isOpen} content={() => <div>Inner</div>} />
						)}
					/>
				);
			}
			const shown = recordShown();
			const { rerender } = render(<Tree isOpen />);
			flushTasks();
			rerender(<Tree isOpen={false} />);
			flushClose();
			shown.length = 0;
			rerender(<Tree isOpen />);
			flushTasks();

			expect(screen.getByText('Inner')).toBeInTheDocument();
			if (isTopLayer) {
				expect(shown).toEqual(['outer--container']);
			}
		});

		// No hold is involved: the inner popup keeps its own open state. It has the same result.
		it('should have the same order for a nested popup with its own open state (top-layer)', () => {
			function Tree({ isOpen }: { isOpen: boolean }) {
				return <TestPopup testId="outer" isOpen={isOpen} content={() => <InnerWithOwnState />} />;
			}
			const shown = recordShown();
			const { rerender } = render(<Tree isOpen />);
			flushTasks();
			rerender(<Tree isOpen={false} />);
			flushClose();
			shown.length = 0;
			rerender(<Tree isOpen />);
			flushTasks();

			expect(screen.getByText('Inner')).toBeInTheDocument();
			if (isTopLayer) {
				expect(shown).toEqual(['outer--container']);
			}
		});
	},
);
