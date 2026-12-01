/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import {
	Fragment,
	type KeyboardEvent,
	type ReactNode,
	StrictMode,
	Suspense,
	useEffect,
	useRef,
	useState,
} from 'react';
import { flushSync } from 'react-dom';

import { cssMap, jsx } from '@compiled/react';
import { bind } from 'bind-event-listener';

import { token } from '@atlaskit/tokens';
import { Dialog } from '@atlaskit/top-layer/dialog-content';
import { Popover } from '@atlaskit/top-layer/popover/popover';

const styles = cssMap({
	controls: {
		display: 'flex',
		flexWrap: 'wrap',
		gap: token('space.100'),
		paddingBlock: token('space.100'),
	},
	surface: {
		display: 'flex',
		flexDirection: 'column',
		gap: token('space.100'),
		boxSizing: 'border-box',
		inlineSize: '360px',
		paddingBlock: token('space.150'),
		paddingInline: token('space.150'),
		backgroundColor: token('elevation.surface.overlay'),
		boxShadow: token('elevation.shadow.overlay'),
		color: token('color.text'),
		font: token('font.body'),
	},
});

// Shorter than the exit animation, so the open comes during the exit.
const reopenDelay = 50;
const suspendTime = 300;
// Long enough for the browser to move the lost focus to the body.
const unmountDelay = 100;
// A key that types nothing. A text field opens the dialog with it, so it has focus at the open.
const textFieldOpenKey = 'F8';

// Makes `SuspendsOnRequest` suspend for `suspendTime`.
const suspender = (() => {
	const state: { waiting: Promise<void> | null } = { waiting: null };
	return {
		start(): void {
			state.waiting = new Promise((resolve) => {
				setTimeout(() => {
					state.waiting = null;
					resolve();
				}, suspendTime);
			});
		},
		read(): void {
			if (state.waiting) {
				throw state.waiting;
			}
		},
	};
})();

// `renderCount` only makes React render this again.
function SuspendsOnRequest(_: { renderCount: number }): ReactNode {
	suspender.read();
	return null;
}

/**
 * A button that tracks its focus in React state, as a component with a focus style does (for example
 * `react-select`). `focus-count` and `blur-count` count the React `onFocus` and `onBlur` calls, and
 * `is-focused` shows the state.
 */
function FocusTrackingButton({
	testId,
	onClick,
	children,
}: {
	testId: string;
	onClick: () => void;
	children: ReactNode;
}): ReactNode {
	const [focusCount, setFocusCount] = useState(0);
	const [blurCount, setBlurCount] = useState(0);
	const [isFocused, setIsFocused] = useState(false);
	return (
		<span>
			<button
				type="button"
				data-testid={testId}
				onClick={onClick}
				onFocus={() => {
					setFocusCount((count) => count + 1);
					setIsFocused(true);
				}}
				onBlur={() => {
					setBlurCount((count) => count + 1);
					setIsFocused(false);
				}}
			>
				{children}
			</button>
			<output data-testid={`${testId}-focus-count`}>{focusCount}</output>
			<output data-testid={`${testId}-blur-count`}>{blurCount}</output>
			<output data-testid={`${testId}-is-focused`}>{String(isFocused)}</output>
		</span>
	);
}

/**
 * A button that counts the native `focus` and `blur` events on it, in
 * `<testId>-native-focus-count` and `<testId>-native-blur-count`. React does not see the events in
 * the part of a commit where its event system is off. A native listener sees each one.
 */
function NativeFocusCountingButton({
	testId,
	onClick,
	children,
}: {
	testId: string;
	onClick: () => void;
	children: ReactNode;
}): ReactNode {
	const buttonRef = useRef<HTMLButtonElement>(null);
	const focusCountRef = useRef<HTMLOutputElement>(null);
	const blurCountRef = useRef<HTMLOutputElement>(null);

	useEffect(() => {
		const button = buttonRef.current;
		if (!button) {
			return;
		}
		function countInto({ output }: { output: HTMLOutputElement | null }): void {
			if (output) {
				output.textContent = String(Number(output.textContent) + 1);
			}
		}
		const unbindFocus = bind(button, {
			type: 'focus',
			listener: () => countInto({ output: focusCountRef.current }),
		});
		const unbindBlur = bind(button, {
			type: 'blur',
			listener: () => countInto({ output: blurCountRef.current }),
		});
		return () => {
			unbindFocus();
			unbindBlur();
		};
	}, []);

	return (
		<span>
			<button type="button" data-testid={testId} onClick={onClick} ref={buttonRef}>
				{children}
			</button>
			<output data-testid={`${testId}-native-focus-count`} ref={focusCountRef}>
				0
			</output>
			<output data-testid={`${testId}-native-blur-count`} ref={blurCountRef}>
				0
			</output>
		</span>
	);
}

