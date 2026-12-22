import React from 'react';

import { fireEvent } from '@testing-library/react';

import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { screen } from '@atlassian/testing-library/screen';
import { render } from '@atlassian/testing-library/testing-library/react';

import { getShortcutKeys } from '../../entry-points/toolbar-keyboard-shortcut-hint';
import { toolbarMenuElements } from '../toolbar-menu-elements';
import { ToolbarDropdownItem } from '../ToolbarDropdownItem';
import { ToolbarDropdownItemSection } from '../ToolbarDropdownItemSection';
import { ToolbarKeyboardShortcutHint } from '../ToolbarKeyboardShortcutHint';
import { ToolbarMenuContainer } from '../ToolbarMenuContainer';
import { ToolbarNestedDropdownMenu } from '../ToolbarNestedDropdownMenu';

const mockCloseMenu = jest.fn();
jest.mock('../ToolbarDropdownMenuContext', () => ({
	useToolbarDropdownMenu: () => ({ closeMenu: mockCloseMenu }),
}));

it.each([
	['Ctrl++', ['Ctrl', 'Plus']],
	['⌃⌥→', ['⌃', '⌥', '→']],
	['[]', undefined],
])('parses dropdown shortcut label %s', (label, keys) => {
	expect(getShortcutKeys(label)).toEqual(keys);
});

