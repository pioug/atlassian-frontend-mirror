/* eslint-disable testing-library/no-node-access */

import React, {
	type Dispatch,
	forwardRef,
	Fragment,
	type SetStateAction,
	useRef,
	useState,
} from 'react';

import { replaceRaf } from 'raf-stub';

import Button from '@atlaskit/button/default/button';
import Flag from '@atlaskit/flag/flag';
import { FlagGroup } from '@atlaskit/flag/flag-group';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { screen } from '@atlassian/testing-library/screen';
import { fireEvent, render, waitFor } from '@atlassian/testing-library/testing-library/react';
import { userEvent } from '@atlassian/testing-library/user-event';

import { Popup } from '../../popup';
import { type DialogContentProps, type PopupComponentProps, type TriggerProps } from '../../types';

// override requestAnimationFrame letting us execute it when we need
replaceRaf();

const NestedPopup = ({ index = 0 }) => {
	const [isOpen, setIsOpen] = useState(false);

	return (
		<Fragment>
			<Button>Create project</Button>
			<Button>View all projects</Button>
			<Popup
				isOpen={isOpen}
				placement="right-start"
				onClose={() => setIsOpen(false)}
				content={() => <NestedPopup index={index + 1} />}
				trigger={(triggerProps) => (
					<Button
						{...triggerProps}
						isSelected={isOpen}
						testId={`popup-trigger-${index}`}
						onClick={(e) => {
							setIsOpen(true);
							e.stopPropagation();
						}}
					>
						More actions
					</Button>
				)}
			/>
		</Fragment>
	);
};

const PopupNested = () => {
	const [isOpen, setIsOpen] = useState(false);

	return (
		<Popup
			isOpen={isOpen}
			onClose={() => setIsOpen(false)}
			content={() => <NestedPopup />}
			placement="bottom-start"
			trigger={(triggerProps) => (
				<Button
					{...triggerProps}
					isSelected={isOpen}
					testId="popup-trigger"
					onClick={() => setIsOpen(!isOpen)}
				>
					Actions
				</Button>
			)}
		/>
	);
};

