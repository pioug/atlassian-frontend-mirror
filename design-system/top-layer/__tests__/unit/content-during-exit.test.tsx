import React, { createContext, type ReactNode, useContext, useEffect } from 'react';
import { flushSync } from 'react-dom';

import { screen } from '@atlassian/testing-library/screen';
import { act, render } from '@atlassian/testing-library/testing-library/react';

import { Dialog } from '../../src/dialog/dialog-content';
import { Popover } from '../../src/popover/popover';

/**
 * What `Dialog` and `Popover` show while they close: the `children` from the last render with
 * `isOpen={true}`.
 */

function noop() {}

function MountProbe({ onMount, children }: { onMount: jest.Mock; children: ReactNode }) {
	useEffect(() => {
		onMount();
	}, [onMount]);
	return children;
}

type TLayerProps = {
	isOpen: boolean;
	children: ReactNode;
	onExitFinish?: () => void;
};

function TestPopover({ isOpen, children, onExitFinish }: TLayerProps) {
	return (
		<Popover
			isOpen={isOpen}
			role="dialog"
			label="layer"
			mode="manual"
			onClose={noop}
			onExitFinish={onExitFinish}
			shouldAnimate
		>
			{children}
		</Popover>
	);
}

function TestDialog({ isOpen, children, onExitFinish }: TLayerProps) {
	return (
		<Dialog isOpen={isOpen} label="layer" onClose={noop} onExitFinish={onExitFinish} shouldAnimate>
			<button type="button">Close</button>
			{children}
		</Dialog>
	);
}

// Runs the polyfill's task-queued `toggle` and `close` events, but not the exit.
function flushTasks() {
	act(() => {
		jest.advanceTimersByTime(1);
	});
}