describe.each([false, true])(
	'ToolbarDropdownItem with the new menu gate set to %s',
	(useNewMenu) => {
		beforeEach(() => {
			mockCloseMenu.mockClear();
			if (useNewMenu) {
				passGate('platform-dst-new-menu');
			} else {
				failGate('platform-dst-new-menu');
			}
		});

		it('does not infer menuitemradio for selected button items without explicit role', async () => {
			render(
				<div role="menu">
					<ToolbarDropdownItem isSelected>Selected button</ToolbarDropdownItem>
				</div>,
			);

			const item = screen.getByRole('menuitem', { name: 'Selected button' });
			expect(item).not.toHaveAttribute('role', 'menuitemradio');
			expect(item).not.toHaveAttribute('aria-checked');
			expect(item).not.toHaveAttribute('aria-pressed');
			await expect(document.body).toBeAccessible();
		});

		it('sets aria-checked for selected button items with explicit menuitemradio role', () => {
			render(
				<div role="menu">
					<ToolbarDropdownItem isSelected role="menuitemradio">
						Selected radio button
					</ToolbarDropdownItem>
				</div>,
			);

			const item = screen.getByRole('menuitemradio', { name: 'Selected radio button' });
			expect(item).toHaveAttribute('aria-checked', 'true');
			expect(item).not.toHaveAttribute('aria-pressed');
		});

		it('does not infer menuitemradio for selected anchor items without explicit role', () => {
			render(
				<div role="menu">
					<ToolbarDropdownItem href="https://www.atlassian.com" isSelected>
						Selected anchor
					</ToolbarDropdownItem>
				</div>,
			);

			const item = screen.getByRole('menuitem', { name: 'Selected anchor' });
			expect(item).not.toHaveAttribute('role', 'menuitemradio');
			expect(item).not.toHaveAttribute('aria-checked');
			expect(item).not.toHaveAttribute('aria-pressed');
		});

		it('sets aria-checked for selected anchor items with explicit menuitemradio role', () => {
			render(
				<div role="menu">
					<ToolbarDropdownItem href="https://www.atlassian.com" isSelected role="menuitemradio">
						Selected radio anchor
					</ToolbarDropdownItem>
				</div>,
			);

			const item = screen.getByRole('menuitemradio', { name: 'Selected radio anchor' });
			expect(item).toHaveAttribute('aria-checked', 'true');
			expect(item).not.toHaveAttribute('aria-pressed');
		});

		it('sets aria-checked for selected button items with explicit menuitemcheckbox role', () => {
			render(
				<div role="menu">
					<ToolbarDropdownItem isSelected role="menuitemcheckbox">
						Selected checkbox button
					</ToolbarDropdownItem>
				</div>,
			);

			const item = screen.getByRole('menuitemcheckbox', { name: 'Selected checkbox button' });
			expect(item).toHaveAttribute('aria-checked', 'true');
			expect(item).not.toHaveAttribute('aria-pressed');
		});

		it('sets aria-checked for selected anchor items with explicit menuitemcheckbox role', () => {
			render(
				<div role="menu">
					<ToolbarDropdownItem href="https://www.atlassian.com" isSelected role="menuitemcheckbox">
						Selected checkbox anchor
					</ToolbarDropdownItem>
				</div>,
			);

			const item = screen.getByRole('menuitemcheckbox', { name: 'Selected checkbox anchor' });
			expect(item).toHaveAttribute('aria-checked', 'true');
			expect(item).not.toHaveAttribute('aria-pressed');
		});

		it('keeps the parent menu open and exposes the nested dialog state', () => {
			const onClick = jest.fn();
			render(
				<div role="menu">
					<ToolbarDropdownItem
						id="credits-trigger"
						aria-haspopup="dialog"
						hasNestedDropdownMenu
						isSelected
						onClick={onClick}
					>
						Ask Rovo
					</ToolbarDropdownItem>
				</div>,
			);
			const item = screen.getByRole('menuitem');
			fireEvent.click(item);
			expect(onClick).toHaveBeenCalledTimes(1);
			expect(mockCloseMenu).not.toHaveBeenCalled();
			expect(item).toHaveAttribute('id', 'credits-trigger');
			expect(item).toHaveAttribute('aria-haspopup', 'dialog');
			expect(item).not.toHaveAttribute('aria-controls');
			expect(item).toHaveAttribute('aria-expanded', 'true');
		});

		it('still closes the parent menu for a regular action', () => {
			render(
				<div role="menu">
					<ToolbarDropdownItem>Run action</ToolbarDropdownItem>
				</div>,
			);
			fireEvent.click(screen.getByRole('menuitem'));
			expect(mockCloseMenu).toHaveBeenCalledTimes(1);
		});

		it('renders the shortcut and only uses legacy menu markers with the gate off', () => {
			render(
				<div role="menu">
					<ToolbarDropdownItemSection>
						<ToolbarDropdownItem
							elemAfter={<ToolbarKeyboardShortcutHint shortcut="⌘⇧K" />}
							ariaKeyshortcuts={useNewMenu ? undefined : 'Meta+Shift+K'}
							data-extension-item-key="run-action"
						>
							Run action
						</ToolbarDropdownItem>
					</ToolbarDropdownItemSection>
				</div>,
			);

			const item = screen.getByRole('menuitem', { name: /^Run action/u });
			expect(item).toHaveAttribute('aria-keyshortcuts', 'Meta+Shift+K');
			if (useNewMenu) {
				expect(item).not.toHaveAttribute('data-toolbar-component');
				expect(item).not.toHaveAttribute('data-extension-item-key');
				expect(screen.getByRole('group')).not.toHaveAttribute('data-toolbar-component');
				expect(screen.getByText('⌘').tagName).toBe('KBD');
			} else {
				expect(item).toHaveAttribute('data-toolbar-component', 'menu-item');
				expect(item).toHaveAttribute('data-extension-item-key', 'run-action');
				expect(item.closest('[data-toolbar-component="menu-section"]')).toBeInTheDocument();
				expect(screen.getByText('⌘⇧K')).toBeVisible();
			}
		});
	},
);

describe('selected item hover contrast', () => {
	const hoverColour = [
		'color',
		'var(--ds-text-accent-blue,#1558bc)',
		{ target: ':hover' },
	] as const;

	const renderItem = (props: { href?: string; isSelected: boolean }) => {
		render(
			<div role="menu">
				<ToolbarDropdownItem href={props.href} isSelected={props.isSelected}>
					Item
				</ToolbarDropdownItem>
			</div>,
		);
		return screen.getByRole('menuitem', { name: 'Item' });
	};

	beforeEach(() => {
		// The editor's own item styles only apply to the legacy menu.
		failGate('platform-dst-new-menu');
	});

	it.each([
		['button', undefined],
		['anchor', 'https://www.atlassian.com'],
	])('gives a selected %s item a hover text colour when the experiment is on', (_, href) => {
		mockExpEnabled('platform_editor_toolbar_selected_item_contrast');
		expect(renderItem({ href, isSelected: true })).toHaveCompiledCss(...hoverColour);
	});

	it.each([
		['button', undefined],
		['anchor', 'https://www.atlassian.com'],
	])('leaves a selected %s item as it was when the experiment is off', (_, href) => {
		mockExpDisabled('platform_editor_toolbar_selected_item_contrast');
		expect(renderItem({ href, isSelected: true })).not.toHaveCompiledCss(...hoverColour);
	});

	it('leaves an item that is not selected as it was when the experiment is on', () => {
		mockExpEnabled('platform_editor_toolbar_selected_item_contrast');
		expect(renderItem({ isSelected: false })).not.toHaveCompiledCss(...hoverColour);
	});
});