describe('Popup', () => {
	const defaultProps = {
		content: () => <div>content</div>,
		isOpen: false,
		trigger: (props: TriggerProps) => (
			<button {...props} type="button" ref={props.ref}>
				trigger
			</button>
		),
	};

	it('should close nested popup correctly', async () => {
		render(<PopupNested />);

		const popupTrigger = screen.getByTestId('popup-trigger');
		await userEvent.click(popupTrigger);
		const popupTrigger0 = screen.getByTestId('popup-trigger-0');
		await userEvent.click(popupTrigger0);
		const popupTrigger1 = screen.getByTestId('popup-trigger-1');
		await userEvent.click(popupTrigger1);
		expect(screen.getByTestId('popup-trigger-2')).toBeInTheDocument();
		await userEvent.click(document.body);
		expect(popupTrigger0).not.toBeInTheDocument();
	});

	it('renders the trigger correctly when the popup is not open', () => {
		const trigger = (props: TriggerProps) => (
			<button
				// eslint-disable-next-line @repo/internal/react/no-unsafe-spread-props
				{...props}
				type="button"
				ref={props.ref}
			>
				trigger
			</button>
		);
		render(<Popup {...defaultProps} isOpen={false} trigger={trigger} />);

		const triggerEl = screen.getByText('trigger');

		expect({
			'aria-expanded': triggerEl.getAttribute('aria-expanded'),
			'aria-haspopup': triggerEl.getAttribute('aria-haspopup'),
		}).toEqual({
			'aria-expanded': 'false',
			// The top-layer path sets `aria-haspopup` from the popup role, and this popup has no role.
			'aria-haspopup': fg('platform-dst-top-layer') ? null : 'true',
		});
	});

	describe('`aria-haspopup` when role is "dialog"', () => {
		describe('on the legacy path', () => {
			beforeEach(() => {
				failGate('platform-dst-top-layer');
			});

			it('is "true"', () => {
				const trigger = (props: TriggerProps) => (
					<button
						// eslint-disable-next-line @repo/internal/react/no-unsafe-spread-props
						{...props}
						type="button"
						ref={props.ref}
					>
						trigger
					</button>
				);
				render(<Popup {...defaultProps} role="dialog" isOpen={false} trigger={trigger} />);
				const triggerEl = screen.getByText('trigger');

				expect({
					'aria-haspopup': triggerEl.getAttribute('aria-haspopup'),
				}).toEqual({
					'aria-haspopup': 'true',
				});
			});
		});

		describe('on the top layer', () => {
			beforeEach(() => {
				passGate('platform-dst-top-layer');
			});

			it('is set from the role', () => {
				render(<Popup {...defaultProps} role="dialog" label="Dialog" isOpen={false} />);

				expect(screen.getByText('trigger')).toHaveAttribute('aria-haspopup', 'dialog');
			});
		});
	});

	describe('`aria-controls`', () => {
		describe('on the legacy path', () => {
			beforeEach(() => {
				failGate('platform-dst-top-layer');
			});

			it('should be set if no `id` provided', () => {
				const trigger = (props: TriggerProps) => (
					<button
						// eslint-disable-next-line @repo/internal/react/no-unsafe-spread-props
						{...props}
						type="button"
						ref={props.ref}
					>
						trigger
					</button>
				);
				render(
					<Popup {...defaultProps} isOpen={true} trigger={trigger} testId="popup-container" />,
				);

				const triggerAriaControlsValue = screen.getByText('trigger').getAttribute('aria-controls');

				expect(triggerAriaControlsValue).toBeTruthy();

				// They should match
				expect(screen.getByTestId('popup-container')).toHaveAttribute(
					'id',
					triggerAriaControlsValue,
				);
			});

			it('should be set with the provided `id`', () => {
				const id = 'id';

				const trigger = (props: TriggerProps) => (
					<button
						// eslint-disable-next-line @repo/internal/react/no-unsafe-spread-props
						{...props}
						type="button"
						ref={props.ref}
					>
						trigger
					</button>
				);

				render(
					<Popup
						{...defaultProps}
						id={id}
						isOpen={true}
						trigger={trigger}
						testId="popup-container"
					/>,
				);

				expect(screen.getByText('trigger')).toHaveAttribute('aria-controls', id);

				expect(screen.getByTestId('popup-container')).toHaveAttribute('id', id);
			});
		});

		// On the top layer, the `id` is on the popover host (`${testId}--container`), not on the
		// element with `testId`.
		describe('on the top layer', () => {
			beforeEach(() => {
				passGate('platform-dst-top-layer');
			});

			it('should point at the popover host if no `id` provided', () => {
				render(<Popup {...defaultProps} isOpen={true} testId="popup-container" />);

				const triggerAriaControlsValue = screen.getByText('trigger').getAttribute('aria-controls');

				expect(triggerAriaControlsValue).toBeTruthy();
				expect(screen.getByTestId('popup-container--container')).toHaveAttribute(
					'id',
					triggerAriaControlsValue,
				);
			});

			it('should point at the popover host with the provided `id`', () => {
				const id = 'id';

				render(<Popup {...defaultProps} id={id} isOpen={true} testId="popup-container" />);

				expect(screen.getByText('trigger')).toHaveAttribute('aria-controls', id);
				expect(screen.getByTestId('popup-container--container')).toHaveAttribute('id', id);
			});
		});
	});

	describe('open trigger on the legacy path', () => {
		beforeEach(() => {
			failGate('platform-dst-top-layer');
		});

		it('renders the trigger correctly when the popup is open', () => {
			const trigger = (props: TriggerProps) => (
				<button
					// eslint-disable-next-line @repo/internal/react/no-unsafe-spread-props
					{...props}
					type="button"
					ref={props.ref}
				>
					trigger
				</button>
			);
			render(<Popup {...defaultProps} isOpen trigger={trigger} />);

			const triggerEl = screen.getByText('trigger');

			expect({
				'aria-expanded': triggerEl.getAttribute('aria-expanded'),
				'aria-haspopup': triggerEl.getAttribute('aria-haspopup'),
			}).toEqual({
				'aria-expanded': 'true',
				'aria-haspopup': 'true',
			});
		});
	});

	describe('open trigger on the top layer', () => {
		beforeEach(() => {
			passGate('platform-dst-top-layer');
		});

		it('renders the trigger correctly when the popup is open', () => {
			render(<Popup {...defaultProps} isOpen />);

			const triggerEl = screen.getByText('trigger');

			expect({
				'aria-expanded': triggerEl.getAttribute('aria-expanded'),
				'aria-haspopup': triggerEl.getAttribute('aria-haspopup'),
			}).toEqual({
				'aria-expanded': 'true',
				// The top-layer path sets `aria-haspopup` from the popup role, and this popup has no role.
				'aria-haspopup': null,
			});
		});
	});

	it('does not render the content when the popup is not open', () => {
		render(<Popup {...defaultProps} content={() => <div>content</div>} isOpen={false} />);
		expect(screen.queryByText('content')).not.toBeInTheDocument();
	});

	it('renders the content correctly when the popup is open', () => {
		render(<Popup {...defaultProps} content={() => <div>content</div>} isOpen />);
		expect(screen.getByText('content')).toBeInTheDocument();
	});

	it('renders the content correctly when the popup is opened', () => {
		const content = () => <div>content</div>;
		const { rerender } = render(<Popup {...defaultProps} content={content} isOpen={false} />);
		rerender(<Popup {...defaultProps} content={content} isOpen />);

		expect(screen.getByText('content')).toBeInTheDocument();
	});

	it('does not render the custom popup when the popup is not open', () => {
		render(
			<Popup
				{...defaultProps}
				isOpen={false}
				popupComponent={forwardRef<HTMLDivElement, PopupComponentProps>(
					({ children, ...props }, ref) => (
						<div {...props} ref={ref}>
							popup component
							<div>{children}</div>
						</div>
					),
				)}
			/>,
		);

		expect(screen.queryByText('popup component')).not.toBeInTheDocument();
	});

	it('renders the custom popup and its content correctly when the popup is open', () => {
		render(
			<Popup
				{...defaultProps}
				content={() => <div>content</div>}
				isOpen
				popupComponent={forwardRef<HTMLDivElement, PopupComponentProps>(
					({ children, ...props }, ref) => (
						<div {...props} ref={ref}>
							popup component
							<div>{children}</div>
						</div>
					),
				)}
			/>,
		);

		expect(screen.getByText('popup component')).toBeInTheDocument();
		expect(screen.getByText('content')).toBeInTheDocument();
	});

	it('renders the custom popup and its content correctly when the popup is opened', () => {
		const props = {
			content: () => <div>content</div>,
			popupComponent: forwardRef<HTMLDivElement, PopupComponentProps>(
				({ children, ...props }, ref) => (
					<div {...props} ref={ref}>
						popup component
						<div>{children}</div>
					</div>
				),
			),
		};

		const { rerender } = render(<Popup {...defaultProps} {...props} isOpen={false} />);

		rerender(<Popup {...defaultProps} {...props} isOpen />);

		expect(screen.getByText('popup component')).toBeInTheDocument();
		expect(screen.getByText('content')).toBeInTheDocument();
	});

	describe('does not re-render the trigger unnecessarily', () => {
		const renderCountingPopup = () => {
			const triggerRender = jest.fn();
			const contentRender = jest.fn();

			const trigger = (props: TriggerProps) => {
				triggerRender();
				return (
					<button
						// eslint-disable-next-line @repo/internal/react/no-unsafe-spread-props
						{...props}
						type="button"
						ref={props.ref}
					>
						trigger
					</button>
				);
			};

			const content = () => {
				contentRender();
				return <div>content</div>;
			};

			const props = {
				trigger: trigger,
				content: content,
			};

			const { rerender } = render(<Popup {...defaultProps} {...props} isOpen={false} />);

			expect(triggerRender).toHaveBeenCalledTimes(1);
			expect(contentRender).toHaveBeenCalledTimes(0);

			rerender(<Popup {...defaultProps} {...props} isOpen />);

			return { triggerRender, contentRender };
		};

		describe('on the legacy path', () => {
			beforeEach(() => {
				failGate('platform-dst-top-layer');
			});

			it('renders the trigger and the content three times when opened', () => {
				const { triggerRender, contentRender } = renderCountingPopup();

				expect(triggerRender).toHaveBeenCalledTimes(3);
				expect(contentRender).toHaveBeenCalledTimes(3);
			});
		});

		// The top layer has no Popper update after open, so the trigger and the content render only
		// once for the open.
		describe('on the top layer', () => {
			beforeEach(() => {
				passGate('platform-dst-top-layer');
			});

			it('renders the trigger and the content once when opened', () => {
				const { triggerRender, contentRender } = renderCountingPopup();

				expect(triggerRender).toHaveBeenCalledTimes(2);
				expect(contentRender).toHaveBeenCalledTimes(1);
			});
		});
	});

	it('does not call onClose after pressing escape when the popup is not open', async () => {
		const onClose = jest.fn();
		render(<Popup {...defaultProps} isOpen={false} onClose={onClose} />);
		await userEvent.keyboard('{Escape}');
		expect(onClose).not.toHaveBeenCalled();
	});

	it('calls onClose after pressing escape when the popup is open', async () => {
		const onClose = jest.fn();
		render(<Popup {...defaultProps} isOpen onClose={onClose} />);
		await userEvent.keyboard('{Escape}');
		expect(onClose).toHaveBeenCalledTimes(1);
	});

	it('calls onClose after pressing escape when the popup is opened', async () => {
		const onClose = jest.fn();
		const { rerender } = render(<Popup {...defaultProps} isOpen={false} onClose={onClose} />);

		rerender(<Popup {...defaultProps} isOpen onClose={onClose} />);
		await userEvent.keyboard('{Escape}');

		expect(onClose).toHaveBeenCalledTimes(1);
	});

	// `data-ds--level` layering is legacy only. On the top layer, each nested layer is its own popover.
	describe('nested Escape on the legacy path', () => {
		beforeEach(() => {
			failGate('platform-dst-top-layer');
		});

		it('keeps focus trapped when the controlled popup stays open after Escape', async () => {
			const onClose = jest.fn();
			render(
				<Popup
					{...defaultProps}
					isOpen
					role="dialog"
					label="Dialog"
					shouldReturnFocus={false}
					content={({ setInitialFocusRef }) => (
						<button type="button" ref={setInitialFocusRef}>
							Popup action
						</button>
					)}
					onClose={onClose}
				/>,
			);

			const action = screen.getByRole('button', { name: 'Popup action' });
			//@ts-ignore
			requestAnimationFrame.step();
			//@ts-ignore
			requestAnimationFrame.step();
			await waitFor(() => expect(action).toHaveFocus());

			await userEvent.keyboard('{Escape}');
			expect(onClose).toHaveBeenCalledTimes(1);

			//@ts-ignore
			requestAnimationFrame.step();
			await userEvent.tab();
			const dialog = screen.getByRole('dialog', { name: 'Dialog' });
			expect(dialog.contains(document.activeElement)).toBe(true);
		});

		it('keeps focus where it was when the controlled popup stays open after Escape', async () => {
			const onClose = jest.fn();
			const onSecondBlur = jest.fn();
			render(
				<Popup
					{...defaultProps}
					isOpen
					role="dialog"
					label="Dialog"
					content={({ setInitialFocusRef }) => (
						<>
							<button type="button" ref={setInitialFocusRef}>
								First action
							</button>
							<button type="button" onBlur={onSecondBlur}>
								Second action
							</button>
						</>
					)}
					onClose={onClose}
				/>,
			);

			const first = screen.getByRole('button', { name: 'First action' });
			const second = screen.getByRole('button', { name: 'Second action' });
			//@ts-ignore
			requestAnimationFrame.step();
			//@ts-ignore
			requestAnimationFrame.step();
			await waitFor(() => expect(first).toHaveFocus());
			await userEvent.tab();
			expect(second).toHaveFocus();

			await userEvent.keyboard('{Escape}');
			expect(onClose).toHaveBeenCalledTimes(1);

			//@ts-ignore
			requestAnimationFrame.step();
			await waitFor(() => expect(second).toHaveFocus());
			await new Promise((resolve) => setTimeout(resolve, 10));
			expect(second).toHaveFocus();
			expect(onSecondBlur).not.toHaveBeenCalled();
		});

		it('claims Escape when closing a popup', async () => {
			const onDismissed = jest.fn();
			function Example() {
				const [isOpen, setIsOpen] = useState(true);
				const [hasFlag, setHasFlag] = useState(true);
				return (
					<>
						<Popup
							{...defaultProps}
							isOpen={isOpen}
							onClose={() => setIsOpen(false)}
							content={() => <button type="button">Popup action</button>}
						/>
						<FlagGroup
							onDismissed={() => {
								onDismissed();
								setHasFlag(false);
							}}
						>
							{hasFlag && <Flag id="notice" title="Saved notice" icon={<span />} />}
						</FlagGroup>
					</>
				);
			}
			render(<Example />);
			await userEvent.keyboard('{Escape}');
			expect(screen.queryByRole('button', { name: 'Popup action' })).not.toBeInTheDocument();
			expect(screen.getByText('Saved notice')).toBeInTheDocument();
			expect(onDismissed).not.toHaveBeenCalled();
			await userEvent.keyboard('{Escape}');
			await waitFor(() => expect(onDismissed).toHaveBeenCalledTimes(1));
		});
		it.each(['ignored', 'nested', 'no callback'])(
			'leaves Escape available when the popup close is %s',
			async (reason) => {
				const onClose = jest.fn();
				const onDismissed = jest.fn();
				render(
					<>
						<Popup
							{...defaultProps}
							isOpen
							onClose={reason === 'no callback' ? undefined : onClose}
							shouldIgnoreCloseEvent={() => reason === 'ignored'}
							content={() => (
								<div data-ds--level={reason === 'nested' ? '2' : undefined}>
									<button type="button">Unclaimed action</button>
								</div>
							)}
						/>
						<FlagGroup onDismissed={onDismissed}>
							<Flag id="notice" title="Saved notice" icon={<span />} />
						</FlagGroup>
					</>,
				);
				screen.getByRole('button', { name: 'Unclaimed action' }).focus();
				await userEvent.keyboard('{Escape}');
				await waitFor(() => expect(onDismissed).toHaveBeenCalledTimes(1));
				expect(onClose).not.toHaveBeenCalled();
			},
		);

		it('does not call onClose on Escape inside a nested layer', async () => {
			const onClose = jest.fn();
			render(
				<Popup
					{...defaultProps}
					isOpen
					onClose={onClose}
					shouldRenderToParent
					role="dialog"
					label="Popup with nested overlay"
					content={() => (
						<div data-ds--level="2">
							<button type="button" data-testid="nested-overlay-trigger">
								nested overlay
							</button>
						</div>
					)}
					trigger={(props: TriggerProps) => (
						<button {...props} type="button" data-testid="popup-trigger-escape-test">
							Open popup
						</button>
					)}
				/>,
			);

			const nestedTrigger = screen.getByTestId('nested-overlay-trigger');
			nestedTrigger.focus();
			await userEvent.keyboard('{Escape}');

			expect(onClose).not.toHaveBeenCalled();
		});
	});

	it('calls onClose after clicking on the trigger when the popup is open', async () => {
		const onClose = jest.fn();
		render(
			<Popup
				{...defaultProps}
				isOpen
				onClose={onClose}
				trigger={() => <button type="button">trigger</button>}
			/>,
		);

		await userEvent.click(screen.getByText('trigger'));

		expect(onClose).toHaveBeenCalledTimes(1);
	});

	it('calls onClose after clicking on the trigger when the popup is opened', async () => {
		const onClose = jest.fn();
		const trigger = () => <button type="button">trigger</button>;
		const { rerender } = render(
			<Popup {...defaultProps} isOpen={false} onClose={onClose} trigger={trigger} />,
		);

		rerender(<Popup {...defaultProps} isOpen onClose={onClose} trigger={trigger} />);

		await userEvent.click(screen.getByText('trigger'));

		expect(onClose).toHaveBeenCalledTimes(1);
	});

	it('calls onClose after clicking outside of the popup when the popup is open', async () => {
		const onClose = jest.fn();
		const { baseElement } = render(<Popup {...defaultProps} isOpen onClose={onClose} />);

		await userEvent.click(baseElement);

		expect(onClose).toHaveBeenCalledTimes(1);
	});

	it('calls onClose after clicking outside of the popup when the popup is opened', async () => {
		const onClose = jest.fn();
		const { baseElement, rerender } = render(
			<Popup {...defaultProps} isOpen={false} onClose={onClose} />,
		);
		rerender(<Popup {...defaultProps} isOpen onClose={onClose} />);

		await userEvent.click(baseElement);

		expect(onClose).toHaveBeenCalledTimes(1);
	});

	it('calls onClose when calling onClose within the content', async () => {
		const onClose = jest.fn();
		render(
			<Popup
				{...defaultProps}
				content={({ onClose: onClick }) => (
					<button type="button" onClick={onClick}>
						x
					</button>
				)}
				isOpen
				onClose={onClose}
			/>,
		);

		await userEvent.click(screen.getByText('x'));

		expect(onClose).toHaveBeenCalledTimes(1);
	});

	it('does not focus the content when the popup is open', () => {
		render(<Popup {...defaultProps} content={() => <div>content</div>} isOpen />);

		expect(screen.getByText('content')).not.toHaveFocus();
	});

	it('does not focus the content when the popup is opened', () => {
		const content = () => <div>content</div>;
		const { rerender } = render(<Popup {...defaultProps} content={content} isOpen={false} />);
		rerender(<Popup {...defaultProps} content={content} isOpen />);

		expect(screen.getByText('content')).not.toHaveFocus();
	});

	it('focuses the specified element inside of the content when the popup is open', async () => {
		render(
			<Popup
				{...defaultProps}
				role="dialog"
				label="Dialog"
				content={({ setInitialFocusRef }) => (
					<button
						type="button"
						ref={setInitialFocusRef as Dispatch<SetStateAction<HTMLElement | null>>}
					>
						focused content
					</button>
				)}
				isOpen
			/>,
		);

		//@ts-ignore
		requestAnimationFrame.step();
		//@ts-ignore
		requestAnimationFrame.step();

		// `focus-trap` >= 2.4.6 applies the trap's initial focus in a `setTimeout(…, 0)` rather
		// than synchronously within `activate()`, so stepping the animation frame that activates
		// the trap is no longer enough on its own.
		await waitFor(() => {
			expect(screen.getByText('focused content')).toHaveFocus();
		});
	});

	it('focuses the specified element inside of the content when the popup is opened', async () => {
		const content = ({ setInitialFocusRef }: DialogContentProps) => (
			<button
				type="button"
				ref={setInitialFocusRef as Dispatch<SetStateAction<HTMLElement | null>>}
			>
				focused content
			</button>
		);

		const { rerender } = render(
			<Popup {...defaultProps} role="dialog" label="Dialog" content={content} isOpen={false} />,
		);

		rerender(<Popup {...defaultProps} role="dialog" label="Dialog" content={content} isOpen />);

		//@ts-ignore
		requestAnimationFrame.step();
		//@ts-ignore
		requestAnimationFrame.step();

		// See the note above: `focus-trap` defers the trap's initial focus to a macrotask.
		await waitFor(() => {
			expect(screen.getByText('focused content')).toHaveFocus();
		});
	});

	// On the top layer, native light dismiss closes the other popup on a press outside it, and
	// `stopPropagation()` in a click handler does not stop that.
	describe('stopped propagation on the legacy path', () => {
		beforeEach(() => {
			failGate('platform-dst-top-layer');
		});

		it('popup stays open if propagation is stopped on an event before it reaches window', async () => {
			const content = () => (
				<button
					type="button"
					onClick={(event) => {
						event.stopPropagation();
					}}
				>
					Popup content
				</button>
			);

			render(
				<div>
					<Popup {...defaultProps} content={content} isOpen />
					<Popup {...defaultProps} content={content} isOpen />
				</div>,
			);

			// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
			await userEvent.click((await screen.findAllByText('Popup content'))[0]);

			expect((await screen.findAllByText('Popup content'))[1]).toBeDefined();
		});
	});

	it('popup stays open when clicked element (which is inside content) is removed from the DOM', async () => {
		const onClose = jest.fn();
		const Component = () => {
			const ref = useRef<HTMLButtonElement | null>(null);

			return (
				<button type="button" ref={ref} onClick={() => ref.current && ref.current.remove()}>
					Button content
				</button>
			);
		};

		render(<Popup {...defaultProps} onClose={onClose} content={() => <Component />} isOpen />);

		await userEvent.click(screen.getByText('Button content'));

		expect(onClose).toHaveBeenCalledTimes(0);
	});

	it('popup stays open when click starts inside the popup but then moves outside the popup', async () => {
		const onClose = jest.fn();
		render(
			<div>
				<Popup {...defaultProps} isOpen onClose={onClose} content={() => <div>inside popup</div>} />
				<div>outside popup</div>
			</div>,
		);

		// We need to simulate these events separately, as fireEvent.click does not trigger the mousedown and mouseup events
		// https://testing-library.com/docs/guide-events/#interactions-vs-events
		fireEvent.mouseDown(screen.getByText('inside popup'));
		fireEvent.mouseUp(screen.getByText('outside popup'));
		fireEvent.click(screen.getByText('outside popup'));

		expect(onClose).toHaveBeenCalledTimes(0);
	});

	it('popup renders inside parent when the shouldRenderToParent is passed', () => {
		render(<Popup {...defaultProps} isOpen shouldRenderToParent />);
		const popupEl = screen.getByText('content');
		const triggerEl = screen.getByText('trigger');
		const triggerParent = triggerEl.parentElement as HTMLElement;
		expect(screen.getByText('content')).toBeInTheDocument();
		expect(triggerParent).toContainElement(popupEl);
	});

	describe('portal on the legacy path', () => {
		beforeEach(() => {
			failGate('platform-dst-top-layer');
		});

		it('popup renders outside parent when the shouldRenderToParent is not passed', () => {
			render(<Popup {...defaultProps} isOpen />);
			const popupEl = screen.getByText('content');
			const triggerEl = screen.getByText('trigger');
			const triggerParent = triggerEl.parentElement as HTMLElement;
			expect(screen.getByText('content')).toBeInTheDocument();
			expect(triggerParent).not.toContainElement(popupEl);
		});
	});

	// The top layer does not use a portal. The popup always renders next to the trigger.
	describe('no portal on the top layer', () => {
		beforeEach(() => {
			passGate('platform-dst-top-layer');
		});

		it('popup renders inside parent when the shouldRenderToParent is not passed', () => {
			render(<Popup {...defaultProps} isOpen />);
			const popupEl = screen.getByText('content');
			const triggerEl = screen.getByText('trigger');
			const triggerParent = triggerEl.parentElement as HTMLElement;
			expect(triggerParent).toContainElement(popupEl);
		});
	});

	describe('when shouldFitContainer is passed', () => {
		it('popup renders inside parent', () => {
			render(<Popup {...defaultProps} isOpen shouldFitContainer />);
			const popupEl = screen.getByText('content');
			const triggerEl = screen.getByText('trigger');
			const triggerParent = triggerEl.parentElement as HTMLElement;
			expect(screen.getByText('content')).toBeInTheDocument();
			expect(triggerParent).toContainElement(popupEl);
		});

		// The wrapper and the `position` and `width` styles are legacy only. On the top layer, the
		// popover takes the trigger's width through anchor positioning.
		describe('on the legacy path', () => {
			beforeEach(() => {
				failGate('platform-dst-top-layer');
			});

			it('renders a wrapper div with position relative', () => {
				render(<Popup {...defaultProps} isOpen shouldFitContainer />);
				const triggerEl = screen.getByText('trigger');
				const triggerParent = triggerEl.parentElement as HTMLElement;
				expect(triggerParent).toHaveStyle('position: relative');
			});

			it('popup container renders with position absolute', () => {
				render(<Popup {...defaultProps} isOpen shouldFitContainer testId="popup" />);
				expect(screen.getByTestId('popup--container')).toHaveStyle('position: absolute');
			});

			it('popup container renders with width 100%', () => {
				render(<Popup {...defaultProps} isOpen shouldFitContainer />);
				const popupEl = screen.getByText('content');
				const popupParent = popupEl.parentElement as HTMLElement;
				expect(popupParent).toHaveStyle('width: 100%');
			});
		});
	});

	// `strategy` is a Popper option. On the top layer, it does nothing.
	describe('position strategy on the legacy path', () => {
		beforeEach(() => {
			failGate('platform-dst-top-layer');
		});

		it('popup renders position fixed by default', () => {
			render(<Popup {...defaultProps} isOpen testId="popup" />);
			expect(screen.getByTestId('popup--container')).toHaveStyle('position: fixed');
		});

		it('popup renders position absolute when specified', () => {
			render(<Popup {...defaultProps} isOpen strategy="absolute" testId="popup" />);
			expect(screen.getByTestId('popup--container')).toHaveStyle('position: absolute');
		});

		it('popup renders position fixed when specified', () => {
			render(<Popup {...defaultProps} isOpen strategy="fixed" testId="popup" />);
			expect(screen.getByTestId('popup--container')).toHaveStyle('position: fixed');
		});
	});
});
