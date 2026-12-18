/* eslint-disable testing-library/no-node-access,testing-library/no-container */

import React from 'react';

import { skipA11yAudit } from '@af/accessibility-testing/skip-a11y-audit';
import InteractionContext from '@atlaskit/interaction-context';
import ModalDialog from '@atlaskit/modal-dialog/modal-dialog';
import ModalHeader from '@atlaskit/modal-dialog/modal-header';
import ModalTitle from '@atlaskit/modal-dialog/modal-title';
import { Pressable } from '@atlaskit/primitives/compiled/pressable';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { screen } from '@atlassian/testing-library/screen';
import { act, render, waitFor } from '@atlassian/testing-library/testing-library/react';
import { userEvent } from '@atlassian/testing-library/user-event';
import { within } from '@atlassian/testing-library/within';

import { PopupSelect } from '../../../popup-select/popup-select';
import type { OptionsType } from '../../../types';

const user = userEvent.setup();

const testId = 'testId';

const OPTIONS: OptionsType = [
	{ label: '1', value: 'one' },
	{ label: '2', value: 'two' },
	{ label: '3', value: 'three' },
	{ label: '4', value: 'four' },
	{ label: '5', value: 'five' },
];

const addedListeners = () => {
	const { mock } = global.window.addEventListener as jest.Mock;
	const results = mock.calls.filter((call) => call[0] !== 'error');
	return results;
};

const removedListeners = () => {
	const { mock } = global.window.removeEventListener as jest.Mock;
	const results = mock.calls.filter((call) => call[0] !== 'error');
	return results;
};

const RENDERED_POPUP_CLASS = 'popup-select__menu-list';
const RENDERED_POPUP_SELECTOR = `.${RENDERED_POPUP_CLASS}`;
const PORTALED_CONTAINER = document.body;

