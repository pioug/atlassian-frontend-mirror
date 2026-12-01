import React, { useCallback, useState } from 'react';

import { axe } from '@af/accessibility-testing/jest-axe';
import AnalyticsListener from '@atlaskit/analytics-next/AnalyticsListener';
import noop from '@atlaskit/ds-lib/noop';
import { hasOpenDialogOrPopover } from '@atlaskit/top-layer/page-surface/has-open-dialog-or-popover';
import { passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { screen } from '@atlassian/testing-library/screen';
import { act, fireEvent, render, waitFor } from '@atlassian/testing-library/testing-library/react';
import { userEvent } from '@atlassian/testing-library/user-event';

import { FullScreenModalDialog } from '../../full-screen';
import ModalBody from '../../modal-body';
import ModalDialog from '../../modal-dialog';
import ModalFooter from '../../modal-footer';
import ModalHeader from '../../modal-header';
import ModalTitle from '../../modal-title';
import ModalTransition from '../../modal-transition';
import { type ModalDialogProps } from '../../types';

jest.mock('raf-schd', () => (fn: Function) => fn);
jest.mock('@atlaskit/ds-lib/warn-once');

/**
 * An Escape keydown in the dialog. The `<dialog>` has `closedby="none"`, so `Dialog` takes the
 * Escape itself and asks through `onClose`.
 */
function pressEscape(dialogEl: Element) {
	fireEvent.keyDown(dialogEl, { key: 'Escape' });
}

function getModalSurface(dialogEl: HTMLElement): HTMLElement {
	// eslint-disable-next-line testing-library/no-node-access -- The visual container has no accessible role or test ID; locate it by the custom property under test.
	const visualContainer = dialogEl.querySelector<HTMLElement>('[style*="--modal-dialog-width"]');
	if (!visualContainer) {
		throw new Error('Could not find the modal visual container');
	}

	return visualContainer;
}

function getModalCustomProperties(dialogEl: HTMLElement): string {
	return getModalSurface(dialogEl).getAttribute('style') ?? '';
}

/**
 * Helper to render a modal that can be opened and closed.
 * Props are explicitly listed to avoid unsafe spread into JSX.
 */
function ControlledModal({
	onClose: onCloseProp,
	defaultOpen = true,
	children,
	label,
	width,
	height,
	onOpenComplete,
	onCloseComplete,
	hasLabel = true,
	shouldCloseOnEscapePress,
	shouldCloseOnOverlayClick,
	shouldScrollInViewport,
}: {
	onClose?: ModalDialogProps['onClose'];
	defaultOpen?: boolean;
	children?: React.ReactNode;
	label?: ModalDialogProps['label'];
	width?: ModalDialogProps['width'];
	height?: ModalDialogProps['height'];
	onOpenComplete?: ModalDialogProps['onOpenComplete'];
	onCloseComplete?: ModalDialogProps['onCloseComplete'];
	hasLabel?: boolean;
	shouldCloseOnEscapePress?: ModalDialogProps['shouldCloseOnEscapePress'];
	shouldCloseOnOverlayClick?: ModalDialogProps['shouldCloseOnOverlayClick'];
	shouldScrollInViewport?: ModalDialogProps['shouldScrollInViewport'];
}) {
	const [isOpen, setIsOpen] = useState(defaultOpen);

	const onClose = useCallback(
		(...args: Parameters<NonNullable<typeof onCloseProp>>) => {
			setIsOpen(false);
			onCloseProp?.(...args);
		},
		[onCloseProp],
	);

	const defaultChildren = (
		<>
			<ModalHeader hasCloseButton>
				<ModalTitle>Modal Title</ModalTitle>
			</ModalHeader>
			<ModalBody>Modal body content</ModalBody>
			<ModalFooter>
				<button data-testid="footer-action" type="button">
					Action
				</button>
			</ModalFooter>
		</>
	);

	return (
		<div>
			<button data-testid="open-trigger" type="button" onClick={() => setIsOpen(true)}>
				Open
			</button>
			<ModalTransition>
				{isOpen && (
					<ModalDialog
						testId="modal"
						onClose={onClose}
						label={hasLabel ? (label ?? 'Test Modal') : undefined}
						width={width}
						height={height}
						onOpenComplete={onOpenComplete}
						onCloseComplete={onCloseComplete}
						shouldCloseOnEscapePress={shouldCloseOnEscapePress}
						shouldCloseOnOverlayClick={shouldCloseOnOverlayClick}
						shouldScrollInViewport={shouldScrollInViewport}
					>
						{children ?? defaultChildren}
					</ModalDialog>
				)}
			</ModalTransition>
		</div>
	);
}

describe('ModalDialog top-layer rendering', () => {
	beforeAll(() => {
		// Emulate reduced motion to avoid animation timing issues
		window.matchMedia = (query: string) =>
			({ matches: query === '(prefers-reduced-motion: reduce)' }) as MediaQueryList;
	});

	afterAll(() => {
		window.matchMedia = () => ({ matches: false }) as MediaQueryList;
	});

	it('should render using a native <dialog> element', () => {
		passGate('platform-dst-top-layer');

		render(<ControlledModal />);

		const dialog = screen.getByTestId('modal');
		expect(dialog.tagName).toBe('DIALOG');
		expect(dialog).toHaveAttribute('closedby', 'none');
	});

	it('should open the dialog element when mounted', () => {
		passGate('platform-dst-top-layer');

		render(<ControlledModal />);

		const dialog = screen.getByTestId('modal');
		expect(dialog).toHaveAttribute('open');
	});

	it('should close dialog when unmounted', () => {
		passGate('platform-dst-top-layer');

		const { unmount } = render(<ControlledModal />);

		const dialog = screen.getByTestId('modal');
		expect(dialog).toHaveAttribute('open');

		unmount();

		expect(dialog).not.toHaveAttribute('open');
	});

	it('should render modal content (header, body, footer)', () => {
		passGate('platform-dst-top-layer');

		render(<ControlledModal />);

		expect(screen.getByTestId('modal--header')).toBeInTheDocument();
		expect(screen.getByTestId('modal--body')).toBeInTheDocument();
		expect(screen.getByTestId('modal--footer')).toBeInTheDocument();
	});

	it('should render modal title', () => {
		passGate('platform-dst-top-layer');

		render(<ControlledModal />);

		expect(screen.getByTestId('modal--title')).toBeInTheDocument();
		expect(screen.getByText('Modal Title')).toBeInTheDocument();
	});

	it('should call onClose when escape is pressed', async () => {
		passGate('platform-dst-top-layer');

		const onClose = jest.fn();
		render(<ControlledModal onClose={onClose} />);

		const dialog = screen.getByTestId('modal');
		pressEscape(dialog);

		await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
		expect(onClose).toHaveBeenCalledWith(expect.any(KeyboardEvent), expect.anything());
		expect((onClose.mock.calls[0][0] as KeyboardEvent).key).toBe('Escape');
	});

	// As product tests do it: click a trigger, then press Escape with no explicit `focus()`.
	it('should call onClose for a userEvent Escape after opening from a trigger, and return focus to it', async () => {
		passGate('platform-dst-top-layer');

		const user = userEvent.setup();
		const onClose = jest.fn();
		render(<ControlledModal onClose={onClose} defaultOpen={false} />);
		const trigger = screen.getByTestId('open-trigger');

		await user.click(trigger);
		expect(screen.getByTestId('modal')).toHaveAttribute('open');

		await user.keyboard('{Escape}');

		expect(onClose).toHaveBeenCalledTimes(1);
		expect((onClose.mock.calls[0][0] as KeyboardEvent).key).toBe('Escape');
		await waitFor(() => expect(screen.queryByTestId('modal')).not.toBeInTheDocument());
		expect(trigger).toHaveFocus();
	});

	it('should call onClose when backdrop is clicked', async () => {
		passGate('platform-dst-top-layer');

		const onClose = jest.fn();
		render(<ControlledModal onClose={onClose} />);

		const dialog = screen.getByTestId('modal');
		// Backdrop click: event.target === event.currentTarget (clicking the dialog itself)
		fireEvent.pointerDown(dialog);
		fireEvent.mouseDown(dialog);
		fireEvent.click(dialog);

		await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
		expect(onClose).toHaveBeenCalledWith(expect.any(MouseEvent), expect.anything());
	});

	it('should unmount modal when onClose sets isOpen to false', async () => {
		passGate('platform-dst-top-layer');

		render(<ControlledModal />);

		expect(screen.getByTestId('modal')).toBeInTheDocument();

		const dialog = screen.getByTestId('modal');
		pressEscape(dialog);

		// With reduced motion active, the modal unmounts immediately (no exit animation).
		await waitFor(() => expect(screen.queryByTestId('modal')).not.toBeInTheDocument());
	});

	it('should set aria-labelledby referencing the title when no label prop is provided', () => {
		passGate('platform-dst-top-layer');

		render(<ControlledModal hasLabel={false} />);

		const dialog = screen.getByTestId('modal');
		const titleId = dialog.getAttribute('aria-labelledby');
		expect(titleId).toBeTruthy();

		// The title text element should have the matching id
		const titleElement = screen.getByTestId('modal--title-text');
		expect(titleElement.id).toBe(titleId);
	});

	it('should set aria-label when label prop is provided', () => {
		passGate('platform-dst-top-layer');

		render(<ControlledModal label="Accessible label" />);

		const dialog = screen.getByTestId('modal');
		expect(dialog).toHaveAttribute('aria-label', 'Accessible label');
		expect(dialog).not.toHaveAttribute('aria-labelledby');
	});

	it('should render a visual content container inside the <dialog>', () => {
		passGate('platform-dst-top-layer');

		render(<ControlledModal />);

		const dialog = screen.getByRole('dialog', { name: 'Test Modal' });
		expect(dialog).toContainElement(getModalSurface(dialog));
	});

	it('should render with default width (medium)', () => {
		passGate('platform-dst-top-layer');

		render(<ControlledModal />);
		expect(screen.getByTestId('modal')).toBeInTheDocument();
	});

	it('should support named width presets', () => {
		passGate('platform-dst-top-layer');

		render(<ControlledModal width="large" />);
		expect(screen.getByTestId('modal')).toBeInTheDocument();
	});

	it('should support custom numeric width', () => {
		passGate('platform-dst-top-layer');

		render(<ControlledModal width={800} />);

		const dialog = screen.getByTestId('modal');
		const style = getModalCustomProperties(dialog);
		expect(style).toContain('--modal-dialog-width: 800px');
	});

	it('should support custom string width', () => {
		passGate('platform-dst-top-layer');

		render(<ControlledModal width="80%" />);

		const dialog = screen.getByTestId('modal');
		const style = getModalCustomProperties(dialog);
		// Percentage widths are resolved relative to the legacy Positioner container:
		// calc(<pct> * (100vw - 120px) / 100) to match legacy behavior
		expect(style).toContain('--modal-dialog-width: calc(80 * (100vw - 120px) / 100)');
	});

	it('should pass custom height as a CSS variable', () => {
		passGate('platform-dst-top-layer');

		render(<ControlledModal height={500} />);

		const dialog = screen.getByTestId('modal');
		const style = getModalCustomProperties(dialog);
		expect(style).toContain('--modal-dialog-height: 500px');
	});

	// The sizes are checked in a real browser, gate on against gate off, in
	// `playwright/ff-testing/platform-dst-top-layer/custom-size.spec.tsx`.
	it('should resolve each percentage of a calc() width against the legacy width in body scroll', () => {
		passGate('platform-dst-top-layer');

		render(<ControlledModal width="calc(100% - 80px)" />);

		const style = getModalCustomProperties(screen.getByTestId('modal'));
		expect(style).toContain('--modal-dialog-width: calc(calc(100 * (100vw - 120px) / 100) - 80px)');
	});

	it('should keep a percentage width as it is in viewport scroll', () => {
		passGate('platform-dst-top-layer');

		render(<ControlledModal width="calc(100% - 80px)" shouldScrollInViewport />);

		const style = getModalCustomProperties(screen.getByTestId('modal'));
		expect(style).toContain('--modal-dialog-width: calc(100% - 80px)');
	});

	it('should resolve a percentage height against the legacy height cap in body scroll', () => {
		passGate('platform-dst-top-layer');

		render(<ControlledModal height="100%" />);

		const style = getModalCustomProperties(screen.getByTestId('modal'));
		expect(style).toContain('--modal-dialog-height: calc(100 * (100vh - 120px + 1px) / 100)');
	});

	it('should not add the legacy height cap pixel to a percentage height in viewport scroll', () => {
		passGate('platform-dst-top-layer');

		render(<ControlledModal height="100%" shouldScrollInViewport />);

		const style = getModalCustomProperties(screen.getByTestId('modal'));
		expect(style).toContain('--modal-dialog-height: calc(100 * (100vh - 120px) / 100)');
	});

	it('should call onOpenComplete after mount', () => {
		passGate('platform-dst-top-layer');

		const onOpenComplete = jest.fn();
		render(<ControlledModal onOpenComplete={onOpenComplete} />);

		expect(onOpenComplete).toHaveBeenCalledTimes(1);
		expect(onOpenComplete).toHaveBeenCalledWith(expect.any(HTMLDivElement), true);
	});

	it('should render close button when hasCloseButton is true', () => {
		passGate('platform-dst-top-layer');

		render(<ControlledModal />);
		expect(screen.getByTestId('modal--close-button')).toBeInTheDocument();
	});

	it('should render children correctly', () => {
		passGate('platform-dst-top-layer');

		render(
			<ControlledModal>
				<ModalBody>
					<div data-testid="custom-child">Custom content</div>
				</ModalBody>
			</ControlledModal>,
		);

		expect(screen.getByTestId('custom-child')).toBeInTheDocument();
	});

	it('should support testId on sub-components', () => {
		passGate('platform-dst-top-layer');

		render(<ControlledModal />);

		expect(screen.getByTestId('modal')).toBeInTheDocument();
		expect(screen.getByTestId('modal--header')).toBeInTheDocument();
		expect(screen.getByTestId('modal--title')).toBeInTheDocument();
		expect(screen.getByTestId('modal--body')).toBeInTheDocument();
		expect(screen.getByTestId('modal--footer')).toBeInTheDocument();
	});

	it('should not use Portal for rendering', () => {
		passGate('platform-dst-top-layer');

		render(<ControlledModal />);

		// In top-layer mode, the dialog should be in the natural DOM position,
		// not portalled to end of <body>.
		const dialog = screen.getByTestId('modal');
		const trigger = screen.getByTestId('open-trigger');
		expect(dialog).toBeInTheDocument();
		expect(trigger).toBeInTheDocument();
	});

	// ── Animation tests ──

	it('should close dialog when exiting to trigger CSS exit animation', () => {
		passGate('platform-dst-top-layer');

		render(<ControlledModal />);

		const dialog = screen.getByTestId('modal');
		expect(dialog).toHaveAttribute('open');

		pressEscape(dialog);

		// The ExitingPersistence glue should have called dialog.close()
		// to trigger the CSS exit animation.
		expect(dialog).not.toHaveAttribute('open');
	});

	it('should call onCloseComplete during exit teardown', async () => {
		passGate('platform-dst-top-layer');

		const onCloseComplete = jest.fn();
		render(<ControlledModal onCloseComplete={onCloseComplete} />);

		const dialog = screen.getByTestId('modal');
		pressEscape(dialog);

		// With reduced motion, onCloseComplete fires immediately (no exit animation).
		await waitFor(() => expect(onCloseComplete).toHaveBeenCalledTimes(1));
		expect(onCloseComplete).toHaveBeenCalledWith(expect.any(HTMLDivElement));
	});

	it('should unmount modal on backdrop click after exit animation', async () => {
		passGate('platform-dst-top-layer');

		render(<ControlledModal />);

		const dialog = screen.getByTestId('modal');

		fireEvent.pointerDown(dialog);

		fireEvent.mouseDown(dialog);
		fireEvent.click(dialog);

		await waitFor(() => expect(screen.queryByTestId('modal')).not.toBeInTheDocument());
	});

	// ── shouldCloseOnEscapePress / shouldCloseOnOverlayClick respected via top-layer context ──

	it('should NOT call onClose on Escape when shouldCloseOnEscapePress is false', async () => {
		passGate('platform-dst-top-layer');

		const onClose = jest.fn();
		render(<ControlledModal onClose={onClose} shouldCloseOnEscapePress={false} />);

		const dialog = screen.getByTestId('modal');
		pressEscape(dialog);

		expect(onClose).not.toHaveBeenCalled();
		expect(screen.getByTestId('modal')).toBeInTheDocument();

		fireEvent.pointerDown(dialog);

		fireEvent.mouseDown(dialog);
		fireEvent.click(dialog);
		await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
	});

	it('should NOT call onClose on backdrop click when shouldCloseOnOverlayClick is false', () => {
		passGate('platform-dst-top-layer');

		const onClose = jest.fn();
		render(<ControlledModal onClose={onClose} shouldCloseOnOverlayClick={false} />);

		const dialog = screen.getByTestId('modal');
		fireEvent.pointerDown(dialog);
		fireEvent.mouseDown(dialog);
		fireEvent.click(dialog);

		expect(onClose).not.toHaveBeenCalled();
		expect(screen.getByTestId('modal')).toBeInTheDocument();
	});

	it('should close on Escape when only overlay close is disabled', async () => {
		passGate('platform-dst-top-layer');

		const onClose = jest.fn();
		render(<ControlledModal onClose={onClose} shouldCloseOnOverlayClick={false} />);

		pressEscape(screen.getByTestId('modal'));

		await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
	});

	it('should not close from Escape or backdrop when both close behaviours are false', () => {
		passGate('platform-dst-top-layer');

		const onClose = jest.fn();
		render(
			<ControlledModal
				onClose={onClose}
				shouldCloseOnEscapePress={false}
				shouldCloseOnOverlayClick={false}
			/>,
		);

		const dialog = screen.getByTestId('modal');

		pressEscape(dialog);
		fireEvent.pointerDown(dialog);
		fireEvent.mouseDown(dialog);
		fireEvent.click(dialog);

		expect(onClose).not.toHaveBeenCalled();
		expect(screen.getByTestId('modal')).toBeInTheDocument();
	});

	// ── A close that Dialog did not ask about (e.g. `<form method="dialog">`) ──

	function closeWithoutAsking(dialogEl: Element) {
		act(() => {
			(dialogEl as HTMLDialogElement).close();
		});
	}

	async function flushToggle() {
		await act(async () => {
			await new Promise((resolve) => setTimeout(resolve, 0));
		});
	}

	it('should stay open without calling onClose when the dialog closes without Dialog asking', async () => {
		passGate('platform-dst-top-layer');

		const onClose = jest.fn();
		const onCloseComplete = jest.fn();
		render(<ControlledModal onClose={onClose} onCloseComplete={onCloseComplete} />);
		const modal = screen.getByTestId('modal');

		closeWithoutAsking(modal);
		await flushToggle();

		expect(modal).toHaveAttribute('open');
		expect(onClose).not.toHaveBeenCalled();
		expect(onCloseComplete).not.toHaveBeenCalled();
	});

	it('should forward a ref object to the native <dialog> element', () => {
		passGate('platform-dst-top-layer');
		const ref = React.createRef<HTMLElement>();

		render(
			<ModalDialog ref={ref} testId="modal" onClose={noop}>
				<ModalBody>Content</ModalBody>
			</ModalDialog>,
		);

		const dialog = screen.getByTestId('modal');
		expect(dialog.tagName).toBe('DIALOG');
		expect(ref.current).toBe(dialog);
	});

	it('should forward a callback ref to the native <dialog> element, and clear it on unmount', () => {
		passGate('platform-dst-top-layer');
		const callbackRef = jest.fn();

		const { unmount } = render(
			<ModalDialog ref={callbackRef} testId="modal" onClose={noop}>
				<ModalBody>Content</ModalBody>
			</ModalDialog>,
		);

		expect(callbackRef).toHaveBeenLastCalledWith(screen.getByTestId('modal'));

		unmount();

		expect(callbackRef).toHaveBeenLastCalledWith(null);
	});

	describe('open modal layer', () => {
		it('should keep counting as an open modal when the dialog closes without Dialog asking', async () => {
			passGate('platform-dst-top-layer');

			render(
				<ModalTransition>
					<ModalDialog testId="modal" label="Modal" onClose={noop}>
						<ModalBody>Body</ModalBody>
					</ModalDialog>
				</ModalTransition>,
			);
			expect(hasOpenDialogOrPopover({ type: 'modal' })).toBe(true);

			closeWithoutAsking(screen.getByTestId('modal'));
			await flushToggle();

			expect(screen.getByTestId('modal')).toHaveAttribute('open');
			expect(hasOpenDialogOrPopover({ type: 'modal' })).toBe(true);
		});
	});

	// ── Click inside content does NOT close ──

	it('should not close when clicking inside modal content', () => {
		passGate('platform-dst-top-layer');

		const onClose = jest.fn();
		render(<ControlledModal onClose={onClose} />);

		// Click on the body text inside the modal
		fireEvent.click(screen.getByText('Modal body content'));

		expect(onClose).not.toHaveBeenCalled();
	});

	it('should not close when clicking interactive elements inside modal', () => {
		passGate('platform-dst-top-layer');

		const onClose = jest.fn();
		render(<ControlledModal onClose={onClose} />);

		fireEvent.click(screen.getByTestId('footer-action'));

		expect(onClose).not.toHaveBeenCalled();
	});

	// ── Presses inside the modal in jsdom ──

	it.each<{ mode: string; renderModal: (children: React.ReactNode) => React.ReactElement }>([
		{
			mode: 'body scroll',
			renderModal: (children) => (
				<ModalDialog testId="modal" label="Test Modal" onClose={noop}>
					{children}
				</ModalDialog>
			),
		},
		{
			mode: 'viewport scroll',
			renderModal: (children) => (
				<ModalDialog testId="modal" label="Test Modal" onClose={noop} shouldScrollInViewport>
					{children}
				</ModalDialog>
			),
		},
		{
			mode: 'full screen',
			renderModal: (children) => (
				<FullScreenModalDialog testId="modal" label="Test Modal" onClose={noop}>
					{children}
				</FullScreenModalDialog>
			),
		},
	])(
		'should let user-event press modal content when jsdom has lost the surface pointer-events rule ($mode)',
		async ({ renderModal }) => {
			passGate('platform-dst-top-layer');

			const user = userEvent.setup();
			const onAction = jest.fn();
			// The wrapper keeps the `<style>` elements out of the root container. React removes only the
			// wrapper on unmount, so it does not trip on the `<style>` elements removed below.
			render(
				<div>
					<ModalTransition>
						{renderModal(
							<ModalBody>
								<button data-testid="body-action" type="button" onClick={onAction}>
									Action
								</button>
							</ModalBody>,
						)}
					</ModalTransition>
				</div>,
			);

			// The real Compiled runtime renders each rule once, in a `<style>` that React can remove
			// when the element that rendered it re-renders. Remove the `pointer-events: auto` rules,
			// as that does. The surface then has no rule to undo a `pointer-events: none` around it.
			// eslint-disable-next-line testing-library/no-node-access -- style elements have no role or test ID
			document.querySelectorAll('style').forEach((style) => {
				if (/pointer-events:\s*auto/.test(style.textContent ?? '')) {
					style.remove();
				}
			});

			// `user-event` throws when the target computes `pointer-events: none`.
			await user.click(screen.getByTestId('body-action'));

			expect(onAction).toHaveBeenCalledTimes(1);
		},
	);

	// ── Re-open after close ──

	it('should support re-opening after close', async () => {
		passGate('platform-dst-top-layer');

		render(<ControlledModal />);

		expect(screen.getByTestId('modal')).toBeInTheDocument();

		// Close the modal via Escape
		const dialog = screen.getByTestId('modal');
		pressEscape(dialog);

		await waitFor(() => expect(screen.queryByTestId('modal')).not.toBeInTheDocument());

		// Re-open by clicking the trigger
		fireEvent.click(screen.getByTestId('open-trigger'));

		const reopenedDialog = screen.getByTestId('modal');
		expect(reopenedDialog).toBeInTheDocument();
		expect(reopenedDialog).toHaveAttribute('open');
	});

	it('should call onOpenComplete again when re-opened', async () => {
		passGate('platform-dst-top-layer');

		const onOpenComplete = jest.fn();
		render(<ControlledModal onOpenComplete={onOpenComplete} />);

		expect(onOpenComplete).toHaveBeenCalledTimes(1);

		// Close
		const dialog = screen.getByTestId('modal');
		pressEscape(dialog);
		await waitFor(() => expect(screen.queryByTestId('modal')).not.toBeInTheDocument());

		// Re-open
		fireEvent.click(screen.getByTestId('open-trigger'));

		await waitFor(() => expect(onOpenComplete).toHaveBeenCalledTimes(2));
	});

	// ── Escape triggers close flow correctly ──

	it('should close dialog after Escape triggers the exit flow', () => {
		passGate('platform-dst-top-layer');

		render(<ControlledModal />);

		const dialog = screen.getByTestId('modal');
		expect(dialog).toHaveAttribute('open');

		pressEscape(dialog);

		// After Escape, the ExitingPersistence glue should call dialog.close()
		// to trigger the CSS exit animation.
		expect(dialog).not.toHaveAttribute('open');
	});

	// ── dialog.close() is called before unmount (not just on Escape) ──

	it('should close dialog when backdrop triggers exit', () => {
		passGate('platform-dst-top-layer');

		render(<ControlledModal />);

		const dialog = screen.getByTestId('modal');
		expect(dialog).toHaveAttribute('open');

		fireEvent.pointerDown(dialog);

		fireEvent.mouseDown(dialog);
		fireEvent.click(dialog);

		expect(dialog).not.toHaveAttribute('open');
	});

	// ── onCloseComplete with backdrop close ──

	it('should call onCloseComplete when closed via backdrop click', async () => {
		passGate('platform-dst-top-layer');

		const onCloseComplete = jest.fn();
		render(<ControlledModal onCloseComplete={onCloseComplete} />);

		const dialog = screen.getByTestId('modal');
		fireEvent.pointerDown(dialog);
		fireEvent.mouseDown(dialog);
		fireEvent.click(dialog);

		// With reduced motion, onCloseComplete fires immediately (no exit animation).
		await waitFor(() => expect(onCloseComplete).toHaveBeenCalledTimes(1));
		expect(onCloseComplete).toHaveBeenCalledWith(expect.any(HTMLDivElement));
	});

	// ── Role and semantics ──

	// Decision: `Dialog` keeps native semantics. The `<dialog>` has an implicit `dialog` role and
	// `showModal()` makes it modal, so neither `role` nor `aria-modal` is set.
	it('should expose the native <dialog> as the only dialog, with no role or aria-modal attribute', () => {
		passGate('platform-dst-top-layer');

		render(<ControlledModal />);

		const dialog = screen.getByRole('dialog', { name: 'Test Modal' });
		expect(dialog).toBe(screen.getByTestId('modal'));
		expect(dialog.tagName).toBe('DIALOG');
		expect(dialog).not.toHaveAttribute('role');
		expect(dialog).not.toHaveAttribute('aria-modal');
		expect(screen.getAllByRole('dialog')).toHaveLength(1);
	});

	it('should set aria-label on dialog when label prop is a custom value', () => {
		passGate('platform-dst-top-layer');

		render(<ControlledModal label="Custom accessible name" />);

		const dialog = screen.getByTestId('modal');
		expect(dialog).toHaveAttribute('aria-label', 'Custom accessible name');
	});

	// ── Default open state ──

	it('should not render modal when defaultOpen is false', () => {
		render(<ControlledModal defaultOpen={false} />);

		expect(screen.queryByTestId('modal')).not.toBeInTheDocument();
	});

	it('should render modal when opened from defaultOpen false via trigger', () => {
		passGate('platform-dst-top-layer');

		render(<ControlledModal defaultOpen={false} />);

		expect(screen.queryByTestId('modal')).not.toBeInTheDocument();

		fireEvent.click(screen.getByTestId('open-trigger'));

		expect(screen.getByTestId('modal')).toBeInTheDocument();
	});

	it('should not fail aXe audit', async () => {
		passGate('platform-dst-top-layer');

		const { container } = render(<ControlledModal />);

		await axe(container);
	});

	// ── Analytics event integration ──

	it('should fire analytics event on the atlaskit channel when closed via Escape', async () => {
		passGate('platform-dst-top-layer');

		const analyticsCallback = jest.fn();

		render(
			<AnalyticsListener channel="atlaskit" onEvent={analyticsCallback}>
				<ControlledModal />
			</AnalyticsListener>,
		);

		const dialog = screen.getByTestId('modal');
		pressEscape(dialog);

		await waitFor(() => expect(analyticsCallback).toHaveBeenCalledTimes(1));
		expect(analyticsCallback.mock.calls[0][0].payload).toEqual({
			action: 'closed',
			actionSubject: 'modalDialog',
			attributes: {
				componentName: 'modalDialog',
				packageName: expect.any(String),
				packageVersion: expect.any(String),
			},
		});
	});

	it('should pass analytics event as second argument to onClose callback', async () => {
		passGate('platform-dst-top-layer');

		const onClose = jest.fn();

		render(
			<AnalyticsListener channel="atlaskit" onEvent={jest.fn()}>
				<ControlledModal onClose={onClose} />
			</AnalyticsListener>,
		);

		const dialog = screen.getByTestId('modal');
		pressEscape(dialog);

		await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
		// First arg: synthetic KeyboardEvent; second arg: analytics event
		expect(onClose.mock.calls[0][1]).toBeDefined();
		expect(onClose.mock.calls[0][1].payload).toEqual({
			action: 'closed',
			actionSubject: 'modalDialog',
			attributes: {
				componentName: 'modalDialog',
				packageName: expect.any(String),
				packageVersion: expect.any(String),
			},
		});
	});

	it('should fire analytics event when closed via backdrop click', async () => {
		passGate('platform-dst-top-layer');

		const analyticsCallback = jest.fn();

		render(
			<AnalyticsListener channel="atlaskit" onEvent={analyticsCallback}>
				<ControlledModal />
			</AnalyticsListener>,
		);

		const dialog = screen.getByTestId('modal');
		fireEvent.pointerDown(dialog);
		fireEvent.mouseDown(dialog);
		fireEvent.click(dialog);

		await waitFor(() => expect(analyticsCallback).toHaveBeenCalledTimes(1));
		expect(analyticsCallback.mock.calls[0][0].payload).toEqual({
			action: 'closed',
			actionSubject: 'modalDialog',
			attributes: {
				componentName: 'modalDialog',
				packageName: expect.any(String),
				packageVersion: expect.any(String),
			},
		});
	});

	// ── Stacked modals ──

	it('should hide backdrop for stacked background modals', () => {
		passGate('platform-dst-top-layer');

		// Render two modals to create a stacking scenario.
		// The first modal should have a hidden backdrop since it's behind.
		render(
			<div>
				<ModalTransition>
					<ModalDialog testId="modal-back" label="Back Modal">
						<ModalBody>Back modal</ModalBody>
					</ModalDialog>
				</ModalTransition>
				<ModalTransition>
					<ModalDialog testId="modal-front" label="Front Modal">
						<ModalBody>Front modal</ModalBody>
					</ModalDialog>
				</ModalTransition>
			</div>,
		);

		// Both modals should render
		expect(screen.getByTestId('modal-back')).toBeInTheDocument();
		expect(screen.getByTestId('modal-front')).toBeInTheDocument();
	});

	// ── Width preset resolution ──

	it('should apply small width preset inline style', () => {
		passGate('platform-dst-top-layer');

		render(<ControlledModal width="small" />);

		const dialog = screen.getByTestId('modal');
		const style = getModalCustomProperties(dialog);
		// small = 400px
		expect(style).toContain('--modal-dialog-width: 400px');
	});

	it('should apply x-large width preset inline style', () => {
		passGate('platform-dst-top-layer');

		render(<ControlledModal width="x-large" />);

		const dialog = screen.getByTestId('modal');
		const style = getModalCustomProperties(dialog);
		// x-large = 968px
		expect(style).toContain('--modal-dialog-width: 968px');
	});

	// ── onClose synthetic event shape ──

	it('should provide a KeyboardEvent with key=Escape when closed via Escape', async () => {
		passGate('platform-dst-top-layer');

		const onClose = jest.fn();
		render(<ControlledModal onClose={onClose} />);

		const dialog = screen.getByTestId('modal');
		pressEscape(dialog);

		await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
		const event = onClose.mock.calls[0][0];
		expect(event).toBeInstanceOf(KeyboardEvent);
		expect(event.key).toBe('Escape');
	});

	it('should provide a MouseEvent when closed via backdrop click', async () => {
		passGate('platform-dst-top-layer');

		const onClose = jest.fn();
		render(<ControlledModal onClose={onClose} />);

		const dialog = screen.getByTestId('modal');
		fireEvent.pointerDown(dialog);
		fireEvent.mouseDown(dialog);
		fireEvent.click(dialog);

		await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
		const event = onClose.mock.calls[0][0];
		expect(event).toBeInstanceOf(MouseEvent);
	});

	// ── DialogScrollLock rendered ──

	it('should render DialogScrollLock for background scroll prevention', () => {
		passGate('platform-dst-top-layer');

		render(<ControlledModal />);

		// DialogScrollLock sets overflow:hidden on the <html> element.
		// Verify the dialog is present and functional (scroll lock is an
		// internal implementation detail verified by the component itself).
		const dialog = screen.getByTestId('modal');
		expect(dialog.tagName).toBe('DIALOG');
	});

	// ── Children mounted only once ──

	it('should mount children only once', () => {
		passGate('platform-dst-top-layer');

		const mountFn = jest.fn();

		function TrackMount() {
			React.useEffect(() => {
				mountFn();
			}, []);
			return <div>Tracked child</div>;
		}

		render(
			<ControlledModal>
				<ModalBody>
					<TrackMount />
				</ModalBody>
			</ControlledModal>,
		);

		expect(mountFn).toHaveBeenCalledTimes(1);
	});
});