describe('Toolbar menu detection', () => {
	beforeEach(() => {
		passGate('platform-dst-new-menu');
	});

	it('recognises toolbar menu contents by their mounted element', () => {
		render(
			<>
				<ToolbarMenuContainer>
					<ToolbarDropdownItem>Run toolbar action</ToolbarDropdownItem>
				</ToolbarMenuContainer>
				<div role="menu" aria-label="Unrelated menu">
					<button role="menuitem" type="button">
						Run unrelated action
					</button>
				</div>
			</>,
		);

		const item = screen.getByRole('menuitem', { name: 'Run toolbar action' });
		expect(toolbarMenuElements.contains(item)).toBe(true);
		expect(toolbarMenuElements.contains(item, 'submenu')).toBe(false);
		expect(item.closest('[role="menu"]')).not.toHaveAttribute('data-toolbar-component');
		expect(
			toolbarMenuElements.contains(screen.getByRole('menuitem', { name: 'Run unrelated action' })),
		).toBe(false);
	});

	it('recognises items inside a portalled toolbar submenu', async () => {
		failGate('platform-dst-top-layer');
		const { container, unmount } = render(
			<ToolbarMenuContainer>
				<ToolbarNestedDropdownMenu isOpen elemBefore={null} elemAfter={null} text="More actions">
					<ToolbarDropdownItem>Run nested action</ToolbarDropdownItem>
				</ToolbarNestedDropdownMenu>
			</ToolbarMenuContainer>,
		);

		expect(screen.getByRole('menuitem', { name: 'More actions' })).not.toHaveAttribute(
			'aria-controls',
		);
		const item = await screen.findByRole('menuitem', { name: 'Run nested action' });
		expect(container.contains(item)).toBe(false);
		expect(toolbarMenuElements.contains(item, 'submenu')).toBe(true);
		expect(item.closest('[data-toolbar-nested-dropdown-menu]')).toBeNull();

		unmount();
		expect(toolbarMenuElements.contains(item, 'submenu')).toBe(true);
	});

	it('detects expanded menu triggers within the active toolbar', () => {
		const { rerender } = render(
			<>
				<div id="selection-toolbar">
					<button type="button" aria-haspopup="menu" aria-expanded={false}>
						Format
					</button>
				</div>
				<button type="button" aria-haspopup="menu" aria-expanded>
					Unrelated menu
				</button>
			</>,
		);

		expect(toolbarMenuElements.hasOpenDropdown(document, '#selection-toolbar')).toBe(false);

		rerender(
			<div id="selection-toolbar">
				<button type="button" aria-haspopup="menu" aria-expanded>
					Format
				</button>
			</div>,
		);

		expect(toolbarMenuElements.hasOpenDropdown(document, '#selection-toolbar')).toBe(true);
	});
});

it('uses the global menu section lookup with the new menu gate off', () => {
	failGate('platform-dst-new-menu');
	const toolbarDocument = document.implementation.createHTMLDocument();

	render(<div data-toolbar-component="menu-section" />);

	expect(toolbarMenuElements.hasOpenDropdown(toolbarDocument, '#selection-toolbar')).toBe(true);
});

it.each([false, true])(
	'recognises custom submenu popups with the new menu gate set to %s',
	(useNewMenu) => {
		if (useNewMenu) {
			passGate('platform-dst-new-menu');
		} else {
			failGate('platform-dst-new-menu');
		}

		render(
			<div data-toolbar-nested-dropdown-menu>
				<button type="button">Remix</button>
			</div>,
		);

		const item = screen.getByRole('button', { name: 'Remix' });
		expect(toolbarMenuElements.contains(item, 'submenu')).toBe(true);
		expect(toolbarMenuElements.contains(item)).toBe(true);
	},
);