describe.each([
	['Popover', TestPopover],
	['Dialog', TestDialog],
])('%s content during the exit', (_, Layer) => {
	const originalGetAnimations = Object.getOwnPropertyDescriptor(
		HTMLElement.prototype,
		'getAnimations',
	);
	const originalMatchMedia = window.matchMedia;
	// Holds the exit open until a test settles it.
	let finishAnimation: () => void;

	beforeEach(() => {
		jest.useFakeTimers();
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

	it('should not mount content that changes together with the close', async () => {
		const onMount = jest.fn();
		const { rerender } = render(<Layer isOpen>open content</Layer>);
		flushTasks();

		rerender(
			<Layer isOpen={false}>
				<MountProbe onMount={onMount}>closed content</MountProbe>
			</Layer>,
		);
		flushTasks();

		expect(screen.getByText('open content')).toBeInTheDocument();
		expect(onMount).not.toHaveBeenCalled();

		await finishExit();
		expect(screen.queryByText('open content')).not.toBeInTheDocument();
		expect(onMount).not.toHaveBeenCalled();
	});

	it('should keep its content when it gets `null` together with the close', () => {
		const { rerender } = render(<Layer isOpen>open content</Layer>);
		flushTasks();

		rerender(<Layer isOpen={false}>{null}</Layer>);
		flushTasks();

		expect(screen.getByText('open content')).toBeInTheDocument();
	});

	// The way to show other content for the close: render it first, then close in a later render.
	it('should show content that changed in a render before the close', () => {
		const { rerender } = render(<Layer isOpen>open content</Layer>);
		flushTasks();

		rerender(<Layer isOpen>closing content</Layer>);
		rerender(<Layer isOpen={false}>closed content</Layer>);
		flushTasks();

		expect(screen.getByText('closing content')).toBeInTheDocument();
	});

	it('should show the content it is given when it opens again during the exit', () => {
		const { rerender } = render(<Layer isOpen>first content</Layer>);
		flushTasks();
		rerender(<Layer isOpen={false}>closed content</Layer>);
		flushTasks();

		rerender(<Layer isOpen>second content</Layer>);
		flushTasks();

		expect(screen.getByText('second content')).toBeInTheDocument();
		expect(screen.queryByText('first content')).not.toBeInTheDocument();
	});

	// The hold keeps props, not subscriptions.
	it('should render a change from a context that the content reads itself', () => {
		const TextContext = createContext('open text');
		function TextFromContext() {
			return useContext(TextContext);
		}
		function Tree({ isOpen, text }: { isOpen: boolean; text: string }) {
			return (
				<TextContext.Provider value={text}>
					<Layer isOpen={isOpen}>
						<TextFromContext />
					</Layer>
				</TextContext.Provider>
			);
		}
		const { rerender } = render(<Tree isOpen text="open text" />);
		flushTasks();

		rerender(<Tree isOpen={false} text="closing text" />);
		flushTasks();

		expect(screen.getByText('closing text')).toBeInTheDocument();
	});

	// `flushSync`: a plain update joins the render that unmounts the content, and then the reset
	// never shows, with or without the hold.
	it('should not show a change to its content from `onExitFinish`', async () => {
		const onMount = jest.fn();
		function Tree({ isOpen }: { isOpen: boolean }) {
			const [isReset, setIsReset] = React.useState(false);
			return (
				<Layer isOpen={isOpen} onExitFinish={() => flushSync(() => setIsReset(true))}>
					{isReset ? <MountProbe onMount={onMount}>reset content</MountProbe> : 'open content'}
				</Layer>
			);
		}
		const { rerender } = render(<Tree isOpen />);
		flushTasks();
		rerender(<Tree isOpen={false} />);
		flushTasks();

		await finishExit();

		expect(onMount).not.toHaveBeenCalled();
	});
});

/**
 * Two costs of the hold for a layer inside a layer, when one update closes both. The inner layer
 * is in the content that the outer layer keeps, so it never gets `isOpen={false}`.
 */
describe('a layer that closes in the same render as the layer around it', () => {
	function Inner({ isOpen, log }: { isOpen: boolean; log: string[] }) {
		return (
			<Popover
				isOpen={isOpen}
				role="dialog"
				label="inner"
				mode="manual"
				onClose={() => log.push('inner onClose')}
				onExitFinish={() => log.push('inner onExitFinish')}
			>
				inner content
			</Popover>
		);
	}

	function InnerDialog({ isOpen, log }: { isOpen: boolean; log: string[] }) {
		return (
			<Dialog
				isOpen={isOpen}
				label="inner"
				onClose={() => log.push('inner onClose')}
				onExitFinish={() => log.push('inner onExitFinish')}
			>
				<button type="button">Close inner</button>
				inner content
			</Dialog>
		);
	}

	async function flushClose() {
		await act(async () => {
			await new Promise((resolve) => setTimeout(resolve, 50));
		});
	}

	it('should not report the exit of a `Popover` when the layer around it is a `Dialog`', async () => {
		const log: string[] = [];
		function Tree({ isOpen }: { isOpen: boolean }) {
			return (
				<Dialog isOpen={isOpen} label="outer" onClose={noop}>
					<button type="button">Close</button>
					<Inner isOpen={isOpen} log={log} />
				</Dialog>
			);
		}
		const { rerender } = render(<Tree isOpen />);
		await flushClose();

		rerender(<Tree isOpen={false} />);
		await flushClose();

		expect(screen.queryByText('inner content')).not.toBeInTheDocument();
		expect(log).toEqual([]);
	});

	it('should report the exit of a `Dialog` when the layer around it is a `Dialog`', async () => {
		const log: string[] = [];
		function Tree({ isOpen }: { isOpen: boolean }) {
			return (
				<Dialog isOpen={isOpen} label="outer" onClose={noop}>
					<button type="button">Close</button>
					<InnerDialog isOpen={isOpen} log={log} />
				</Dialog>
			);
		}
		const { rerender } = render(<Tree isOpen />);
		await flushClose();

		rerender(<Tree isOpen={false} />);
		await flushClose();

		expect(screen.queryByText('inner content')).not.toBeInTheDocument();
		expect(log).toEqual(['inner onExitFinish']);
	});

	// The outer popover hides the popovers inside it, which the inner popover sees as a close
	// by the browser.
	it('should get `onClose` and report its exit when the layer around it is a `Popover`', async () => {
		const log: string[] = [];
		function Tree({ isOpen }: { isOpen: boolean }) {
			return (
				<Popover isOpen={isOpen} role="dialog" label="outer" mode="manual" onClose={noop}>
					<Inner isOpen={isOpen} log={log} />
				</Popover>
			);
		}
		const { rerender } = render(<Tree isOpen />);
		await flushClose();

		rerender(<Tree isOpen={false} />);
		await flushClose();

		expect(screen.queryByText('inner content')).not.toBeInTheDocument();
		expect(log).toEqual(['inner onClose', 'inner onExitFinish']);
	});
});