/**
 * When and how a modal `Dialog` returns focus as it closes. The opener tracks its focus in React
 * state, so the tests can tell whether React saw the focus return.
 *
 * The dialog can close in several ways: `isOpen` turns `false` (from a press, a timer or a promise),
 * or its owner unmounts it while it is open. See `notes/decisions/focus-return-after-the-commit.md`.
 *
 * - `text-opener` and `textarea-opener` are text fields that open the dialog with F8. The tests
 *   check that typed keys reach the field after the dialog closes.
 * - `open-other` opens the other dialog above this one. `close-first-from-other` then closes this
 *   dialog while the other one stays open, and counts the native focus events on itself.
 * - `exit-count` counts the `onExitFinish` calls.
 * - `open-in-next-task` shows whether the native dialog was still open in the task after "Close".
 * - `has-exit-animation-at-toggle` shows whether the exit animation had started at the closed
 *   `toggle` of the dialog.
 */
export default function TestingDialogFocusReturnTiming(): ReactNode {
	const [isStrictMode, setIsStrictMode] = useState(false);
	const [isAnimated, setIsAnimated] = useState(false);
	const [shouldFocusOutsideInEffect, setShouldFocusOutsideInEffect] = useState(false);
	// The first open mounts the `Dialog` open. "Unmount" removes it while it is open.
	const [isMounted, setIsMounted] = useState(false);
	const [isOpen, setIsOpen] = useState(false);
	const [hasOpener, setHasOpener] = useState(true);
	const [hasRemovableButton, setHasRemovableButton] = useState(true);
	const [isInnerOpen, setIsInnerOpen] = useState(false);
	const [isPopoverOpen, setIsPopoverOpen] = useState(false);
	const [isOtherOpen, setIsOtherOpen] = useState(false);
	const [exitCount, setExitCount] = useState(0);
	const [suspendCount, setSuspendCount] = useState(0);
	const dialogRef = useRef<HTMLDialogElement>(null);
	const outsideRef = useRef<HTMLButtonElement>(null);
	const openInNextTaskRef = useRef<HTMLOutputElement>(null);
	const hasExitAnimationAtToggleRef = useRef<HTMLOutputElement>(null);

	// Records whether the exit animation of the dialog has started at its closed `toggle`. `toggle`
	// does not bubble, so listen in the capture phase.
	useEffect(
		() =>
			bind(document, {
				type: 'toggle',
				listener(event) {
					const dialog = dialogRef.current;
					if (!dialog || event.target !== dialog || !hasExitAnimationAtToggleRef.current) {
						return;
					}
					if (event instanceof ToggleEvent && event.newState === 'closed') {
						hasExitAnimationAtToggleRef.current.textContent = String(
							dialog.getAnimations().some((animation) => animation instanceof CSSAnimation),
						);
					}
				},
				options: { capture: true },
			}),
		[],
	);

	function open(): void {
		setIsMounted(true);
		setIsOpen(true);
	}

	function close(): void {
		setIsOpen(false);
	}

	function openFromTextField(event: KeyboardEvent<HTMLElement>): void {
		if (event.key === textFieldOpenKey) {
			open();
		}
	}

	// Records whether the native dialog is still open in the task after the one that closes it.
	function closeAndRecordNativeState(): void {
		const dialog = dialogRef.current;
		close();
		setTimeout(() => {
			if (openInNextTaskRef.current) {
				openInNextTaskRef.current.textContent = String(dialog?.open);
			}
		}, 0);
	}

	// Product code that moves focus in an effect of the commit that closes the dialog.
	const isShown = isMounted && isOpen;
	useEffect(() => {
		if (shouldFocusOutsideInEffect && !isShown) {
			outsideRef.current?.focus();
		}
	}, [shouldFocusOutsideInEffect, isShown]);

	const layer = isMounted ? (
		<Suspense fallback={<p data-testid="fallback">Loading</p>}>
			<Dialog
				ref={dialogRef}
				isOpen={isOpen}
				onClose={close}
				onExitFinish={() => setExitCount((count) => count + 1)}
				shouldAnimate={isAnimated}
				label="Dialog"
				testId="dialog"
			>
				<div css={styles.surface} data-testid="content">
					<p data-testid="text">A press on this text puts focus on the dialog.</p>
					<button type="button" data-testid="close" onClick={closeAndRecordNativeState}>
						Close
					</button>
					<button type="button" data-testid="unmount" onClick={() => setIsMounted(false)}>
						Unmount
					</button>
					<button type="button" data-testid="close-in-timeout" onClick={() => setTimeout(close, 0)}>
						Close in a timer
					</button>
					<button
						type="button"
						data-testid="close-in-promise"
						onClick={() => {
							Promise.resolve().then(close);
						}}
					>
						Close in a promise
					</button>
					<button
						type="button"
						data-testid="close-and-reopen"
						onClick={() => {
							// Two commits in one task.
							flushSync(close);
							flushSync(open);
						}}
					>
						Close and open again
					</button>
					<button
						type="button"
						data-testid="close-and-reopen-during-exit"
						onClick={() => {
							close();
							setTimeout(open, reopenDelay);
						}}
					>
						Close, and open again during the exit
					</button>
					<button
						type="button"
						data-testid="close-and-open-other"
						onClick={() => {
							// One commit closes this dialog and opens the other one.
							close();
							setIsOtherOpen(true);
						}}
					>
						Close, and open the other dialog
					</button>
					<button type="button" data-testid="open-other" onClick={() => setIsOtherOpen(true)}>
						Open the other dialog above this one
					</button>
					<button type="button" data-testid="remove-opener" onClick={() => setHasOpener(false)}>
						Remove the opener
					</button>
					{hasRemovableButton ? (
						<Fragment>
							<button
								type="button"
								data-testid="remove-focused"
								onClick={() => setHasRemovableButton(false)}
							>
								Remove this button
							</button>
							<button
								type="button"
								data-testid="remove-focused-then-unmount"
								onClick={() => {
									setHasRemovableButton(false);
									setTimeout(() => setIsMounted(false), unmountDelay);
								}}
							>
								Remove this button, then unmount
							</button>
						</Fragment>
					) : null}
					<button
						type="button"
						data-testid="suspend"
						onClick={() => {
							suspender.start();
							setSuspendCount((count) => count + 1);
						}}
					>
						Suspend
					</button>
					<SuspendsOnRequest renderCount={suspendCount} />
					<FocusTrackingButton testId="inner-opener" onClick={() => setIsInnerOpen(true)}>
						Open the inner dialog
					</FocusTrackingButton>
					<Dialog
						isOpen={isInnerOpen}
						onClose={() => setIsInnerOpen(false)}
						label="Inner dialog"
						testId="inner-dialog"
					>
						<div css={styles.surface}>
							<button type="button" data-testid="close-inner" onClick={() => setIsInnerOpen(false)}>
								Close the inner dialog
							</button>
							<button type="button" data-testid="close-outer-from-inner" onClick={close}>
								Close the outer dialog
							</button>
						</div>
					</Dialog>
					<FocusTrackingButton testId="popover-opener" onClick={() => setIsPopoverOpen(true)}>
						Open the popover
					</FocusTrackingButton>
					<Popover
						isOpen={isPopoverOpen}
						onClose={() => setIsPopoverOpen(false)}
						mode="manual"
						role="dialog"
						label="Popover"
						testId="popover"
					>
						<div css={styles.surface}>
							<button
								type="button"
								data-testid="close-popover"
								onClick={() => setIsPopoverOpen(false)}
							>
								Close the popover
							</button>
							<button type="button" data-testid="close-dialog-from-popover" onClick={close}>
								Close the dialog
							</button>
							<button
								type="button"
								data-testid="close-both-from-popover"
								onClick={() => {
									setIsPopoverOpen(false);
									close();
								}}
							>
								Close the popover and the dialog
							</button>
						</div>
					</Popover>
				</div>
			</Dialog>
		</Suspense>
	) : null;

	return (
		<div>
			<div css={styles.controls}>
				<label>
					<input
						type="checkbox"
						data-testid="is-strict-mode"
						checked={isStrictMode}
						onChange={(event) => setIsStrictMode(event.target.checked)}
					/>
					StrictMode
				</label>
				<label>
					<input
						type="checkbox"
						data-testid="is-animated"
						checked={isAnimated}
						onChange={(event) => setIsAnimated(event.target.checked)}
					/>
					Animated
				</label>
				<label>
					<input
						type="checkbox"
						data-testid="should-focus-outside-in-effect"
						checked={shouldFocusOutsideInEffect}
						onChange={(event) => setShouldFocusOutsideInEffect(event.target.checked)}
					/>
					Focus "Outside" in an effect of the close
				</label>
			</div>
			<div css={styles.controls}>
				{hasOpener ? (
					<FocusTrackingButton testId="opener" onClick={open}>
						Open the dialog
					</FocusTrackingButton>
				) : null}
				<button type="button" data-testid="outside" ref={outsideRef}>
					Outside
				</button>
				<input
					type="text"
					data-testid="text-opener"
					aria-label="Text field opener"
					onKeyDown={openFromTextField}
				/>
				<textarea
					data-testid="textarea-opener"
					aria-label="Text area opener"
					onKeyDown={openFromTextField}
				/>
			</div>
			<output data-testid="exit-count">{exitCount}</output>
			<output data-testid="open-in-next-task" ref={openInNextTaskRef} />
			<output data-testid="has-exit-animation-at-toggle" ref={hasExitAnimationAtToggleRef} />
			{isStrictMode ? <StrictMode>{layer}</StrictMode> : layer}
			{/* After the first dialog, so it shows after that dialog has queued its close. */}
			<Dialog
				isOpen={isOtherOpen}
				onClose={() => setIsOtherOpen(false)}
				label="Other dialog"
				testId="other-dialog"
			>
				<div css={styles.surface}>
					<button type="button" data-testid="close-other" onClick={() => setIsOtherOpen(false)}>
						Close the other dialog
					</button>
					<NativeFocusCountingButton testId="close-first-from-other" onClick={close}>
						Close the first dialog
					</NativeFocusCountingButton>
				</div>
			</Dialog>
		</div>
	);
}
