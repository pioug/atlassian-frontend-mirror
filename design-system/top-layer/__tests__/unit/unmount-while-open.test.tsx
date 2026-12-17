import React, { type ReactNode, useRef, useState } from 'react';

import { screen } from '@atlassian/testing-library/screen';
import { act, render } from '@atlassian/testing-library/testing-library/react';
import { userEvent } from '@atlassian/testing-library/user-event';

import { Dialog } from '../../src/dialog/dialog-content';
import { Popover } from '../../src/popover/popover';
import { type TPopoverCloseReason } from '../../src/popover/types';
import { useManualLightDismiss } from '../../src/use-manual-light-dismiss';

/**
 * Smoke tests for a layer that the consumer mounts only while it is open:
 * `{isOpen && <Popover isOpen />}`. This is not the supported pattern (the exit animation cannot
 * play), but it must not break the layer stack or lose focus. The browser tests are in
 * `__tests__/playwright/unmount-while-open.spec.tsx`.
 */

type TMode = 'auto' | 'manual';

// Focus returns in a microtask after the commit that hides the layer.
async function flushFocusReturn(): Promise<void> {
	await act(async () => {
		await Promise.resolve();
	});
}

// The browser sends `toggle` in a task, so `onClose` after an Escape waits for it.
async function flushToggle(): Promise<void> {
	await act(async () => {
		await new Promise((resolve) => setTimeout(resolve, 0));
	});
	await flushFocusReturn();
}

async function pressEscape(): Promise<void> {
	await userEvent.keyboard('{Escape}');
}

function press({ name }: { name: string }): void {
	const button = screen.getByRole('button', { name });
	act(() => {
		button.focus();
		button.click();
	});
}

/**
 * A popover that is mounted only while it is open. "Done" closes it. "Done and open dialog" also
 * opens a modal dialog in the same commit, as a menu item can.
 */
function Subject({
	mode,
	onClose,
}: {
	mode: TMode;
	onClose?: (args: { reason: TPopoverCloseReason }) => void;
}): ReactNode {
	const [isOpen, setIsOpen] = useState(false);
	const [isDialogOpen, setIsDialogOpen] = useState(false);
	const popoverRef = useRef<HTMLDivElement>(null);
	function close({ reason }: { reason: TPopoverCloseReason }): void {
		onClose?.({ reason });
		setIsOpen(false);
	}
	useManualLightDismiss({ isOpen: mode === 'manual' && isOpen, popoverRef, onClose: close });
	return (
		<>
			<button type="button" onClick={() => setIsOpen(true)}>
				Trigger
			</button>
			<button type="button">Outside</button>
			{isOpen && (
				<Popover
					ref={popoverRef}
					mode={mode}
					isOpen
					onClose={mode === 'auto' ? close : undefined}
					role="dialog"
					label="Subject"
					testId="subject"
				>
					<button type="button" onClick={() => setIsOpen(false)}>
						Done
					</button>
					<button
						type="button"
						onClick={() => {
							setIsOpen(false);
							setIsDialogOpen(true);
						}}
					>
						Done and open dialog
					</button>
				</Popover>
			)}
			<Dialog isOpen={isDialogOpen} onClose={() => setIsDialogOpen(false)} label="Other dialog">
				<button type="button" onClick={() => setIsDialogOpen(false)}>
					Close dialog
				</button>
			</Dialog>
		</>
	);
}

function openSubject(): void {
	press({ name: 'Trigger' });
	expect(screen.getByTestId('subject')).toBeInTheDocument();
	act(() => {
		screen.getByRole('button', { name: 'Done' }).focus();
	});
}

/**
 * An `auto` popover that stays open, with an `auto` popover inside it that is mounted only while
 * it is open. The browser returns focus only for the first popover in an `auto` stack.
 */
function NestedSubject({ onOuterClose }: { onOuterClose: () => void }): ReactNode {
	const [isInnerOpen, setIsInnerOpen] = useState(false);
	return (
		<Popover isOpen onClose={onOuterClose} role="dialog" label="Outer" testId="outer">
			<button type="button" onClick={() => setIsInnerOpen(true)}>
				Inner trigger
			</button>
			{isInnerOpen && (
				<Popover
					isOpen
					onClose={() => setIsInnerOpen(false)}
					role="dialog"
					label="Inner"
					testId="inner"
				>
					<button type="button" onClick={() => setIsInnerOpen(false)}>
						Inner done
					</button>
				</Popover>
			)}
		</Popover>
	);
}