describe('Popup Select', () => {
	beforeEach(() => {
		jest.spyOn(global.window, 'addEventListener');
		jest.spyOn(global.window, 'removeEventListener');
		skipA11yAudit();
	});

	afterEach(() => {
		//@ts-ignore
		global.window.addEventListener.mockRestore();
		//@ts-ignore
		global.window.removeEventListener.mockRestore();
	});

	describe('legacy opening tracing', () => {
		beforeEach(() => {
			failGate('platform-dst-top-layer');
		});

		it.each([
			{ enabled: true, name: 'open-options' },
			{ enabled: true, name: undefined },
			{ enabled: false, name: 'open-options' },
		])(
			'traces a ref-only opening with status popup tracing set to $enabled and name $name',
			async ({ enabled, name }) => {
				if (name !== undefined) {
					(enabled ? passGate : failGate)('popupselect_ufo_fix');
				}
				const onOpen = jest.fn();
				const tracePress = jest.fn();
				render(
					<InteractionContext.Provider value={{ hold: jest.fn(), tracePress }}>
						<PopupSelect
							options={OPTIONS}
							openInteractionName={name}
							onOpen={onOpen}
							target={({ ref }) => (
								<button type="button" ref={ref} onClickCapture={(event) => event.stopPropagation()}>
									Target
								</button>
							)}
						/>
					</InteractionContext.Provider>,
				);

				await user.click(screen.getByRole('button', { name: 'Target' }));
				expect(onOpen).toHaveBeenCalledTimes(1);
				expect(tracePress.mock.calls).toEqual(
					enabled && name !== undefined ? [[name, expect.any(Number)]] : [],
				);
			},
		);

		it('starts one direct opening trace and preserves presses inside the menu', async () => {
			passGate('popupselect_ufo_fix');
			failGate('platform_ufo_pending_press');
			const tracePress = jest.fn();
			const confirmPendingPress = jest.fn();
			const onOpen = jest.fn();
			const popupRef = React.createRef<PopupSelect>();
			render(
				<InteractionContext.Provider value={{ hold: jest.fn(), tracePress, confirmPendingPress }}>
					<PopupSelect
						ref={popupRef}
						options={OPTIONS}
						label="Options"
						isDisabled
						openInteractionName="open-options"
						onOpen={onOpen}
						target={({ isOpen: _isOpen, ...triggerProps }) => (
							<Pressable interactionName="trigger-press" {...triggerProps}>
								Target
							</Pressable>
						)}
						footer={<Pressable interactionName="menu-action">Menu action</Pressable>}
					/>
				</InteractionContext.Provider>,
			);

			const trigger = screen.getByRole('button', { name: 'Target' });
			await user.click(trigger);
			expect(trigger).toHaveAttribute('aria-expanded', 'true');
			expect(tracePress).toHaveBeenCalledWith('open-options', expect.any(Number));
			expect(tracePress.mock.invocationCallOrder[0]).toBeLessThan(
				onOpen.mock.invocationCallOrder[0] ?? 0,
			);

			await user.click(trigger);
			expect(trigger).toHaveAttribute('aria-expanded', 'false');
			expect(onOpen).toHaveBeenCalledTimes(1);
			expect(tracePress).toHaveBeenCalledTimes(1);

			trigger.focus();
			await user.keyboard('{Enter}');
			expect(trigger).toHaveAttribute('aria-expanded', 'true');
			expect(onOpen).toHaveBeenCalledTimes(2);
			expect(tracePress).toHaveBeenCalledTimes(2);

			await user.click(trigger);
			expect(trigger).toHaveAttribute('aria-expanded', 'false');
			act(() => popupRef.current?.open());
			expect(trigger).toHaveAttribute('aria-expanded', 'true');
			expect(onOpen).toHaveBeenCalledTimes(3);
			expect(tracePress).toHaveBeenCalledTimes(2);
			expect(confirmPendingPress).not.toHaveBeenCalled();

			await user.click(screen.getByRole('button', { name: 'Menu action' }));
			expect(tracePress).toHaveBeenCalledTimes(3);
			expect(tracePress).toHaveBeenLastCalledWith('menu-action', expect.any(Number));
		});

		it('opens from an isOpen prop update without starting a press trace', async () => {
			passGate('popupselect_ufo_fix');
			const tracePress = jest.fn();
			const popup = (isOpen?: boolean) => (
				<InteractionContext.Provider value={{ hold: jest.fn(), tracePress }}>
					<PopupSelect
						options={OPTIONS}
						isOpen={isOpen}
						openInteractionName="open-options"
						target={({ ref, isOpen: isMenuOpen }) => (
							<button type="button" ref={ref} aria-expanded={isMenuOpen}>
								Target
							</button>
						)}
					/>
				</InteractionContext.Provider>
			);
			const { rerender } = render(popup());

			rerender(popup(true));

			expect(await screen.findByRole('option', { name: '1' })).toBeVisible();
			expect(tracePress).not.toHaveBeenCalled();
		});

		it('traces ArrowDown openings once', async () => {
			passGate('popupselect_ufo_fix');
			const tracePress = jest.fn();
			const onOpen = jest.fn();
			render(
				<InteractionContext.Provider value={{ hold: jest.fn(), tracePress }}>
					<PopupSelect
						options={OPTIONS}
						label="Options"
						openInteractionName="open-options"
						onOpen={onOpen}
						target={({ isOpen: _isOpen, ...triggerProps }) => (
							<button type="button" {...triggerProps}>
								Target
							</button>
						)}
					/>
				</InteractionContext.Provider>,
			);

			const trigger = screen.getByRole('button', { name: 'Target' });
			trigger.focus();
			await user.keyboard('{ArrowDown}');
			expect(trigger).toHaveAttribute('aria-expanded', 'true');
			expect(onOpen).toHaveBeenCalledTimes(1);
			expect(tracePress).toHaveBeenCalledTimes(1);
			expect(tracePress).toHaveBeenCalledWith('open-options', expect.any(Number));

			trigger.focus();
			await user.keyboard('{ArrowDown}');
			expect(tracePress).toHaveBeenCalledTimes(1);
		});
	});

	it('should return focus to trigger element on close and escape', async () => {
		const onChangeMock = jest.fn();
		const { unmount } = render(
			<React.Fragment>
				<PopupSelect
					options={OPTIONS}
					value={OPTIONS[0]}
					testId={testId}
					onChange={(value) => onChangeMock(value)}
					target={({ ref }) => (
						<button type="button" ref={ref} data-testid="select-trigger">
							Target
						</button>
					)}
					label="Options"
				/>
			</React.Fragment>,
		);

		const selectTrigger = screen.getByText('Target');

		// Test focus return on close
		await user.click(selectTrigger);
		await user.click(screen.getByText('1'));

		expect(onChangeMock).toHaveBeenCalledWith({ label: '1', value: 'one' });
		expect(selectTrigger).toHaveFocus();

		// Clean up and test focus return on escape
		unmount();
		onChangeMock.mockClear();

		render(
			<React.Fragment>
				<PopupSelect
					options={OPTIONS}
					value={OPTIONS[0]}
					testId={testId}
					onChange={(value) => onChangeMock(value)}
					target={({ ref }) => (
						<button type="button" ref={ref} data-testid="select-trigger">
							Target
						</button>
					)}
					label="Options"
				/>
			</React.Fragment>,
		);

		const selectTrigger2 = screen.getByText('Target');

		// A real click focuses the trigger first, so focus has a place to return to.
		await user.click(selectTrigger2);

		await user.keyboard('{Escape}');

		expect(onChangeMock).not.toHaveBeenCalled();
		// The top-layer popup closes, and returns focus, a task after the keydown.
		await waitFor(() => expect(selectTrigger2).toHaveFocus());
	});

	// autoFocus moves focus into the search input before the focus lock turns on, so the lock
	// records that input. These cover the legacy path, where close() must focus the trigger
	// only after that lock has unmounted.
	it.each(['Escape', 'select'] as const)(
		'returns focus to the trigger on %s when the search input is auto-focused',
		async (closeVia) => {
			failGate('platform-dst-top-layer');
			passGate('platform_dst_select_popup_return_focus');

			render(
				<PopupSelect
					options={OPTIONS}
					value={OPTIONS[0]}
					autoFocus
					searchThreshold={0}
					testId={testId}
					target={({ ref }) => (
						<button type="button" ref={ref}>
							Target
						</button>
					)}
					label="Options"
				/>,
			);

			const selectTrigger = screen.getByText('Target');
			await user.click(selectTrigger);

			if (closeVia === 'Escape') {
				await user.keyboard('{Escape}');
			} else {
				await user.click(screen.getByText('1'));
			}

			await waitFor(() => expect(selectTrigger).toHaveFocus());
		},
	);

	it('should stop propagation of Escape key event when shouldPreventEscapePropagation is true', async () => {
		failGate('platform-dst-top-layer');

		const parentKeyDownHandler = jest.fn();

		render(
			<div onKeyDown={parentKeyDownHandler} role="presentation">
				<PopupSelect
					options={OPTIONS}
					value={OPTIONS[0]}
					shouldPreventEscapePropagation
					target={({ ref }) => (
						<button type="button" ref={ref}>
							Target
						</button>
					)}
					label="Options"
				/>
			</div>,
		);

		// Open the popup
		await user.click(screen.getByText('Target'));

		// Dispatch Escape key event
		const escapeKeyDownEvent = new KeyboardEvent('keydown', {
			key: 'Escape',
			bubbles: true,
		});

		// Spy on stopPropagation
		const stopPropagationSpy = jest.spyOn(escapeKeyDownEvent, 'stopPropagation');

		window.dispatchEvent(escapeKeyDownEvent);

		expect(stopPropagationSpy).toHaveBeenCalled();
	});

	// On the top-layer path the prop does nothing. The popup layer takes the Escape press, so the
	// popup closes and the layer under it stays open, with no `stopPropagation()`.
	it('closes only the popup on Escape when shouldPreventEscapePropagation is true', async () => {
		passGate('platform-dst-top-layer');

		const onModalClose = jest.fn();

		render(
			<ModalDialog onClose={onModalClose}>
				<ModalHeader hasCloseButton>
					<ModalTitle>Parent layer</ModalTitle>
				</ModalHeader>
				<PopupSelect
					options={OPTIONS}
					value={OPTIONS[0]}
					shouldPreventEscapePropagation
					testId={testId}
					target={({ isOpen: _isOpen, ...triggerProps }) => (
						<button type="button" {...triggerProps}>
							Target
						</button>
					)}
					label="Options"
				/>
			</ModalDialog>,
		);

		const trigger = screen.getByText('Target');
		await user.click(trigger);
		expect(await screen.findByTestId(`${testId}--menu`)).toBeInTheDocument();

		await user.keyboard('{Escape}');

		await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));
		expect(onModalClose).not.toHaveBeenCalled();
		expect(screen.getByRole('dialog', { name: 'Parent layer' })).toBeInTheDocument();
	});

	it('should not stop propagation of Escape key event when shouldPreventEscapePropagation is false or not set', async () => {
		const parentKeyDownHandler = jest.fn();

		render(
			<div onKeyDown={parentKeyDownHandler} role="presentation">
				<PopupSelect
					options={OPTIONS}
					value={OPTIONS[0]}
					target={({ ref }) => (
						<button type="button" ref={ref}>
							Target
						</button>
					)}
					label="Options"
				/>
			</div>,
		);

		// Open the popup
		await user.click(screen.getByText('Target'));

		// Dispatch Escape key event
		const escapeKeyDownEvent = new KeyboardEvent('keydown', {
			key: 'Escape',
			bubbles: true,
		});

		// Spy on stopPropagation
		const stopPropagationSpy = jest.spyOn(escapeKeyDownEvent, 'stopPropagation');

		window.dispatchEvent(escapeKeyDownEvent);

		expect(stopPropagationSpy).not.toHaveBeenCalled();
	});

	it('should stay open when cleared', async () => {
		render(
			<PopupSelect
				options={OPTIONS}
				value={OPTIONS[0]}
				isClearable
				target={({ ref }) => (
					<button type="button" ref={ref}>
						Target
					</button>
				)}
				label="Options"
			/>,
		);

		const selectTrigger = screen.getByText('Target');

		await user.click(selectTrigger);

		const clearIndicator = screen.getByRole('button', {
			name: 'clear',
		});

		expect(clearIndicator).toBeInTheDocument();

		// can't click indicator icon, cause it has `focusable="false"` attribute
		if (clearIndicator.parentElement) {
			await user.click(clearIndicator.parentElement);
		} else {
			fail('clear indicator should have focusable parent');
		}

		// Menu should still be open
		expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'true');
	});

	it('should clean up event listeners', () => {
		const { unmount } = render(
			<PopupSelect
				options={OPTIONS}
				value={OPTIONS[0]}
				isClearable
				target={({ ref }) => (
					<button type="button" ref={ref}>
						Target
					</button>
				)}
				label="Options"
			/>,
		);

		expect(addedListeners().length).toBe(1);

		unmount();

		expect(removedListeners().length).toBe(1);
	});

	it('should trigger onMenuClose method when closed', async () => {
		const onMenuCloseMock = jest.fn();
		render(
			<React.Fragment>
				<PopupSelect
					options={OPTIONS}
					value={OPTIONS[0]}
					testId={testId}
					onMenuClose={onMenuCloseMock}
					target={({ ref }) => (
						<button type="button" ref={ref} data-testid="select-trigger">
							Target
						</button>
					)}
					label="Options"
				/>
				<button type="button" data-testid="focus-decoy">
					Focus decoy
				</button>
			</React.Fragment>,
		);

		const selectTrigger = screen.getByText('Target');

		await user.click(selectTrigger);

		expect(screen.getByTestId(new RegExp(`${testId}.*placeholder`))).toBeInTheDocument();

		await user.click(selectTrigger);

		expect(onMenuCloseMock).toHaveBeenCalled();
	});

	it('event listeners should continue to work when stopPropagation is called in parent', async () => {
		render(
			// eslint-disable-next-line @atlassian/a11y/interactive-element-not-keyboard-focusable
			<div onClick={(e) => e.stopPropagation()} role="presentation">
				<PopupSelect
					options={OPTIONS}
					value={OPTIONS[0]}
					target={({ ref }) => (
						<button type="button" ref={ref}>
							Target
						</button>
					)}
					label="Options"
					testId={testId}
				/>
			</div>,
		);

		await user.click(screen.getByText('Target'));

		expect(screen.getByTestId(new RegExp(`${testId}.*placeholder`))).toBeInTheDocument();
	});

	const PopupSelectOpenTest = ({
		isOpen,
		defaultIsOpen,
	}: {
		isOpen?: boolean;
		defaultIsOpen?: boolean;
	}) => (
		<PopupSelect
			options={OPTIONS}
			value={OPTIONS[0]}
			isOpen={isOpen}
			defaultIsOpen={defaultIsOpen}
			classNamePrefix="popup-select"
			target={({ ref }) => (
				<button type="button" ref={ref} data-testid="target">
					Target
				</button>
			)}
			label="Options"
		/>
	);

	describe('isOpen prop', () => {
		it('should open and close the menu', async () => {
			const { container, rerender } = render(<PopupSelectOpenTest />);

			// No prop is set, so initially the popup should be closed
			await waitFor(() =>
				expect(container.querySelector(RENDERED_POPUP_SELECTOR)).not.toBeInTheDocument(),
			);

			// Change `isOpen` to `true`
			rerender(<PopupSelectOpenTest isOpen />);

			// Menu should be open
			await waitFor(() =>
				expect(PORTALED_CONTAINER.querySelector(RENDERED_POPUP_SELECTOR)).toBeInTheDocument(),
			);

			// Change `isOpen` to `false`
			rerender(<PopupSelectOpenTest isOpen={false} />);

			// Menu should be closed
			await waitFor(() =>
				expect(PORTALED_CONTAINER.querySelector(RENDERED_POPUP_SELECTOR)).not.toBeInTheDocument(),
			);
		});

		it('should not allow the popup to close when set to true', async () => {
			render(
				<>
					<PopupSelectOpenTest isOpen />
					<button type="button" data-testid="close-decoy">
						Close decoy
					</button>
				</>,
			);

			// Click elsewhere to trigger close
			const closeDecoy = screen.getByTestId('close-decoy');
			closeDecoy.click();

			// Popup should remain open
			await waitFor(() =>
				expect(PORTALED_CONTAINER.querySelector(RENDERED_POPUP_SELECTOR)).toBeInTheDocument(),
			);
		});

		it('should not allow the popup to open when set to false', async () => {
			render(<PopupSelectOpenTest isOpen={false} />);

			// Click target to trigger open
			const target = screen.getByTestId('target');
			await user.click(target);

			// Popup should remain closed
			expect(PORTALED_CONTAINER.getElementsByClassName(RENDERED_POPUP_CLASS).length).toBe(0);
		});

		it('should have preference over the `defaultIsOpen` prop', async () => {
			render(<PopupSelectOpenTest isOpen={false} defaultIsOpen />);

			// Popup should be closed
			await waitFor(() =>
				expect(PORTALED_CONTAINER.querySelector(RENDERED_POPUP_SELECTOR)).not.toBeInTheDocument(),
			);

			render(<PopupSelectOpenTest isOpen defaultIsOpen={false} />);

			// Popup should be open
			await waitFor(() =>
				expect(PORTALED_CONTAINER.querySelector(RENDERED_POPUP_SELECTOR)).toBeInTheDocument(),
			);
		});
	});

	describe('defaultIsOpen prop', () => {
		it('should open the popup on mount when set to true', async () => {
			render(<PopupSelectOpenTest defaultIsOpen />);

			// Popup should be open after some time:
			await waitFor(() => {
				expect(PORTALED_CONTAINER.querySelector('.popup-select__menu-list')).toBeInTheDocument();
			});
		});

		it('should not open the popup on mount when set to false', () => {
			render(<PopupSelectOpenTest defaultIsOpen={false} />);

			// Popup should be closed
			expect(PORTALED_CONTAINER.getElementsByClassName(RENDERED_POPUP_CLASS).length).toBe(0);
		});

		it('should not open the popup if set to true after mount', () => {
			const { rerender } = render(<PopupSelectOpenTest defaultIsOpen={false} />);

			// Popup should be closed
			expect(PORTALED_CONTAINER.getElementsByClassName(RENDERED_POPUP_CLASS).length).toBe(0);

			rerender(<PopupSelectOpenTest defaultIsOpen />);

			// Popup should remain closed
			expect(PORTALED_CONTAINER.getElementsByClassName(RENDERED_POPUP_CLASS).length).toBe(0);
		});
	});

	describe('trigger button', () => {
		const renderPopupSelect = () => {
			const view = render(
				<PopupSelect
					options={OPTIONS}
					target={({ isOpen: _isOpen, ...triggerProps }) => (
						<button type="button" {...triggerProps}>
							Target
						</button>
					)}
					label="Options"
				/>,
			);

			return { ...view, trigger: screen.getByText('Target') };
		};

		it('should have aria-haspopup attribute', () => {
			const { trigger } = renderPopupSelect();
			expect(trigger).toHaveAttribute('aria-haspopup', 'true');
		});

		it('should have aria-expanded attribute', async () => {
			const { trigger } = renderPopupSelect();

			expect(trigger).toHaveAttribute('aria-expanded', 'false');

			await user.click(trigger);

			expect(trigger).toHaveAttribute('aria-expanded', 'true');
		});

		it('when open, should have aria-controls attribute which is equal to the popup container id', async () => {
			const { trigger, container } = renderPopupSelect();

			expect(trigger).not.toHaveAttribute('aria-controls');
			// opens popup
			await user.click(trigger);

			const controlledId = trigger.getAttribute('aria-controls');
			expect(controlledId).toBeDefined();

			const body = container.parentElement as HTMLBodyElement;

			const popupWrapper = body.querySelector(`[id="${controlledId}"]`);
			expect(popupWrapper).toBeDefined();
		});
	});

	describe('onMenuOpen and onMenuClose handlers', () => {
		it('should trigger onMenuOpen and onMenuClose methods when opened and closed respectively', async () => {
			const onMenuOpenMock = jest.fn();
			const onMenuCloseMock = jest.fn();
			render(
				<React.Fragment>
					<PopupSelect
						options={OPTIONS}
						value={OPTIONS[0]}
						testId={testId}
						onMenuOpen={onMenuOpenMock}
						onMenuClose={onMenuCloseMock}
						target={({ ref }) => (
							<button type="button" ref={ref} data-testid="select-trigger">
								Target
							</button>
						)}
						label="Options"
					/>
					<button type="button" data-testid="focus-decoy">
						Focus decoy
					</button>
				</React.Fragment>,
			);

			const selectTrigger = screen.getByText('Target');

			await user.click(selectTrigger);

			expect(screen.getByTestId(new RegExp(`${testId}.*placeholder`))).toBeInTheDocument();

			await user.click(selectTrigger);

			expect(onMenuOpenMock).toHaveBeenCalledTimes(1);
			expect(onMenuCloseMock).toHaveBeenCalledTimes(1);
		});
	});

	describe('UNSAFE_is_experimental_generic', () => {
		const testId = 'popup-select';
		const renderPopupSelect = () => {
			const view = render(
				<PopupSelect
					options={OPTIONS}
					target={({ isOpen: _isOpen, ...triggerProps }) => (
						<button type="button" {...triggerProps}>
							Target
						</button>
					)}
					testId={testId}
					UNSAFE_is_experimental_generic
				/>,
			);

			return { ...view, trigger: screen.getByText('Target') };
		};

		it('should pass down and replace semantics', async () => {
			const { trigger } = renderPopupSelect();

			await user.click(trigger);

			const input = screen.getByTestId(`${testId}-select--input`);
			expect(input).toHaveAttribute('aria-haspopup', 'dialog');
			expect(input).not.toHaveAttribute('aria-haspopup', 'true');

			const dialog = screen.getByTestId(`${testId}-select--listbox`);
			expect(dialog).toHaveAttribute('role', 'dialog');
			expect(dialog).not.toHaveAttribute('role', 'listbox');
			expect(dialog).not.toHaveAttribute('aria-multiselectable');

			const list = within(dialog).getByRole('list');
			expect(within(list).queryAllByRole('listitem')).toHaveLength(OPTIONS.length);
			expect(within(list).queryAllByRole('option')).toHaveLength(0);
		});
	});
});
