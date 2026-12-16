import React, { useEffect } from 'react';

import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { replaceRaf, type Stub } from 'raf-stub';

import { Popup } from '@atlaskit/popup/popup';
import { flushPopoverExit } from '@atlaskit/top-layer/testing/flush-popover-exit';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { DropdownItem } from '../../dropdown-item';
import { DropdownItemGroup } from '../../dropdown-item-group';
import { DropdownMenu } from '../../dropdown-menu';
import type { CustomTriggerProps } from '../../types';

const triggerText = 'Options';

/**
 * Everything except `setTimeout`/`clearTimeout`, which are the only APIs we need to control
 * in order to flush `focus-trap`'s deferred initial focus.
 */
const TIMER_APIS_TO_LEAVE_ALONE = [
	'Date',
	'cancelAnimationFrame',
	'cancelIdleCallback',
	'clearImmediate',
	'clearInterval',
	'hrtime',
	'nextTick',
	'performance',
	'queueMicrotask',
	'requestAnimationFrame',
	'requestIdleCallback',
	'setImmediate',
	'setInterval',
] as const;

describe('dropdown menu keyboard navigation', () => {
	// requestAnimationFrame is replaced by raf-stub
	replaceRaf();
	const requestAnimationFrame = window.requestAnimationFrame as unknown as Stub;

	// `focus-trap` >= 2.4.6 applies the trap's initial focus inside a `setTimeout(…, 0)`
	// rather than synchronously within `activate()`. Popup activates the trap in a
	// `requestAnimationFrame` callback, so stepping raf-stub alone is no longer enough for
	// focus to have landed. Faking only the timer APIs lets us flush that deferred focus
	// synchronously, keeping these tests free of polling. `requestAnimationFrame` is left
	// real so raf-stub stays in control of it.
	beforeEach(() => {
		jest.useFakeTimers({ doNotFake: [...TIMER_APIS_TO_LEAVE_ALONE] });
	});

	afterEach(() => {
		jest.useRealTimers();
	});

	afterAll(() => {
		requestAnimationFrame.reset();
	});

	/**
	 * Step a single animation frame, then flush any focus deferred by `focus-trap`.
	 */
	function stepFrame() {
		requestAnimationFrame.step();
		jest.runOnlyPendingTimers();
	}

	/**
	 * Flush all pending animation frames, then any focus deferred by `focus-trap`.
	 */
	function flushFrames() {
		requestAnimationFrame.flush();
		jest.runOnlyPendingTimers();
	}

	function openDropdownWithClick(element: HTMLElement) {
		// JSDOM sets clientX and clientY to 0,0
		// for all click events. This breaks the if condition
		// used inside dropdown menu to differentiate mouse clicks
		// from the "clicks" triggered by the keyboard
		// when Enter or Space is pressed.
		fireEvent.click(element, {
			clientX: 1,
			clientY: 1,
			detail: 1,
		});

		stepFrame();
	}

	/**
	 * Press a key on the focused element, as a keyboard does. The top-layer menu listens for keys on
	 * the menu, not on the trigger.
	 */
	async function pressKey(key: string) {
		const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
		await user.keyboard(`{${key}}`);
	}

	function openDropdownWithKeydown(element: HTMLElement) {
		fireEvent.focus(element);
		stepFrame();

		fireEvent.keyDown(element, {
			key: 'ArrowDown',
			code: 'ArrowDown',
		});
		flushFrames();
	}

	const items = ['Move', 'Clone', 'Delete'];
	const testId = 'testId';

	it('should NOT open the menu when DOWN arrow is pressed while the trigger is NOT focused', () => {
		render(
			<DropdownMenu trigger={triggerText} testId={testId}>
				<DropdownItemGroup>
					{items.map((text) => (
						<DropdownItem>{text}</DropdownItem>
					))}
				</DropdownItemGroup>
			</DropdownMenu>,
		);

		fireEvent.keyDown(screen.getByTestId(`${testId}--trigger`), {
			key: 'ArrowDown',
			code: 'ArrowDown',
		});

		expect(screen.queryByTestId(`${testId}--content`)).not.toBeInTheDocument();
	});

	it('should open the menu when DOWN arrow is pressed while the trigger is focused', () => {
		render(
			<DropdownMenu trigger={triggerText} testId={testId}>
				<DropdownItemGroup>
					{items.map((text) => (
						<DropdownItem>{text}</DropdownItem>
					))}
				</DropdownItemGroup>
			</DropdownMenu>,
		);
		openDropdownWithKeydown(screen.getByTestId(`${testId}--trigger`));

		expect(screen.getByTestId(`${testId}--content`)).toBeInTheDocument();
	});

	describe('with open menu', () => {
		it('should focus the first element by default when accessed using a keyboard', () => {
			render(
				<DropdownMenu trigger={triggerText} testId={testId}>
					<DropdownItemGroup>
						{items.map((text) => (
							<DropdownItem>{text}</DropdownItem>
						))}
					</DropdownItemGroup>
				</DropdownMenu>,
			);

			openDropdownWithKeydown(screen.getByTestId(`${testId}--trigger`));
			// @ts-expect-error - FUN-1770 TS2769: noUncheckedIndexedAccess diagnostics at this line
			expect(screen.getByText(items[0])).toBeInTheDocument();

			stepFrame();

			const firstMenuItem = screen.getAllByRole('menuitem')[0];
			expect(firstMenuItem).toHaveAccessibleName(items[0]);
			expect(firstMenuItem).toHaveFocus();
		});

		it('should focus the first element when opened with a mouse', () => {
			passGate('platform-dst-top-layer');
			render(
				<DropdownMenu trigger={triggerText} testId={testId}>
					<DropdownItemGroup>
						{items.map((text) => (
							<DropdownItem>{text}</DropdownItem>
						))}
					</DropdownItemGroup>
				</DropdownMenu>,
			);

			openDropdownWithClick(screen.getByTestId(`${testId}--trigger`));

			// A `role="menu"` focuses its first item on every open, pointer or keyboard.
			const firstMenuItem = screen.getAllByRole('menuitem')[0];
			expect(firstMenuItem).toHaveAccessibleName(items[0]);
			expect(firstMenuItem).toHaveFocus();
		});

		// TODO(top-layer): in production, legacy Popup puts
		// its focus trap on the motion container, which cannot take focus, so a mouse open leaves focus
		// on the trigger. The top layer focuses the first item instead (see the test above).
		it.skip('should focus the content wrapper when clicked with a mouse (legacy)', () => {
			// Legacy: a mouse open focuses the menu wrapper. The top-layer path focuses the first item.
			failGate('platform-dst-top-layer');
			render(
				<DropdownMenu trigger={triggerText} testId={testId}>
					<DropdownItemGroup>
						{items.map((text) => (
							<DropdownItem>{text}</DropdownItem>
						))}
					</DropdownItemGroup>
				</DropdownMenu>,
			);

			openDropdownWithClick(screen.getByTestId(`${testId}--trigger`));

			// @ts-expect-error - FUN-1770 TS2769: noUncheckedIndexedAccess diagnostics at this line
			expect(screen.getByText(items[0])).toBeInTheDocument();
			stepFrame();

			expect(screen.getByTestId(`${testId}--content`)).toHaveFocus();
		});

		it('should focus the next element on pressing the DOWN arrow', async () => {
			passGate('platform-dst-top-layer');
			render(
				<DropdownMenu trigger={triggerText} testId={testId}>
					<DropdownItemGroup>
						{items.map((text) => (
							<DropdownItem>{text}</DropdownItem>
						))}
					</DropdownItemGroup>
				</DropdownMenu>,
			);
			openDropdownWithClick(screen.getByTestId(`${testId}--trigger`));
			expect(screen.getAllByRole('menuitem')[0]).toHaveFocus();

			await pressKey('ArrowDown');
			stepFrame();

			const secondMenuItem = screen.getAllByRole('menuitem')[1];
			expect(secondMenuItem).toHaveAccessibleName(items[1]);
			expect(secondMenuItem).toHaveFocus();
		});

		it('should focus the next element on pressing the DOWN arrow (legacy)', () => {
			// Legacy: a mouse open focuses the menu wrapper, so the first DOWN focuses the first item.
			failGate('platform-dst-top-layer');
			render(
				<DropdownMenu trigger={triggerText} testId={testId}>
					<DropdownItemGroup>
						{items.map((text) => (
							<DropdownItem>{text}</DropdownItem>
						))}
					</DropdownItemGroup>
				</DropdownMenu>,
			);
			openDropdownWithClick(screen.getByTestId(`${testId}--trigger`));

			fireEvent.keyDown(screen.getByTestId(`${testId}--trigger`), {
				key: 'ArrowDown',
				code: 'ArrowDown',
			});

			fireEvent.keyDown(screen.getByTestId(`${testId}--trigger`), {
				key: 'ArrowDown',
				code: 'ArrowDown',
			});

			stepFrame();

			const secondMenuItem = screen.getAllByRole('menuitem')[1];
			expect(secondMenuItem).toHaveAccessibleName(items[1]);
			expect(secondMenuItem).toHaveFocus();
		});
	});

	it('should focus the previous element on pressing the UP arrow', async () => {
		render(
			<DropdownMenu trigger={triggerText} testId={testId}>
				<DropdownItemGroup>
					{items.map((text) => (
						<DropdownItem>{text}</DropdownItem>
					))}
				</DropdownItemGroup>
			</DropdownMenu>,
		);

		// Open the menu and bring focus to the first element be focused
		openDropdownWithKeydown(screen.getByTestId(`${testId}--trigger`));

		// Bring focus to the second element
		await pressKey('ArrowDown');

		// Bring focus to the third element
		await pressKey('ArrowDown');

		// Bring focus to the previous element
		await pressKey('ArrowUp');
		stepFrame();

		const lastMenuItem = screen.getAllByRole('menuitem')[1];
		expect(lastMenuItem).toHaveAccessibleName(items[1]);
		expect(lastMenuItem).toHaveFocus();
	});

	it('should wrap to asynchronously loaded first content on pressing the DOWN arrow', async () => {
		let updateAsyncContent: ((show: boolean) => void) | undefined;
		const AsyncDropdownItem = () => {
			const [shouldShowAsyncContent, setShowAsyncContent] = React.useState(false);
			useEffect(() => {
				updateAsyncContent = (show: boolean) => setShowAsyncContent(show);
			}, []);
			return shouldShowAsyncContent ? (
				<>
					<DropdownItem>Async 1</DropdownItem>
					<DropdownItem>Async 2</DropdownItem>
				</>
			) : null;
		};

		render(
			<DropdownMenu trigger={triggerText} testId={testId}>
				<AsyncDropdownItem key="async" />
				{items.map((text) => (
					<DropdownItem key={text}>{text}</DropdownItem>
				))}
			</DropdownMenu>,
		);

		const dropdownElement = screen.getByTestId(`${testId}--trigger`);

		openDropdownWithClick(dropdownElement);

		const initialMenuItems = screen.getAllByRole('menuitem');
		expect(initialMenuItems.length).toEqual(3);
		expect(initialMenuItems.map((e) => e.textContent)).toEqual(items);

		await act(async () => {
			updateAsyncContent?.(true);
			flushFrames();
		});

		const asyncMenuItems = screen.getAllByRole('menuitem');
		expect(asyncMenuItems.length).toEqual(5);
		expect(asyncMenuItems.map((e) => e.textContent)).toEqual(['Async 1', 'Async 2', ...items]);

		// Start from an explicit position rather than relying on deferred initial focus.
		const lastMenuItem = asyncMenuItems[asyncMenuItems.length - 1];
		// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
		act(() => lastMenuItem.focus());
		// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
		fireEvent.keyDown(lastMenuItem, {
			key: 'ArrowDown',
			code: 'ArrowDown',
		});
		expect(asyncMenuItems[0]).toHaveFocus();
	});

	it('should skip over disabled items while keyboard navigating', async () => {
		passGate('platform-dst-top-layer');
		const second = 'Second';
		const fourth = 'Fourth';
		const secondLast = 'Second Last';

		render(
			<DropdownMenu trigger={triggerText} testId={testId}>
				<DropdownItemGroup>
					<DropdownItem isDisabled>First</DropdownItem>
					<DropdownItem>{second}</DropdownItem>
					<DropdownItem isDisabled={true}>Third</DropdownItem>
					<DropdownItem>{fourth}</DropdownItem>
					<DropdownItem>{secondLast}</DropdownItem>
					<DropdownItem isDisabled>Last</DropdownItem>
				</DropdownItemGroup>
			</DropdownMenu>,
		);
		openDropdownWithClick(screen.getByTestId(`${testId}--trigger`));

		// The first item that is not disabled takes focus on open.
		const allMenuItems = screen.getAllByRole('menuitem');
		const secondMenuItem = allMenuItems[1];
		expect(secondMenuItem).toHaveAccessibleName(second);
		expect(secondMenuItem).toHaveFocus();

		await pressKey('ArrowDown');
		stepFrame();

		const fourthMenuItem = allMenuItems[3];
		expect(fourthMenuItem).toHaveAccessibleName(fourth);
		expect(fourthMenuItem).toHaveFocus();

		await pressKey('ArrowUp');
		stepFrame();

		expect(secondMenuItem).toHaveFocus();

		await pressKey('End');
		stepFrame();

		const secondLastMenuItem = allMenuItems.slice(-2)[0];
		expect(secondLastMenuItem).toHaveAccessibleName(secondLast);
		expect(secondLastMenuItem).toHaveFocus();

		await pressKey('Home');
		stepFrame();

		expect(secondMenuItem).toHaveFocus();
	});

	it('should skip over disabled items while keyboard navigating (legacy)', () => {
		// Legacy: a mouse open focuses the menu wrapper, so the first DOWN focuses the first item.
		failGate('platform-dst-top-layer');
		const second = 'Second';
		const fourth = 'Fourth';
		const secondLast = 'Second Last';

		render(
			<DropdownMenu trigger={triggerText} testId={testId}>
				<DropdownItemGroup>
					<DropdownItem isDisabled>First</DropdownItem>
					<DropdownItem>{second}</DropdownItem>
					<DropdownItem isDisabled={true}>Third</DropdownItem>
					<DropdownItem>{fourth}</DropdownItem>
					<DropdownItem>{secondLast}</DropdownItem>
					<DropdownItem isDisabled>Last</DropdownItem>
				</DropdownItemGroup>
			</DropdownMenu>,
		);
		openDropdownWithClick(screen.getByTestId(`${testId}--trigger`));

		fireEvent.keyDown(screen.getByTestId(`${testId}--trigger`), {
			key: 'ArrowDown',
			code: 'ArrowDown',
		});

		fireEvent.keyDown(screen.getByTestId(`${testId}--trigger`), {
			key: 'ArrowDown',
			code: 'ArrowDown',
		});

		stepFrame();

		const allMenuItems = screen.getAllByRole('menuitem');
		const fourthMenuItem = allMenuItems[3];
		expect(fourthMenuItem).toHaveAccessibleName(fourth);
		expect(fourthMenuItem).toHaveFocus();

		fireEvent.keyDown(screen.getByTestId(`${testId}--trigger`), {
			key: 'ArrowUp',
			code: 'ArrowUp',
		});
		stepFrame();

		const secondMenuItem = allMenuItems[1];
		expect(secondMenuItem).toHaveAccessibleName(second);
		expect(secondMenuItem).toHaveFocus();

		fireEvent.keyDown(screen.getByTestId(`${testId}--trigger`), {
			key: 'End',
			code: 'End',
		});
		stepFrame();

		const secondLastMenuItem = allMenuItems.slice(-2)[0];
		expect(secondLastMenuItem).toHaveAccessibleName(secondLast);
		expect(secondLastMenuItem).toHaveFocus();

		fireEvent.keyDown(screen.getByTestId(`${testId}--trigger`), {
			key: 'Home',
			code: 'Home',
		});
		stepFrame();

		expect(secondMenuItem).toHaveFocus();
	});

	it('should skip disabled elements and focus on the first focusable element with autoFucus', () => {
		render(
			<DropdownMenu trigger={triggerText} testId={testId} autoFocus>
				<DropdownItemGroup>
					<DropdownItem isDisabled>{items[0]}</DropdownItem>
					<DropdownItem>{items[1]}</DropdownItem>
					<DropdownItem>{items[2]}</DropdownItem>
				</DropdownItemGroup>
			</DropdownMenu>,
		);
		openDropdownWithClick(screen.getByTestId(`${testId}--trigger`));

		const secondMenuItem = screen.getAllByRole('menuitem')[1];
		expect(secondMenuItem).toHaveAccessibleName(items[1]);
		expect(secondMenuItem).toHaveFocus();
	});

	it('should skip disabled elements and focus on the first focusable element with keyboard navigation', () => {
		render(
			<DropdownMenu trigger={triggerText} testId={testId}>
				<DropdownItemGroup>
					<DropdownItem isDisabled>{items[0]}</DropdownItem>
					<DropdownItem>{items[1]}</DropdownItem>
					<DropdownItem>{items[2]}</DropdownItem>
				</DropdownItemGroup>
			</DropdownMenu>,
		);
		openDropdownWithKeydown(screen.getByTestId(`${testId}--trigger`));

		const secondMenuItem = screen.getAllByRole('menuitem')[1];
		expect(secondMenuItem).toHaveAccessibleName(items[1]);
		expect(secondMenuItem).toHaveFocus();
	});

	it('should focus the first element on pressing the HOME arrow', async () => {
		render(
			<DropdownMenu trigger={triggerText} testId={testId}>
				<DropdownItemGroup>
					{items.map((text) => (
						<DropdownItem>{text}</DropdownItem>
					))}
				</DropdownItemGroup>
			</DropdownMenu>,
		);
		openDropdownWithClick(screen.getByTestId(`${testId}--trigger`));

		await pressKey('ArrowDown');

		await pressKey('Home');
		stepFrame();

		const firstMenuItem = screen.getAllByRole('menuitem')[0];
		expect(firstMenuItem).toHaveAccessibleName(items[0]);
		expect(firstMenuItem).toHaveFocus();
	});

	it('should focus the last element on pressing the END arrow', async () => {
		render(
			<DropdownMenu trigger={triggerText} testId={testId}>
				<DropdownItemGroup>
					{items.map((text) => (
						<DropdownItem>{text}</DropdownItem>
					))}
				</DropdownItemGroup>
			</DropdownMenu>,
		);
		openDropdownWithClick(screen.getByTestId(`${testId}--trigger`));

		await pressKey('ArrowDown');

		await pressKey('End');

		stepFrame();

		const lastMenuItem = screen.getAllByRole('menuitem').slice(-1)[0];
		expect(lastMenuItem).toHaveAccessibleName(items.slice(-1)[0]);
		expect(lastMenuItem).toHaveFocus();
	});

	it('should loop and move focus to the last element while the first element is focused and KEY_UP pressed', async () => {
		render(
			<DropdownMenu trigger={triggerText} testId={testId}>
				<DropdownItemGroup>
					{items.map((text) => (
						<DropdownItem>{text}</DropdownItem>
					))}
				</DropdownItemGroup>
			</DropdownMenu>,
		);

		// Open the menu and bring focus to the first element be focused
		openDropdownWithKeydown(screen.getByTestId(`${testId}--trigger`));

		const firstMenuItem = screen.getAllByRole('menuitem')[0];
		expect(firstMenuItem).toHaveAccessibleName(items[0]);
		expect(firstMenuItem).toHaveFocus();

		await pressKey('ArrowUp');
		stepFrame();

		// Assert that the focus has looped over to the last element
		const lastMenuItem = screen.getAllByRole('menuitem')[items.length - 1];
		expect(lastMenuItem).toHaveAccessibleName(items[items.length - 1]);
		expect(lastMenuItem).toHaveFocus();
	});

	it('should loop and move focus to the first element whild the last element is focused and KEY_DOWN pressed', () => {
		render(
			<DropdownMenu trigger={triggerText} testId={testId}>
				<DropdownItemGroup>
					{items.map((text) => (
						<DropdownItem>{text}</DropdownItem>
					))}
				</DropdownItemGroup>
			</DropdownMenu>,
		);

		// Open the menu and bring focus to the first element be focused
		openDropdownWithKeydown(screen.getByTestId(`${testId}--trigger`));

		let index = 0;

		// Bring focus to the last element
		while (index < 3) {
			const menuItem = screen.getAllByRole('menuitem')[index];
			expect(menuItem).toHaveAccessibleName(items[index]);
			expect(menuItem).toHaveFocus();

			// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
			fireEvent.keyDown(menuItem, {
				key: 'ArrowDown',
				code: 'ArrowDown',
			});
			stepFrame();

			index++;
		}
		// Assert that the focus has looped over to the first element
		const firstMenuItem = screen.getAllByRole('menuitem')[0];
		expect(firstMenuItem).toHaveFocus();
	});

	it('should not allow the dropdown to reopen if the trigger is activated again', () => {
		const onOpenChange = jest.fn();
		render(
			<DropdownMenu trigger={triggerText} testId={testId} onOpenChange={onOpenChange}>
				<DropdownItemGroup>
					{items.map((text) => (
						<DropdownItem>{text}</DropdownItem>
					))}
				</DropdownItemGroup>
			</DropdownMenu>,
		);

		openDropdownWithKeydown(screen.getByTestId(`${testId}--trigger`));
		expect(screen.getByTestId(`${testId}--content`)).toBeInTheDocument();
		expect(onOpenChange).toHaveBeenCalledWith({
			isOpen: true,
			event: expect.any(KeyboardEvent),
		});
		expect(onOpenChange).toHaveBeenCalledTimes(1);

		onOpenChange.mockClear();

		// this should not be possible to do as focus should not be able
		// to go back to the trigger when the menu is open, but checking here to be safe
		openDropdownWithKeydown(screen.getByTestId(`${testId}--trigger`));
		expect(screen.getByTestId(`${testId}--content`)).toBeInTheDocument();
		expect(onOpenChange).not.toHaveBeenCalled();
	});

	describe('Left and Right arrow navigation (ARIA)', () => {
		it('should NOT close the root menu when Left arrow is pressed (no navigation within menu)', () => {
			render(
				<DropdownMenu trigger={triggerText} testId={testId}>
					<DropdownItemGroup>
						{items.map((text) => (
							<DropdownItem key={text}>{text}</DropdownItem>
						))}
					</DropdownItemGroup>
				</DropdownMenu>,
			);

			openDropdownWithKeydown(screen.getByTestId(`${testId}--trigger`));
			expect(screen.getByTestId(`${testId}--content`)).toBeInTheDocument();

			const firstMenuItem = screen.getAllByRole('menuitem')[0];
			// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
			fireEvent.keyDown(firstMenuItem, {
				key: 'ArrowLeft',
				code: 'ArrowLeft',
			});
			stepFrame();

			// Root menu stays open; Left does not navigate within menu
			expect(screen.getByTestId(`${testId}--content`)).toBeInTheDocument();
		});

		it('should open nested menu when Right arrow is pressed on nested trigger', () => {
			const NestedDropdown = ({ level = 0 }: { level?: number }) => (
				<DropdownMenu
					shouldRenderToParent
					placement="right-start"
					testId={`nested-${level}`}
					trigger={({ triggerRef, ...triggerProps }) => (
						<DropdownItem {...triggerProps} ref={triggerRef}>
							Nested Menu
						</DropdownItem>
					)}
				>
					<DropdownItemGroup>
						<NestedDropdown level={level + 1} />
						<DropdownItem testId={`nested-item-${level + 1}`}>Item</DropdownItem>
					</DropdownItemGroup>
				</DropdownMenu>
			);

			render(
				<DropdownMenu trigger={triggerText} testId={testId}>
					<DropdownItemGroup>
						<NestedDropdown level={1} />
						<DropdownItem>Regular item</DropdownItem>
					</DropdownItemGroup>
				</DropdownMenu>,
			);

			openDropdownWithKeydown(screen.getByTestId(`${testId}--trigger`));
			expect(screen.getByTestId(`${testId}--content`)).toBeInTheDocument();

			// Focus the nested trigger (first menuitem)
			const nestedTrigger = screen.getByText('Nested Menu');
			nestedTrigger.focus();
			stepFrame();

			fireEvent.keyDown(nestedTrigger, {
				key: 'ArrowRight',
				code: 'ArrowRight',
			});
			flushFrames();

			expect(screen.getByTestId('nested-1--content')).toBeInTheDocument();
		});

		it('should close nested menu and return focus to parent trigger when Left arrow is pressed', async () => {
			const NestedDropdown = ({ level = 0 }: { level?: number }) => (
				<DropdownMenu
					shouldRenderToParent
					placement="right-start"
					testId={`nested-${level}`}
					trigger={({ triggerRef, ...triggerProps }) => (
						<DropdownItem {...triggerProps} ref={triggerRef}>
							Nested Menu
						</DropdownItem>
					)}
				>
					<DropdownItemGroup>
						<DropdownItem testId={`nested-item-${level + 1}`}>Nested item</DropdownItem>
					</DropdownItemGroup>
				</DropdownMenu>
			);

			render(
				<DropdownMenu trigger={triggerText} testId={testId}>
					<DropdownItemGroup>
						<NestedDropdown level={1} />
					</DropdownItemGroup>
				</DropdownMenu>,
			);

			openDropdownWithKeydown(screen.getByTestId(`${testId}--trigger`));
			const parentNestedTrigger = screen.getByText('Nested Menu');
			fireEvent.click(parentNestedTrigger, { clientX: 1, clientY: 1, detail: 1 });
			stepFrame();

			expect(screen.getByTestId('nested-1--content')).toBeInTheDocument();

			const nestedMenuItem = screen.getByText('Nested item');
			nestedMenuItem.focus();

			fireEvent.keyDown(nestedMenuItem, {
				key: 'ArrowLeft',
				code: 'ArrowLeft',
			});
			stepFrame();
			// The top-layer menu unmounts after its exit settles.
			await flushPopoverExit();

			expect(screen.queryByTestId('nested-1--content')).not.toBeInTheDocument();
			expect(screen.getByTestId('nested-1--trigger')).toHaveFocus();
		});
	});

	describe('shouldPreventEscapePropagation', () => {
		it('should close the dropdown and call stopPropagation when Escape is pressed and shouldPreventEscapePropagation is true', async () => {
			// Legacy only. On the top-layer path the prop does nothing: one Escape closes one layer, so
			// the menu closes and its parent stays open (see the playwright spec).
			failGate('platform-dst-top-layer');
			const mockOnOpenChange = jest.fn();

			render(
				<DropdownMenu
					trigger={triggerText}
					testId={testId}
					onOpenChange={mockOnOpenChange}
					shouldPreventEscapePropagation={true}
				>
					<DropdownItemGroup>
						{items.map((text) => (
							<DropdownItem>{text}</DropdownItem>
						))}
					</DropdownItemGroup>
				</DropdownMenu>,
			);

			openDropdownWithClick(screen.getByTestId(`${testId}--trigger`));
			expect(screen.getByTestId(`${testId}--content`)).toBeInTheDocument();
			mockOnOpenChange.mockClear();

			const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true });
			const spy = jest.spyOn(event, 'stopPropagation');

			fireEvent(screen.getByTestId(`${testId}--content`), event);
			stepFrame();
			// The menu unmounts after its exit animation. Then run the listener cleanup that the
			// unmount defers, so this menu's Escape listener does not leak into the next test.
			await flushPopoverExit();
			act(() => {
				jest.runOnlyPendingTimers();
			});

			expect(screen.queryByTestId(`${testId}--content`)).not.toBeInTheDocument();
			expect(mockOnOpenChange).toHaveBeenCalledWith({
				isOpen: false,
				event: expect.any(Object),
			});
			expect(spy).toHaveBeenCalled();
			spy.mockRestore();
		});

		it('should close the dropdown and NOT call stopPropagation when Escape is pressed and shouldPreventEscapePropagation is false (default)', async () => {
			const mockOnOpenChange = jest.fn();

			render(
				<DropdownMenu
					trigger={triggerText}
					testId={testId}
					onOpenChange={mockOnOpenChange}
					shouldPreventEscapePropagation={false}
				>
					<DropdownItemGroup>
						{items.map((text) => (
							<DropdownItem>{text}</DropdownItem>
						))}
					</DropdownItemGroup>
				</DropdownMenu>,
			);

			openDropdownWithClick(screen.getByTestId(`${testId}--trigger`));
			expect(screen.getByTestId(`${testId}--content`)).toBeInTheDocument();
			mockOnOpenChange.mockClear();

			const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true });
			const spy = jest.spyOn(event, 'stopPropagation');

			fireEvent(screen.getByTestId(`${testId}--content`), event);
			stepFrame();
			// The top-layer menu unmounts after its exit settles.
			await flushPopoverExit();

			expect(screen.queryByTestId(`${testId}--content`)).not.toBeInTheDocument();
			expect(mockOnOpenChange).toHaveBeenCalledWith({
				isOpen: false,
				event: expect.any(Object),
			});
			expect(spy).not.toHaveBeenCalled();
			spy.mockRestore();
		});
	});

	describe('legacy menu items that trigger a popup', () => {
		beforeEach(() => {
			failGate('platform-dst-top-layer');
		});

		function expectFocusOrderOnArrowDown(names: string[]) {
			names.forEach((name, index) => {
				if (index > 0) {
					fireEvent.keyDown(screen.getByRole('menuitem', { name: names[index - 1] }), {
						key: 'ArrowDown',
						code: 'ArrowDown',
					});
					flushFrames();
				}
				expect(screen.getByRole('menuitem', { name })).toHaveFocus();
			});
		}

		it('reaches a Popup trigger item and visits a nested menu trigger once', () => {
			failGate('platform-dst-new-menu');
			render(
				<DropdownMenu trigger={triggerText} testId={testId}>
					<DropdownItemGroup>
						<DropdownItem>Before</DropdownItem>
						<Popup
							isOpen={false}
							content={() => <div>Explanation</div>}
							trigger={(triggerProps) => <DropdownItem {...triggerProps}>Delete</DropdownItem>}
						/>
						<DropdownMenu
							trigger={({ triggerRef, ...props }: CustomTriggerProps) => (
								<DropdownItem {...props} ref={triggerRef}>
									More
								</DropdownItem>
							)}
						>
							<DropdownItem>Nested action</DropdownItem>
						</DropdownMenu>
						<DropdownItem>After</DropdownItem>
					</DropdownItemGroup>
				</DropdownMenu>,
			);
			openDropdownWithKeydown(screen.getByTestId(`${testId}--trigger`));
			flushFrames();

			expectFocusOrderOnArrowDown(['Before', 'Delete', 'More', 'After', 'Before']);
		});

		it.each([false, true])(
			'registers items rendered beside a nested menu trigger once each, new menu %s',
			(isNewMenu) => {
				(isNewMenu ? passGate : failGate)('platform-dst-new-menu');
				render(
					<DropdownMenu trigger={triggerText} testId={testId}>
						<DropdownItemGroup>
							<DropdownItem>Before</DropdownItem>
							<DropdownMenu
								trigger={({ triggerRef }: CustomTriggerProps) => (
									<>
										<DropdownItem ref={triggerRef}>More</DropdownItem>
										<DropdownItem aria-haspopup="dialog">Share</DropdownItem>
										<Popup
											isOpen={false}
											content={() => <div>Explanation</div>}
											trigger={(triggerProps) => (
												<DropdownItem {...triggerProps}>Delete</DropdownItem>
											)}
										/>
									</>
								)}
							>
								<DropdownItem>Nested action</DropdownItem>
							</DropdownMenu>
							<DropdownItem>After</DropdownItem>
						</DropdownItemGroup>
					</DropdownMenu>,
				);
				openDropdownWithKeydown(screen.getByTestId(`${testId}--trigger`));
				flushFrames();

				// The legacy focus manager follows registration order, so only assert that one
				// cycle reaches every item once.
				const items = ['Before', 'More', 'Share', 'Delete', 'After'].map((name) =>
					screen.getByRole('menuitem', { name }),
				);
				const visited: HTMLElement[] = [];
				for (let i = 0; i < items.length; i++) {
					const focused = items.find((item) => item.matches(':focus'));
					expect(focused).toBeDefined();
					visited.push(focused as HTMLElement);
					fireEvent.keyDown(focused as HTMLElement, { key: 'ArrowDown', code: 'ArrowDown' });
					flushFrames();
				}
				expect(new Set(visited).size).toBe(items.length);
				expect(items[0]).toHaveFocus();
			},
		);
	});
});