function DialogSubject(): ReactNode {
	const [isOpen, setIsOpen] = useState(false);
	return (
		<>
			<button type="button" onClick={() => setIsOpen(true)}>
				Trigger
			</button>
			{isOpen && (
				<Dialog isOpen onClose={() => setIsOpen(false)} label="Subject" testId="subject">
					<button type="button" onClick={() => setIsOpen(false)}>
						Done
					</button>
				</Dialog>
			)}
		</>
	);
}

type TInnerLayer = 'manual-popover' | 'dialog';

/**
 * A modal dialog that stays open, with a layer inside it that is mounted only while it is open.
 * The inner layer closes on Escape: a `manual` popover through `useManualLightDismiss`, or a
 * dialog through its `onClose`.
 */
function InDialogSubject({
	innerLayer,
	onDialogClose,
}: {
	innerLayer: TInnerLayer;
	onDialogClose: () => void;
}): ReactNode {
	const [isInnerOpen, setIsInnerOpen] = useState(false);
	const popoverRef = useRef<HTMLDivElement>(null);
	useManualLightDismiss({
		isOpen: innerLayer === 'manual-popover' && isInnerOpen,
		popoverRef,
		onClose: () => setIsInnerOpen(false),
	});
	return (
		<Dialog isOpen onClose={onDialogClose} label="Outer dialog">
			<button type="button" onClick={() => setIsInnerOpen(true)}>
				Inner trigger
			</button>
			{isInnerOpen && innerLayer === 'manual-popover' && (
				<Popover ref={popoverRef} mode="manual" isOpen role="dialog" label="Inner" testId="inner">
					<button type="button">Inner content</button>
				</Popover>
			)}
			{isInnerOpen && innerLayer === 'dialog' && (
				<Dialog isOpen onClose={() => setIsInnerOpen(false)} label="Inner" testId="inner">
					<button type="button">Inner content</button>
				</Dialog>
			)}
		</Dialog>
	);
}

