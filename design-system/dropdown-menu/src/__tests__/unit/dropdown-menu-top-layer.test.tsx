import React, { useRef } from 'react';

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { type Stub } from 'raf-stub';

import { passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { DropdownItemCheckbox } from '../../checkbox/dropdown-item-checkbox';
import { DropdownItemCheckboxGroup } from '../../checkbox/dropdown-item-checkbox-group';
import { DropdownItem } from '../../dropdown-item';
import { DropdownItemGroup } from '../../dropdown-item-group';
import { DropdownMenu } from '../../dropdown-menu';
import { DropdownItemRadio } from '../../radio/dropdown-item-radio';
import { DropdownItemRadioGroup } from '../../radio/dropdown-item-radio-group';

afterEach(() => {
	jest.clearAllMocks();
});

const testId = 'dropdown';
const triggerText = 'Options';

describe('DropdownMenu top-layer rendering', () => {
	it('renders a trigger button by default', async () => {
		passGate('platform-dst-top-layer');

		const { container } = render(
			<DropdownMenu trigger={triggerText} testId={testId}>
				<DropdownItemGroup>
					<DropdownItem>Move</DropdownItem>
				</DropdownItemGroup>
			</DropdownMenu>,
		);

		expect(screen.getByTestId(`${testId}--trigger`)).toBeInTheDocument();
		expect(screen.getByRole('button', { name: triggerText })).toBeInTheDocument();

		await expect(container).toBeAccessible();
	});

	it('sets aria-expanded on the trigger', () => {
		passGate('platform-dst-top-layer');

		render(
			<DropdownMenu trigger={triggerText} testId={testId}>
				<DropdownItemGroup>
					<DropdownItem>Move</DropdownItem>
				</DropdownItemGroup>
			</DropdownMenu>,
		);

		const trigger = screen.getByTestId(`${testId}--trigger`);
		expect(trigger).toHaveAttribute('aria-expanded', 'false');
	});

	it('sets aria-haspopup="menu" on the trigger', () => {
		passGate('platform-dst-top-layer');

		render(
			<DropdownMenu trigger={triggerText} testId={testId}>
				<DropdownItemGroup>
					<DropdownItem>Move</DropdownItem>
				</DropdownItemGroup>
			</DropdownMenu>,
		);

		const trigger = screen.getByTestId(`${testId}--trigger`);
		expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
	});

	it('calls onOpenChange when trigger is clicked', () => {
		passGate('platform-dst-top-layer');

		const onOpenChange = jest.fn();

		render(
			<DropdownMenu trigger={triggerText} testId={testId} onOpenChange={onOpenChange}>
				<DropdownItemGroup>
					<DropdownItem>Move</DropdownItem>
				</DropdownItemGroup>
			</DropdownMenu>,
		);

		fireEvent.click(screen.getByTestId(`${testId}--trigger`));
		expect(onOpenChange).toHaveBeenCalledWith(expect.objectContaining({ isOpen: true }));
	});

	it('calls onOpenChange with isOpen=false when toggled closed', () => {
		passGate('platform-dst-top-layer');

		const onOpenChange = jest.fn();

		render(
			<DropdownMenu trigger={triggerText} testId={testId} isOpen={true} onOpenChange={onOpenChange}>
				<DropdownItemGroup>
					<DropdownItem>Move</DropdownItem>
				</DropdownItemGroup>
			</DropdownMenu>,
		);

		fireEvent.click(screen.getByTestId(`${testId}--trigger`));
		expect(onOpenChange).toHaveBeenCalledWith(expect.objectContaining({ isOpen: false }));
	});

	it('renders a custom trigger via render prop', () => {
		passGate('platform-dst-top-layer');

		render(
			<DropdownMenu
				testId={testId}
				trigger={(triggerProps) => (
					<button type="button" {...triggerProps} ref={triggerProps.triggerRef}>
						Custom trigger
					</button>
				)}
			>
				<DropdownItemGroup>
					<DropdownItem>Move</DropdownItem>
				</DropdownItemGroup>
			</DropdownMenu>,
		);

		expect(screen.getByRole('button', { name: 'Custom trigger' })).toBeInTheDocument();
	});

	it('renders Popup.Content with role="menu" and label', () => {
		passGate('platform-dst-top-layer');

		render(
			<DropdownMenu trigger={triggerText} testId={testId} isOpen={true} label="Actions menu">
				<DropdownItemGroup>
					<DropdownItem>Move</DropdownItem>
				</DropdownItemGroup>
			</DropdownMenu>,
		);

		// The content element should have role="menu" via Popover
		const content = screen.getByTestId(`${testId}--content`);
		expect(content).toBeInTheDocument();
		expect(content).toHaveAttribute('role', 'menu');
	});

	it('renders the test ID on the content', () => {
		passGate('platform-dst-top-layer');

		render(
			<DropdownMenu trigger={triggerText} testId={testId} isOpen={true}>
				<DropdownItemGroup>
					<DropdownItem>Move</DropdownItem>
				</DropdownItemGroup>
			</DropdownMenu>,
		);

		expect(screen.getByTestId(`${testId}--content`)).toBeInTheDocument();
	});

	it('passes menuLabel for aria labelling', () => {
		passGate('platform-dst-top-layer');

		render(
			<DropdownMenu trigger={triggerText} testId={testId} isOpen={true} menuLabel="Actions">
				<DropdownItemGroup>
					<DropdownItem>Move</DropdownItem>
				</DropdownItemGroup>
			</DropdownMenu>,
		);

		const content = screen.getByTestId(`${testId}--content`);
		expect(content).toHaveAttribute('aria-label', 'Actions');
		expect(screen.getByTestId(`${testId}--menu-wrapper--menu-group`)).not.toHaveAttribute(
			'aria-label',
		);
	});

	it('renders children within a MenuGroup', () => {
		passGate('platform-dst-top-layer');

		render(
			<DropdownMenu trigger={triggerText} testId={testId} isOpen={true}>
				<DropdownItemGroup>
					<DropdownItem testId="item-move">Move</DropdownItem>
					<DropdownItem testId="item-clone">Clone</DropdownItem>
				</DropdownItemGroup>
			</DropdownMenu>,
		);

		expect(screen.getByTestId('item-move')).toBeInTheDocument();
		expect(screen.getByTestId('item-clone')).toBeInTheDocument();
	});

	it('shows a loading spinner when isLoading=true', () => {
		passGate('platform-dst-top-layer');

		render(
			<DropdownMenu
				trigger={triggerText}
				testId={testId}
				isOpen={true}
				isLoading={true}
				statusLabel="Loading items"
			>
				<DropdownItemGroup>
					<DropdownItem>Move</DropdownItem>
				</DropdownItemGroup>
			</DropdownMenu>,
		);

		expect(screen.getByTestId(`${testId}--menu-wrapper--loading-indicator`)).toBeInTheDocument();
	});

	it('renders with defaultOpen=true', () => {
		passGate('platform-dst-top-layer');

		render(
			<DropdownMenu trigger={triggerText} testId={testId} defaultOpen={true}>
				<DropdownItemGroup>
					<DropdownItem>Move</DropdownItem>
				</DropdownItemGroup>
			</DropdownMenu>,
		);

		expect(screen.getByTestId(`${testId}--content`)).toBeInTheDocument();
	});
});

// ────────────────────────────────────────────────────
// Accessibility-focused tests
// ────────────────────────────────────────────────────

describe('WCAG 4.1.2 Name, Role, Value — ARIA attributes', () => {
	it('trigger has aria-controls referencing the content element', () => {
		passGate('platform-dst-top-layer');

		render(
			<DropdownMenu trigger={triggerText} testId={testId} isOpen={true}>
				<DropdownItemGroup>
					<DropdownItem>Move</DropdownItem>
				</DropdownItemGroup>
			</DropdownMenu>,
		);

		const trigger = screen.getByTestId(`${testId}--trigger`);
		const ariaControls = trigger.getAttribute('aria-controls');
		expect(ariaControls).toBeTruthy();

		// The popover element has role="menu" and the matching id
		const menus = screen.getAllByRole('menu');
		const popoverMenu = menus.find((el) => el.hasAttribute('popover'));
		expect(popoverMenu).toHaveAttribute('id', ariaControls ?? '');
	});

	it('content element has role="menu"', () => {
		passGate('platform-dst-top-layer');

		render(
			<DropdownMenu trigger={triggerText} testId={testId} isOpen={true}>
				<DropdownItemGroup>
					<DropdownItem>Move</DropdownItem>
				</DropdownItemGroup>
			</DropdownMenu>,
		);

		const content = screen.getByTestId(`${testId}--content`);
		expect(content).toHaveAttribute('role', 'menu');
	});

	it('menu items have role="menuitem"', () => {
		passGate('platform-dst-top-layer');

		render(
			<DropdownMenu trigger={triggerText} testId={testId} isOpen={true}>
				<DropdownItemGroup>
					<DropdownItem>Move</DropdownItem>
					<DropdownItem>Clone</DropdownItem>
				</DropdownItemGroup>
			</DropdownMenu>,
		);

		const menuItems = screen.getAllByRole('menuitem');
		expect(menuItems).toHaveLength(2);
		expect(menuItems[0]).toHaveAccessibleName('Move');
		expect(menuItems[1]).toHaveAccessibleName('Clone');
	});

	it('checkbox items have role="menuitemcheckbox"', () => {
		passGate('platform-dst-top-layer');

		render(
			<DropdownMenu trigger={triggerText} testId={testId} isOpen={true}>
				<DropdownItemCheckboxGroup id="actions">
					<DropdownItemCheckbox id="bold">Bold</DropdownItemCheckbox>
					<DropdownItemCheckbox id="italic">Italic</DropdownItemCheckbox>
				</DropdownItemCheckboxGroup>
			</DropdownMenu>,
		);

		const checkboxItems = screen.getAllByRole('menuitemcheckbox');
		expect(checkboxItems).toHaveLength(2);
	});

	it('radio items have role="menuitemradio"', () => {
		passGate('platform-dst-top-layer');

		render(
			<DropdownMenu trigger={triggerText} testId={testId} isOpen={true}>
				<DropdownItemRadioGroup id="sort">
					<DropdownItemRadio id="asc">Ascending</DropdownItemRadio>
					<DropdownItemRadio id="desc">Descending</DropdownItemRadio>
				</DropdownItemRadioGroup>
			</DropdownMenu>,
		);

		const radioItems = screen.getAllByRole('menuitemradio');
		expect(radioItems).toHaveLength(2);
	});

	it('uses trigger text as fallback aria-label when no menuLabel or label provided', () => {
		passGate('platform-dst-top-layer');

		render(
			<DropdownMenu trigger={triggerText} testId={testId} isOpen={true}>
				<DropdownItemGroup>
					<DropdownItem>Move</DropdownItem>
				</DropdownItemGroup>
			</DropdownMenu>,
		);

		const content = screen.getByTestId(`${testId}--content`);
		// Falls back to trigger text ("Options") when no menuLabel/label
		expect(content).toHaveAttribute('aria-label', triggerText);
	});

	it('prefers menuLabel over label and trigger text for aria-label', () => {
		passGate('platform-dst-top-layer');

		render(
			<DropdownMenu
				trigger={triggerText}
				testId={testId}
				isOpen={true}
				menuLabel="Primary actions"
				label="Actions button"
			>
				<DropdownItemGroup>
					<DropdownItem>Move</DropdownItem>
				</DropdownItemGroup>
			</DropdownMenu>,
		);

		const content = screen.getByTestId(`${testId}--content`);
		expect(content).toHaveAttribute('aria-label', 'Primary actions');
	});
});

describe('WCAG 2.1.1 Keyboard — menu item click behavior', () => {
	it('moves focus through menu items with ArrowDown', () => {
		passGate('platform-dst-top-layer');

		render(
			<DropdownMenu trigger={triggerText} testId={testId} isOpen={true}>
				<DropdownItemGroup>
					<DropdownItem>Move</DropdownItem>
					<DropdownItem>Clone</DropdownItem>
				</DropdownItemGroup>
			</DropdownMenu>,
		);

		const menuItems = screen.getAllByRole('menuitem');
		act(() => {
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			menuItems[0].focus();
		});

		// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
		fireEvent.keyDown(menuItems[0], { key: 'ArrowDown', code: 'ArrowDown' });

		expect(menuItems[1]).toHaveFocus();
	});

	it('closes menu when a menuitem is clicked', () => {
		passGate('platform-dst-top-layer');

		const onOpenChange = jest.fn();

		render(
			<DropdownMenu trigger={triggerText} testId={testId} isOpen={true} onOpenChange={onOpenChange}>
				<DropdownItemGroup>
					<DropdownItem>Move</DropdownItem>
					<DropdownItem>Clone</DropdownItem>
				</DropdownItemGroup>
			</DropdownMenu>,
		);

		// Click the first menuitem
		// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
		fireEvent.click(screen.getAllByRole('menuitem')[0]);

		expect(onOpenChange).toHaveBeenCalledWith(expect.objectContaining({ isOpen: false }));
	});

	it('does NOT close menu when menuitemcheckbox is clicked', () => {
		passGate('platform-dst-top-layer');

		const onOpenChange = jest.fn();

		render(
			<DropdownMenu trigger={triggerText} testId={testId} isOpen={true} onOpenChange={onOpenChange}>
				<DropdownItemCheckboxGroup id="options">
					<DropdownItemCheckbox id="bold">Bold</DropdownItemCheckbox>
				</DropdownItemCheckboxGroup>
			</DropdownMenu>,
		);

		onOpenChange.mockClear();

		fireEvent.click(screen.getByRole('menuitemcheckbox'));

		// onOpenChange should NOT have been called with isOpen: false
		const closeCalls = onOpenChange.mock.calls.filter(
			([arg]: [{ isOpen: boolean }]) => arg.isOpen === false,
		);
		expect(closeCalls).toHaveLength(0);
	});

	it('does NOT close menu when menuitemradio is clicked', () => {
		passGate('platform-dst-top-layer');

		const onOpenChange = jest.fn();

		render(
			<DropdownMenu trigger={triggerText} testId={testId} isOpen={true} onOpenChange={onOpenChange}>
				<DropdownItemRadioGroup id="sort">
					<DropdownItemRadio id="asc">Ascending</DropdownItemRadio>
				</DropdownItemRadioGroup>
			</DropdownMenu>,
		);

		onOpenChange.mockClear();

		fireEvent.click(screen.getByRole('menuitemradio'));

		// onOpenChange should NOT have been called with isOpen: false
		const closeCalls = onOpenChange.mock.calls.filter(
			([arg]: [{ isOpen: boolean }]) => arg.isOpen === false,
		);
		expect(closeCalls).toHaveLength(0);
	});
});

describe('Selection state — checkbox and radio persistence', () => {
	it('checkbox items toggle checked state on click', () => {
		passGate('platform-dst-top-layer');

		render(
			<DropdownMenu trigger={triggerText} testId={testId} isOpen={true}>
				<DropdownItemCheckboxGroup id="actions">
					<DropdownItemCheckbox id="bold">Bold</DropdownItemCheckbox>
					<DropdownItemCheckbox id="italic">Italic</DropdownItemCheckbox>
				</DropdownItemCheckboxGroup>
			</DropdownMenu>,
		);

		const boldCheckbox = screen.getByRole('menuitemcheckbox', { name: 'Bold' });
		expect(boldCheckbox).not.toBeChecked();

		fireEvent.click(boldCheckbox);
		expect(boldCheckbox).toBeChecked();

		// Click again to toggle off
		fireEvent.click(boldCheckbox);
		expect(boldCheckbox).not.toBeChecked();
	});

	it('radio items switch selection within group', () => {
		passGate('platform-dst-top-layer');

		render(
			<DropdownMenu trigger={triggerText} testId={testId} isOpen={true}>
				<DropdownItemRadioGroup id="sort">
					<DropdownItemRadio id="asc">Ascending</DropdownItemRadio>
					<DropdownItemRadio id="desc">Descending</DropdownItemRadio>
				</DropdownItemRadioGroup>
			</DropdownMenu>,
		);

		const ascending = screen.getByRole('menuitemradio', { name: 'Ascending' });
		const descending = screen.getByRole('menuitemradio', { name: 'Descending' });

		expect(ascending).not.toBeChecked();
		expect(descending).not.toBeChecked();

		fireEvent.click(ascending);
		expect(ascending).toBeChecked();
		expect(descending).not.toBeChecked();

		fireEvent.click(descending);
		expect(descending).toBeChecked();
		expect(ascending).not.toBeChecked();
	});

	it('checkbox defaultSelected items start checked', () => {
		passGate('platform-dst-top-layer');

		render(
			<DropdownMenu trigger={triggerText} testId={testId} isOpen={true}>
				<DropdownItemCheckboxGroup id="options">
					<DropdownItemCheckbox id="bold" defaultSelected>
						Bold
					</DropdownItemCheckbox>
					<DropdownItemCheckbox id="italic">Italic</DropdownItemCheckbox>
				</DropdownItemCheckboxGroup>
			</DropdownMenu>,
		);

		expect(screen.getByRole('menuitemcheckbox', { name: 'Bold' })).toBeChecked();
		expect(screen.getByRole('menuitemcheckbox', { name: 'Italic' })).not.toBeChecked();
	});

	it('radio defaultSelected items start checked', () => {
		passGate('platform-dst-top-layer');

		render(
			<DropdownMenu trigger={triggerText} testId={testId} isOpen={true}>
				<DropdownItemRadioGroup id="sort">
					<DropdownItemRadio id="asc" defaultSelected>
						Ascending
					</DropdownItemRadio>
					<DropdownItemRadio id="desc">Descending</DropdownItemRadio>
				</DropdownItemRadioGroup>
			</DropdownMenu>,
		);

		expect(screen.getByRole('menuitemradio', { name: 'Ascending' })).toBeChecked();
		expect(screen.getByRole('menuitemradio', { name: 'Descending' })).not.toBeChecked();
	});
});

describe('Loading state behavior', () => {
	it('omits aria-busy when loading is initially undefined', () => {
		passGate('platform-dst-top-layer');

		const { rerender } = render(<DropdownMenu trigger={triggerText} isOpen />);
		expect(screen.getByRole('menu')).not.toHaveAttribute('aria-busy');

		rerender(<DropdownMenu trigger={triggerText} isOpen isLoading />);
		expect(screen.getByRole('menu')).toHaveAttribute('aria-busy', 'true');

		rerender(<DropdownMenu trigger={triggerText} isOpen />);
		expect(screen.getByRole('menu')).toHaveAttribute('aria-busy', 'false');
	});

	it('updates the menu busy state when loading changes', () => {
		passGate('platform-dst-top-layer');

		const { rerender } = render(
			<DropdownMenu trigger={triggerText} isOpen isLoading>
				<DropdownItem>Loaded action</DropdownItem>
			</DropdownMenu>,
		);
		expect(screen.getByRole('menu')).toHaveAttribute('aria-busy', 'true');

		rerender(
			<DropdownMenu trigger={triggerText} isOpen isLoading={false}>
				<DropdownItem>Loaded action</DropdownItem>
			</DropdownMenu>,
		);
		expect(screen.getByRole('menu')).toHaveAttribute('aria-busy', 'false');
		expect(screen.getByRole('menuitem', { name: 'Loaded action' })).toBeVisible();

		rerender(<DropdownMenu trigger={triggerText} isOpen isLoading />);
		expect(screen.getByRole('menu')).toHaveAttribute('aria-busy', 'true');
	});

	it('keeps an aria-busy value that it did not set', () => {
		passGate('platform-dst-top-layer');

		const { rerender } = render(<DropdownMenu trigger={triggerText} isOpen />);
		// As `DropdownTrigger` in `@atlassian/entry-points` does while its content loads.
		screen.getByRole('menu').setAttribute('aria-busy', 'true');

		rerender(<DropdownMenu trigger={triggerText} isOpen />);
		expect(screen.getByRole('menu')).toHaveAttribute('aria-busy', 'true');
	});

	it('renders loading indicator as a menuitem', () => {
		passGate('platform-dst-top-layer');

		render(
			<DropdownMenu trigger={triggerText} testId={testId} isOpen={true} isLoading={true}>
				<DropdownItemGroup>
					<DropdownItem>Loaded action</DropdownItem>
				</DropdownItemGroup>
			</DropdownMenu>,
		);

		// Loading indicator should be a menuitem (matches legacy behavior)
		expect(screen.queryAllByRole('menuitem')).toHaveLength(1);
	});

	it('displays default loading label', () => {
		passGate('platform-dst-top-layer');

		render(
			<DropdownMenu trigger={triggerText} testId={testId} isOpen={true} isLoading={true}>
				<DropdownItemGroup>
					<DropdownItem>Loaded action</DropdownItem>
				</DropdownItemGroup>
			</DropdownMenu>,
		);

		const loadingIndicator = screen.getByTestId(`${testId}--menu-wrapper--loading-indicator`);
		expect(loadingIndicator).toHaveAccessibleName('Loading');
	});

	it('displays custom loading label via statusLabel', () => {
		passGate('platform-dst-top-layer');

		const statusLabel = 'Fetching items';

		render(
			<DropdownMenu
				trigger={triggerText}
				testId={testId}
				isOpen={true}
				isLoading={true}
				statusLabel={statusLabel}
			>
				<DropdownItemGroup>
					<DropdownItem>Loaded action</DropdownItem>
				</DropdownItemGroup>
			</DropdownMenu>,
		);

		const loadingIndicator = screen.getByTestId(`${testId}--menu-wrapper--loading-indicator`);
		expect(loadingIndicator).toHaveAccessibleName(statusLabel);
	});
});

describe('onOpenChange callback — event parameter', () => {
	it('passes native event when trigger is clicked to open', () => {
		passGate('platform-dst-top-layer');

		const onOpenChange = jest.fn();

		render(
			<DropdownMenu trigger={triggerText} testId={testId} onOpenChange={onOpenChange}>
				<DropdownItemGroup>
					<DropdownItem>Move</DropdownItem>
				</DropdownItemGroup>
			</DropdownMenu>,
		);

		fireEvent.click(screen.getByTestId(`${testId}--trigger`));

		expect(onOpenChange).toHaveBeenCalledWith(
			expect.objectContaining({ isOpen: true, event: expect.anything() }),
		);
	});

	it('passes a Tab keyboard event when Tab closes the menu', async () => {
		passGate('platform-dst-top-layer');

		const onOpenChange = jest.fn();

		render(
			<DropdownMenu trigger={triggerText} testId={testId} isOpen={true} onOpenChange={onOpenChange}>
				<DropdownItemGroup>
					<DropdownItem>Move</DropdownItem>
				</DropdownItemGroup>
			</DropdownMenu>,
		);

		const menuItems = screen.getAllByRole('menuitem');

		act(() => {
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			menuItems[0].focus();
		});

		onOpenChange.mockClear();

		// The native popover toggle event is queued after hidePopover().
		// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
		fireEvent.keyDown(menuItems[0], { key: 'Tab', code: 'Tab' });

		await waitFor(() => {
			expect(onOpenChange).toHaveBeenCalledWith({
				isOpen: false,
				event: expect.objectContaining({ type: 'keydown', key: 'Tab' }),
			});
		});
	});

	it('passes a Tab keyboard event to every menu that Tab closes, and Escape after a reopen', async () => {
		passGate('platform-dst-top-layer');

		const onOpenChange = jest.fn();
		const onNestedOpenChange = jest.fn();

		render(
			<DropdownMenu trigger={triggerText} testId={testId} onOpenChange={onOpenChange}>
				<DropdownItemGroup>
					<DropdownMenu
						testId="nested"
						onOpenChange={onNestedOpenChange}
						trigger={({ triggerRef, ...triggerProps }) => (
							<DropdownItem {...triggerProps} ref={triggerRef}>
								More
							</DropdownItem>
						)}
					>
						<DropdownItemGroup>
							<DropdownItem>Nested item</DropdownItem>
						</DropdownItemGroup>
					</DropdownMenu>
				</DropdownItemGroup>
			</DropdownMenu>,
		);

		await userEvent.click(screen.getByTestId(`${testId}--trigger`));
		await userEvent.click(screen.getByRole('menuitem', { name: 'More' }));
		const nestedItem = screen.getByRole('menuitem', { name: 'Nested item' });
		expect(nestedItem).toHaveFocus();
		onOpenChange.mockClear();
		onNestedOpenChange.mockClear();

		fireEvent.keyDown(nestedItem, { key: 'Tab', code: 'Tab' });

		await waitFor(() => {
			expect(onOpenChange).toHaveBeenCalledWith({
				isOpen: false,
				event: expect.objectContaining({ type: 'keydown', key: 'Tab' }),
			});
		});
		expect(onNestedOpenChange).toHaveBeenCalledWith({
			isOpen: false,
			event: expect.objectContaining({ type: 'keydown', key: 'Tab' }),
		});

		await userEvent.click(screen.getByTestId(`${testId}--trigger`));
		expect(screen.getByRole('menuitem', { name: 'More' })).toHaveFocus();
		onOpenChange.mockClear();

		await userEvent.keyboard('{Escape}');

		await waitFor(() => {
			expect(onOpenChange).toHaveBeenCalledWith({
				isOpen: false,
				event: expect.objectContaining({ type: 'keydown', key: 'Escape' }),
			});
		});
	});

	it('passes an Escape keyboard event when Escape closes the menu', async () => {
		passGate('platform-dst-top-layer');

		const onOpenChange = jest.fn();

		render(
			<DropdownMenu trigger={triggerText} testId={testId} onOpenChange={onOpenChange}>
				<DropdownItemGroup>
					<DropdownItem>Move</DropdownItem>
				</DropdownItemGroup>
			</DropdownMenu>,
		);

		await userEvent.click(screen.getByTestId(`${testId}--trigger`));
		expect(screen.getByRole('menuitem', { name: 'Move' })).toHaveFocus();
		onOpenChange.mockClear();

		await userEvent.keyboard('{Escape}');

		await waitFor(() => {
			expect(onOpenChange).toHaveBeenCalledWith({
				isOpen: false,
				event: expect.any(KeyboardEvent),
			});
		});
		expect(onOpenChange.mock.calls[0][0].event).toHaveProperty('key', 'Escape');
	});

	it('passes a mouse event when an outside press closes the menu', async () => {
		passGate('platform-dst-top-layer');

		const onOpenChange = jest.fn();

		render(
			<>
				<button type="button">Outside</button>
				<DropdownMenu trigger={triggerText} testId={testId} onOpenChange={onOpenChange}>
					<DropdownItemGroup>
						<DropdownItem>Move</DropdownItem>
					</DropdownItemGroup>
				</DropdownMenu>
			</>,
		);

		await userEvent.click(screen.getByTestId(`${testId}--trigger`));
		onOpenChange.mockClear();

		await userEvent.click(screen.getByRole('button', { name: 'Outside' }));

		await waitFor(() => {
			expect(onOpenChange).toHaveBeenCalledWith({
				isOpen: false,
				event: expect.any(MouseEvent),
			});
		});
	});

	it('passes a Left arrow keyboard event when Left arrow closes a nested menu', async () => {
		passGate('platform-dst-top-layer');

		const onNestedOpenChange = jest.fn();

		render(
			<DropdownMenu trigger={triggerText} testId={testId}>
				<DropdownItemGroup>
					<DropdownMenu
						testId="nested"
						onOpenChange={onNestedOpenChange}
						trigger={({ triggerRef, ...triggerProps }) => (
							<DropdownItem {...triggerProps} ref={triggerRef}>
								More
							</DropdownItem>
						)}
					>
						<DropdownItemGroup>
							<DropdownItem>Nested item</DropdownItem>
						</DropdownItemGroup>
					</DropdownMenu>
				</DropdownItemGroup>
			</DropdownMenu>,
		);

		await userEvent.click(screen.getByTestId(`${testId}--trigger`));
		await userEvent.click(screen.getByRole('menuitem', { name: 'More' }));
		expect(screen.getByRole('menuitem', { name: 'Nested item' })).toHaveFocus();
		onNestedOpenChange.mockClear();

		await userEvent.keyboard('{ArrowLeft}');

		expect(onNestedOpenChange).toHaveBeenCalledWith({
			isOpen: false,
			event: expect.objectContaining({ type: 'keydown', key: 'ArrowLeft' }),
		});
	});
});

describe('DropdownMenu top-layer: closing', () => {
	beforeEach(() => {
		passGate('platform-dst-top-layer');
	});

	it('stays open on a click on a group title', async () => {
		render(
			<DropdownMenu trigger={triggerText} testId={testId}>
				<DropdownItemGroup title="Actions">
					<DropdownItem>Move</DropdownItem>
				</DropdownItemGroup>
			</DropdownMenu>,
		);
		await userEvent.click(screen.getByTestId(`${testId}--trigger`));

		// The title has `role="menuitem"`, but it is not an item.
		await userEvent.click(screen.getByText('Actions'));

		expect(screen.getByTestId(`${testId}--content`)).toBeVisible();
	});

	it('closes on a click on an item in a group with a title', async () => {
		render(
			<DropdownMenu trigger={triggerText} testId={testId}>
				<DropdownItemGroup title="Actions">
					<DropdownItem>Move</DropdownItem>
				</DropdownItemGroup>
			</DropdownMenu>,
		);
		await userEvent.click(screen.getByTestId(`${testId}--trigger`));

		await userEvent.click(screen.getByRole('menuitem', { name: 'Move' }));

		await waitFor(() => {
			expect(screen.queryByTestId(`${testId}--content`)).not.toBeInTheDocument();
		});
	});

	const ReturnFocusExample = () => {
		const returnFocusRef = useRef<HTMLButtonElement>(null);
		return (
			<>
				<DropdownMenu trigger={triggerText} testId={testId} returnFocusRef={returnFocusRef}>
					<DropdownItemGroup>
						<DropdownItem>Move</DropdownItem>
					</DropdownItemGroup>
				</DropdownMenu>
				<button type="button" ref={returnFocusRef}>
					Focus target
				</button>
			</>
		);
	};

	// Master's top-layer path never focused the ref on item select either, so this pins the
	// behaviour; the Escape test below shows the change.
	it('ignores returnFocusRef: focus returns to the trigger when a menu item is selected', async () => {
		render(<ReturnFocusExample />);

		await userEvent.click(screen.getByTestId(`${testId}--trigger`));
		await userEvent.click(screen.getByRole('menuitem', { name: 'Move' }));
		expect(screen.getByTestId(`${testId}--trigger`)).toHaveAttribute('aria-expanded', 'false');

		// Legacy focused `returnFocusRef` in an animation frame. Flush it to show nothing does now.
		act(() => {
			(window.requestAnimationFrame as unknown as Stub).flush();
		});

		expect(screen.getByTestId(`${testId}--trigger`)).toHaveFocus();
	});

	it('ignores returnFocusRef: focus returns to the trigger on Escape', async () => {
		render(<ReturnFocusExample />);

		await userEvent.click(screen.getByTestId(`${testId}--trigger`));
		expect(screen.getByRole('menuitem', { name: 'Move' })).toHaveFocus();
		await userEvent.keyboard('{Escape}');
		expect(screen.getByTestId(`${testId}--trigger`)).toHaveAttribute('aria-expanded', 'false');

		act(() => {
			(window.requestAnimationFrame as unknown as Stub).flush();
		});

		expect(screen.getByTestId(`${testId}--trigger`)).toHaveFocus();
	});

	it('closes every menu when an item of a nested menu is clicked', async () => {
		const onOpenChange = jest.fn();
		const onNestedOpenChange = jest.fn();

		render(
			<DropdownMenu trigger={triggerText} testId={testId} onOpenChange={onOpenChange}>
				<DropdownItemGroup>
					<DropdownMenu
						testId="nested"
						onOpenChange={onNestedOpenChange}
						trigger={({ triggerRef, ...triggerProps }) => (
							<DropdownItem {...triggerProps} ref={triggerRef}>
								More
							</DropdownItem>
						)}
					>
						<DropdownItemGroup>
							<DropdownItem>Nested item</DropdownItem>
						</DropdownItemGroup>
					</DropdownMenu>
				</DropdownItemGroup>
			</DropdownMenu>,
		);

		await userEvent.click(screen.getByTestId(`${testId}--trigger`));
		await userEvent.click(screen.getByRole('menuitem', { name: 'More' }));
		onOpenChange.mockClear();

		await userEvent.click(screen.getByRole('menuitem', { name: 'Nested item' }));

		expect(onNestedOpenChange).toHaveBeenLastCalledWith(
			expect.objectContaining({ isOpen: false, event: expect.objectContaining({ type: 'click' }) }),
		);
		expect(onOpenChange).toHaveBeenLastCalledWith(
			expect.objectContaining({ isOpen: false, event: expect.objectContaining({ type: 'click' }) }),
		);
		expect(screen.getByTestId(`${testId}--trigger`)).toHaveAttribute('aria-expanded', 'false');
	});

	it('keeps every menu open when a checkbox item of a nested menu is clicked', async () => {
		const onOpenChange = jest.fn();
		const onNestedOpenChange = jest.fn();

		render(
			<DropdownMenu trigger={triggerText} testId={testId} onOpenChange={onOpenChange}>
				<DropdownItemGroup>
					<DropdownMenu
						testId="nested"
						onOpenChange={onNestedOpenChange}
						trigger={({ triggerRef, ...triggerProps }) => (
							<DropdownItem {...triggerProps} ref={triggerRef}>
								More
							</DropdownItem>
						)}
					>
						<DropdownItemCheckboxGroup id="nested-options">
							<DropdownItemCheckbox id="nested-checkbox">Nested checkbox</DropdownItemCheckbox>
						</DropdownItemCheckboxGroup>
					</DropdownMenu>
				</DropdownItemGroup>
			</DropdownMenu>,
		);

		await userEvent.click(screen.getByTestId(`${testId}--trigger`));
		await userEvent.click(screen.getByRole('menuitem', { name: 'More' }));
		onOpenChange.mockClear();
		onNestedOpenChange.mockClear();

		await userEvent.click(screen.getByRole('menuitemcheckbox', { name: 'Nested checkbox' }));

		expect(onNestedOpenChange).not.toHaveBeenCalled();
		expect(onOpenChange).not.toHaveBeenCalled();
		expect(screen.getByTestId('nested--trigger')).toHaveAttribute('aria-expanded', 'true');
		expect(screen.getByTestId(`${testId}--trigger`)).toHaveAttribute('aria-expanded', 'true');
	});
});

describe('Trigger aria-label via label prop', () => {
	it('renders aria-label on default trigger via label prop', () => {
		passGate('platform-dst-top-layer');

		render(
			<DropdownMenu trigger={triggerText} testId={testId} label="more actions">
				<DropdownItemGroup>
					<DropdownItem>Move</DropdownItem>
				</DropdownItemGroup>
			</DropdownMenu>,
		);

		const trigger = screen.getByTestId(`${testId}--trigger`);
		expect(trigger).toHaveAttribute('aria-label', 'more actions');
	});

	it('does not render aria-label if label prop is absent', () => {
		passGate('platform-dst-top-layer');

		render(
			<DropdownMenu trigger={triggerText} testId={testId}>
				<DropdownItemGroup>
					<DropdownItem>Move</DropdownItem>
				</DropdownItemGroup>
			</DropdownMenu>,
		);

		const trigger = screen.getByTestId(`${testId}--trigger`);
		// label prop not provided — aria-label should not be set
		// (The trigger text "Options" is used as visible label, not aria-label)
		expect(trigger).not.toHaveAttribute('aria-label');
	});
});

describe('WCAG 1.3.2 — DOM order (no portals)', () => {
	it('menu content is rendered in the component tree, not portalled to body', () => {
		passGate('platform-dst-top-layer');

		const { container } = render(
			<DropdownMenu trigger={triggerText} testId={testId} isOpen={true}>
				<DropdownItemGroup>
					<DropdownItem>Move</DropdownItem>
				</DropdownItemGroup>
			</DropdownMenu>,
		);

		// The content should be inside the rendered container (no portal to body end)
		const content = screen.getByTestId(`${testId}--content`);
		expect(container).toContainElement(content);
	});

	it('trigger and content are siblings in DOM (logical reading order)', () => {
		passGate('platform-dst-top-layer');

		render(
			<DropdownMenu trigger={triggerText} testId={testId} isOpen={true}>
				<DropdownItemGroup>
					<DropdownItem>Move</DropdownItem>
				</DropdownItemGroup>
			</DropdownMenu>,
		);

		const trigger = screen.getByTestId(`${testId}--trigger`);
		const content = screen.getByTestId(`${testId}--content`);

		// Content should come after trigger in document order
		const position = trigger.compareDocumentPosition(content);
		// DOCUMENT_POSITION_FOLLOWING = 4
		expect(position & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
	});
});