describe('a layer that unmounts while it is open', () => {
	let consoleError: jest.SpyInstance;
	beforeEach(() => {
		consoleError = jest.spyOn(console, 'error');
	});
	afterEach(() => {
		expect(consoleError).not.toHaveBeenCalled();
		consoleError.mockRestore();
	});

	describe.each<TMode>(['auto', 'manual'])('Popover mode="%s"', (mode) => {
		it('shows when it mounts, and opens again after each unmount', async () => {
			render(<Subject mode={mode} />);

			for (let round = 0; round < 3; round += 1) {
				openSubject();
				expect(screen.getByTestId('subject')).toHaveAttribute('data-top-layer-open-requested');
				expect(screen.getByTestId('subject').matches(':popover-open')).toBe(true);

				press({ name: 'Done' });
				await flushFocusReturn();
				expect(screen.queryByTestId('subject')).not.toBeInTheDocument();
			}
		});

		it('returns focus to the trigger when it unmounts with focus inside', async () => {
			render(<Subject mode={mode} />);
			openSubject();

			press({ name: 'Done' });
			await flushFocusReturn();

			expect(screen.getByRole('button', { name: 'Trigger' })).toHaveFocus();
		});

		it('returns focus to the trigger when Escape closes it and the owner unmounts it', async () => {
			const onClose = jest.fn();
			render(<Subject mode={mode} onClose={onClose} />);
			openSubject();

			await pressEscape();
			await flushToggle();

			expect(onClose).toHaveBeenCalledWith({ reason: 'escape' });
			expect(screen.queryByTestId('subject')).not.toBeInTheDocument();
			expect(screen.getByRole('button', { name: 'Trigger' })).toHaveFocus();
		});

		it('calls no focus when its trigger unmounts with it', async () => {
			const { unmount } = render(<Subject mode={mode} />);
			openSubject();
			const focus = jest.spyOn(HTMLElement.prototype, 'focus');

			unmount();
			await flushFocusReturn();

			expect(focus).not.toHaveBeenCalled();
			focus.mockRestore();
		});

		it('does not move focus that left the popover before the unmount', async () => {
			render(<Subject mode={mode} />);
			openSubject();
			const outside = screen.getByRole('button', { name: 'Outside' });

			act(() => {
				outside.focus();
				screen.getByRole('button', { name: 'Done' }).click();
			});
			await flushFocusReturn();

			expect(outside).toHaveFocus();
		});

		it('returns focus first when a modal dialog opens in the same commit, so the dialog returns focus to the trigger', async () => {
			render(<Subject mode={mode} />);
			openSubject();

			press({ name: 'Done and open dialog' });
			await flushFocusReturn();
			expect(screen.getByRole('button', { name: 'Close dialog' })).toHaveFocus();

			press({ name: 'Close dialog' });
			await flushFocusReturn();

			expect(screen.getByRole('button', { name: 'Trigger' })).toHaveFocus();
		});
	});

	it('Popover mode="manual": returns no focus after a light dismiss, as native light dismiss', async () => {
		const onClose = jest.fn();
		render(<Subject mode="manual" onClose={onClose} />);
		openSubject();
		const outside = screen.getByRole('button', { name: 'Outside' });

		act(() => {
			outside.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, cancelable: true }));
			outside.dispatchEvent(new MouseEvent('pointerup', { bubbles: true, cancelable: true }));
			outside.dispatchEvent(
				new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }),
			);
		});
		// The light dismiss asks in a task after the press.
		await flushToggle();

		expect(onClose).toHaveBeenCalledWith({ reason: 'light-dismiss' });
		expect(screen.queryByTestId('subject')).not.toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'Trigger' })).not.toHaveFocus();
	});

	describe('a nested Popover', () => {
		it('returns focus into the outer popover when it unmounts with focus inside', async () => {
			render(<NestedSubject onOuterClose={jest.fn()} />);
			press({ name: 'Inner trigger' });
			expect(screen.getByTestId('inner').matches(':popover-open')).toBe(true);

			press({ name: 'Inner done' });
			await flushFocusReturn();

			expect(screen.queryByTestId('inner')).not.toBeInTheDocument();
			expect(screen.getByRole('button', { name: 'Inner trigger' })).toHaveFocus();
		});

		it('leaves the next Escape to the outer popover', async () => {
			const onOuterClose = jest.fn();
			render(<NestedSubject onOuterClose={onOuterClose} />);
			press({ name: 'Inner trigger' });
			press({ name: 'Inner done' });
			await flushFocusReturn();

			await pressEscape();
			await flushToggle();

			expect(onOuterClose).toHaveBeenCalledTimes(1);
			expect(onOuterClose).toHaveBeenCalledWith({ reason: 'escape' });
		});
	});

	describe.each<TInnerLayer>(['manual-popover', 'dialog'])(
		'a %s inside a modal dialog',
		(innerLayer) => {
			it('closes on the first Escape, and leaves the next Escape to the dialog, after each unmount', async () => {
				const onDialogClose = jest.fn();
				render(<InDialogSubject innerLayer={innerLayer} onDialogClose={onDialogClose} />);

				for (let round = 0; round < 2; round += 1) {
					press({ name: 'Inner trigger' });
					act(() => {
						screen.getByRole('button', { name: 'Inner content' }).focus();
					});

					await pressEscape();
					await flushToggle();
					expect(screen.queryByTestId('inner')).not.toBeInTheDocument();
					expect(screen.getByRole('button', { name: 'Inner trigger' })).toHaveFocus();
					expect(onDialogClose).not.toHaveBeenCalled();
				}

				await pressEscape();
				await flushToggle();
				expect(onDialogClose).toHaveBeenCalledTimes(1);
				expect(onDialogClose).toHaveBeenCalledWith({ reason: 'escape' });
			});
		},
	);

	describe('Dialog', () => {
		it('opens again after each unmount, and returns focus to the trigger', async () => {
			render(<DialogSubject />);

			for (let round = 0; round < 3; round += 1) {
				press({ name: 'Trigger' });
				expect(screen.getByRole('dialog', { name: 'Subject' })).toHaveAttribute('open');

				press({ name: 'Done' });
				await flushFocusReturn();

				expect(screen.queryByRole('dialog', { name: 'Subject' })).not.toBeInTheDocument();
				expect(screen.getByRole('button', { name: 'Trigger' })).toHaveFocus();
			}
		});
	});
});
