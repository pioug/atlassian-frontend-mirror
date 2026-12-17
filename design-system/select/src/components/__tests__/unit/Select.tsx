/* eslint-disable testing-library/no-container, testing-library/no-node-access */

import React, { type ReactNode } from 'react';

import cases from 'jest-in-case';
import selectEvent from 'react-select-event';

import { skipA11yAudit } from '@af/accessibility-testing/skip-a11y-audit';
import { Text } from '@atlaskit/primitives/compiled/text';
import { components } from '@atlaskit/react-select/components';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { screen } from '@atlassian/testing-library/screen';
import { act, render, waitFor } from '@atlassian/testing-library/testing-library/react';
import { userEvent } from '@atlassian/testing-library/user-event';
import { within } from '@atlassian/testing-library/within';

import AsyncCreatableSelect from '../../../async-creatable-select';
import AsyncSelect from '../../../async-select';
import { CheckboxSelect } from '../../../checkbox-select';
import CreatableSelect from '../../../creatable-select';
import AtlaskitSelect from '../../../select';
import type { MenuProps, StylesConfig } from '../../../types';
interface Option {
	readonly label: string;
	readonly value: string;
}

const user = userEvent.setup();

const testId = 'testId';

const OPTIONS = [
	{ label: '0', value: 'zero' },
	{ label: '1', value: 'one' },
	{ label: '2', value: 'two' },
	{ label: '3', value: 'three' },
	{ label: '4', value: 'four' },
];

describe('Select', () => {
	beforeEach(() => {
		skipA11yAudit();
	});
	// test cases for async select using Select
	cases(
		'async load options',
		async ({ props, expectOptionLength }: any) => {
			render(<AtlaskitSelect classNamePrefix="react-select" menuIsOpen {...props} />);

			await waitFor(() => {
				expect(screen.getAllByRole('option').length).toBe(expectOptionLength);
			});
		},
		{
			'with callback  > should resolve options with defaultOptions true': {
				props: {
					defaultOptions: true,
					loadOptions: (_inputValue: string, callBack: (options: readonly Option[]) => void) =>
						// @ts-expect-error - FUN-1770 TS2322: noUncheckedIndexedAccess diagnostics at this line
						callBack([OPTIONS[0]]),
				},
				expectOptionLength: 1,
			},
			'with promise  > should resolve options with defaultOptions true': {
				props: {
					defaultOptions: true,
					loadOptions: () => Promise.resolve([OPTIONS[0]]),
				},
				expectOptionLength: 1,
			},
			'with cacheOptions  > should resolve options with defaultOptions true': {
				props: {
					defaultOptions: true,
					cacheOptions: true,
					loadOptions: () => Promise.resolve(OPTIONS),
				},
				expectOptionLength: OPTIONS.length,
			},
		},
	);

	// temporarily skip this test as part of DST-2476 resolution
	it.skip('should load the animated component as default', () => {
		render(<AtlaskitSelect label="Options" />);

		expect(screen.getByText('Transition')).toBeInTheDocument();
	});

	it('should toggle the menu on dropdown indicator click', async () => {
		render(<AtlaskitSelect classNamePrefix="react-select" label="Options" testId={testId} />);

		// Menu closed by default
		expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false');

		act(() => {
			selectEvent.openMenu(screen.getByTestId(new RegExp(`${testId}.*placeholder`)));
		});

		// Menu to open
		expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'true');
	});

	describe('menu render mode', () => {
		const popupMenuRenderModes: Array<[string, 'popup' | undefined]> = [
			['the default', undefined],
			['popup', 'popup'],
		];

		// The inline Menu wrapper receives the same ID as MenuList. If the wrapper forwards it,
		// the combobox's aria-controls value points to two elements with the same listbox ID.
		it('associates the combobox with exactly one listbox in inline mode', () => {
			render(<AtlaskitSelect menuRenderMode="inline" options={OPTIONS} label="Assignee" />);

			const combobox = screen.getByRole('combobox');
			const listbox = screen.getByRole('listbox');

			expect(listbox.id).not.toBe('');
			expect(combobox).toHaveAttribute('aria-controls', listbox.id);
			expect(document.querySelectorAll(`[id="${listbox.id}"]`)).toHaveLength(1);
		});

		const CustomMenu = ({ children, innerRef, innerProps }: MenuProps<Option, boolean>) => (
			<div ref={innerRef} {...innerProps}>
				<Text as="p">Custom menu header</Text>
				{children}
			</div>
		);

		// An always-open Select inside a popup needs inline mode and its own Menu. Both paths keep
		// the Menu: a callsite can pick inline mode with a gate client other than this package's.
		it.each([
			['top-layer path', passGate],
			['legacy path', failGate],
		])('keeps a consumer Menu in inline mode, with one listbox ID (%s)', (_path, setGate) => {
			setGate('platform-dst-top-layer');
			render(
				<AtlaskitSelect<Option>
					menuRenderMode="inline"
					components={{ Menu: CustomMenu }}
					options={OPTIONS}
					label="Assignee"
				/>,
			);

			expect(screen.getByText('Custom menu header')).toBeInTheDocument();
			const listbox = screen.getByRole('listbox');
			expect(screen.getByRole('combobox')).toHaveAttribute('aria-controls', listbox.id);
			expect(document.querySelectorAll(`[id="${listbox.id}"]`)).toHaveLength(1);
		});

		describe('consumer styles.menu in inline mode', () => {
			const getInlineMenu = () => screen.getByRole('listbox').parentElement;
			const renderInlineSelect = (styles?: StylesConfig<Option>) =>
				render(
					<AtlaskitSelect<Option>
						menuRenderMode="inline"
						styles={styles}
						options={OPTIONS}
						label="Assignee"
					/>,
				);

			it('applies it on the top-layer path', () => {
				passGate('platform-dst-top-layer');
				renderInlineSelect({ menu: (base) => ({ ...base, width: 240 }) });

				expect(getInlineMenu()).toHaveStyle({ width: '240px' });
			});

			it('sets no style without it on the top-layer path', () => {
				passGate('platform-dst-top-layer');
				renderInlineSelect();

				expect(getInlineMenu()).not.toHaveAttribute('style');
			});

			it('does not apply it on the legacy path', () => {
				failGate('platform-dst-top-layer');
				renderInlineSelect({ menu: (base) => ({ ...base, width: 240 }) });

				expect(getInlineMenu()).not.toHaveAttribute('style');
			});
		});

		// A pointer open gives the virtual focus to the selected option, else the first one, even
		// though inline mode keeps the menu open.
		describe.each([
			['top-layer path', passGate],
			['legacy path', failGate],
		])('pointer open of an inline menu (%s)', (_path, setGate) => {
			beforeEach(() => {
				setGate('platform-dst-top-layer');
			});

			it('focuses the first option', async () => {
				const onChange = jest.fn();
				render(
					<AtlaskitSelect
						menuRenderMode="inline"
						options={OPTIONS}
						onChange={onChange}
						label="Assignee"
					/>,
				);

				await user.click(screen.getByRole('combobox'));
				await user.keyboard('{ArrowDown}{Enter}');

				expect(onChange).toHaveBeenCalledTimes(1);
				expect(onChange.mock.calls[0][0]).toEqual(OPTIONS[1]);
			});

			it('focuses the selected option', async () => {
				render(
					<AtlaskitSelect
						menuRenderMode="inline"
						options={OPTIONS}
						defaultValue={OPTIONS[2]}
						label="Assignee"
					/>,
				);
				const combobox = screen.getByRole('combobox');

				await user.click(combobox);

				expect(combobox).toHaveAttribute(
					'aria-activedescendant',
					screen.getByRole('option', { name: '2' }).id,
				);
			});
		});

		it.each(popupMenuRenderModes)(
			'does not force the menu open in %s mode',
			(_name, menuRenderMode) => {
				render(
					<AtlaskitSelect
						menuRenderMode={menuRenderMode}
						menuIsOpen={false}
						options={OPTIONS}
						label="Assignee"
					/>,
				);

				expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
			},
		);

		type MenuPortalComponent = ({ children }: { children: ReactNode }) => ReactNode;
		type SelectRenderer = (MenuPortal: MenuPortalComponent, menuIsOpen?: boolean) => ReactNode;
		const selectRenderers: Array<[string, SelectRenderer]> = [
			[
				'Select',
				(MenuPortal, menuIsOpen) => (
					<AtlaskitSelect
						menuRenderMode="inline"
						menuIsOpen={menuIsOpen}
						components={{ MenuPortal }}
						options={OPTIONS}
						label="Assignee"
					/>
				),
			],
			[
				'AsyncSelect',
				(MenuPortal, menuIsOpen) => (
					<AsyncSelect
						menuRenderMode="inline"
						menuIsOpen={menuIsOpen}
						components={{ MenuPortal }}
						options={OPTIONS}
						label="Assignee"
					/>
				),
			],
			[
				'CreatableSelect',
				(MenuPortal, menuIsOpen) => (
					<CreatableSelect
						menuRenderMode="inline"
						menuIsOpen={menuIsOpen}
						components={{ MenuPortal }}
						options={OPTIONS}
						label="Assignee"
					/>
				),
			],
			[
				'AsyncCreatableSelect',
				(MenuPortal, menuIsOpen) => (
					<AsyncCreatableSelect
						menuRenderMode="inline"
						menuIsOpen={menuIsOpen}
						components={{ MenuPortal }}
						defaultOptions={OPTIONS}
						loadOptions={() => Promise.resolve(OPTIONS)}
						label="Assignee"
					/>
				),
			],
			[
				'CheckboxSelect',
				(MenuPortal, menuIsOpen) => (
					<CheckboxSelect
						menuRenderMode="inline"
						menuIsOpen={menuIsOpen}
						components={{ MenuPortal }}
						options={OPTIONS}
						label="Assignee"
					/>
				),
			],
		];

		it.each(selectRenderers)('applies persistent inline rendering to %s', (_name, renderSelect) => {
			const MenuPortal = jest.fn(({ children }: { children: ReactNode }) => children);

			render(renderSelect(MenuPortal));

			expect(screen.getByRole('listbox')).toBeInTheDocument();
			expect(MenuPortal).not.toHaveBeenCalled();
		});

		it.each(selectRenderers)(
			'controls the inline menu without replacing the search input in %s',
			async (_name, renderSelect) => {
				const MenuPortal = jest.fn(({ children }: { children: ReactNode }) => children);
				const { rerender } = render(renderSelect(MenuPortal, false));
				const input = screen.getByRole('combobox', { name: 'Assignee' });

				expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
				expect(input).toHaveAttribute('aria-expanded', 'false');
				expect(input).not.toHaveAttribute('aria-controls');
				await user.click(input);
				await user.type(input, '0');
				expect(input).toHaveValue('0');
				expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

				rerender(renderSelect(MenuPortal, true));
				expect(screen.getByRole('combobox')).toBe(input);
				expect(input).toHaveFocus();
				expect(input).toHaveValue('0');
				expect(input).toHaveAttribute('aria-expanded', 'true');
				expect(input).toHaveAttribute('aria-controls', screen.getByRole('listbox').id);
				expect(await screen.findByRole('option', { name: '0' })).toBeVisible();

				rerender(renderSelect(MenuPortal, false));
				expect(screen.getByRole('combobox')).toBe(input);
				expect(input).toHaveFocus();
				expect(input).toHaveValue('0');
				expect(input).toHaveAttribute('aria-expanded', 'false');
				expect(input).not.toHaveAttribute('aria-controls');
				expect(input).not.toHaveAttribute('aria-activedescendant');
				await user.keyboard('{ArrowDown}{Enter}');
				expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
				expect(MenuPortal).not.toHaveBeenCalled();
			},
		);
	});

	describe('single value select', () => {
		it('should show the default AtlaskitSelected value', () => {
			render(<AtlaskitSelect options={OPTIONS} value={OPTIONS[0]} label="Options" />);

			// Hides options cause the menu is closed
			expect(screen.queryByText('1')).not.toBeInTheDocument();
			// Displays the provided value
			expect(screen.getByText('0')).toBeInTheDocument();
		});

		//default value is there, no placeholder, no passed aria == no aria describedby
		it('should have no id aria-describedby', () => {
			render(<AtlaskitSelect options={OPTIONS} value={OPTIONS[0]} label="Options" />);

			expect(screen.getByRole('combobox')).toHaveAttribute(
				'aria-describedby',
				expect.stringContaining('single-value'),
			);
		});

		//default value is there, no placeholder, yes passed aria == yes aria describedby --> passed aria
		it('should show passed id as aria-describedby', () => {
			render(
				<AtlaskitSelect
					options={OPTIONS}
					value={OPTIONS[0]}
					descriptionId="descriptive-id"
					label="Options"
				/>,
			);
			const element = screen.getByRole('combobox').getAttribute('aria-describedby');
			expect(element).toContain('descriptive-id');
			expect(element).toContain('single-value');
		});

		//default value is yes there, yes placeholder, yes passed aria == yes aria describedby --> passed aria
		it('should show passed id as aria-describedby with placeholder', () => {
			render(
				<AtlaskitSelect
					options={OPTIONS}
					value={OPTIONS[0]}
					placeholder="Placeholder"
					descriptionId="descriptive-id"
					label="Options"
				/>,
			);

			const element = screen.getByRole('combobox').getAttribute('aria-describedby');
			expect(element).toContain('descriptive-id');
			expect(element).toContain('single-value');
		});

		//default value is not there, yes placeholder, yes passed aria == yes aria describedby --> passed aria, placeholder
		it('should show placeholder id and passed id as aria-describedby', () => {
			render(
				<AtlaskitSelect
					options={OPTIONS}
					placeholder="Placeholder"
					descriptionId="descriptive-id"
					label="Options"
				/>,
			);

			const placeholder = screen.queryByText('Placeholder');
			expect(placeholder).toBeInTheDocument();
			const placeholderId = placeholder?.id;
			const element = screen.getByRole('combobox').getAttribute('aria-describedby');
			expect(element).toBe(`descriptive-id ${placeholderId}`);
		});

		//default value is not there, yes placeholder, no passed aria == yes aria describedby --> placeholder
		it('should show placeholder id as aria-describedby', () => {
			render(<AtlaskitSelect options={OPTIONS} placeholder="Placeholder" label="Options" />);

			const placeholder = screen.queryByText('Placeholder');
			expect(placeholder).toBeInTheDocument();
			const placeholderId = placeholder?.id;
			const element = screen.getByRole('combobox').getAttribute('aria-describedby');
			expect(element).toBe(placeholderId);
		});
	});

	it('should show placeholder id and passed aria-describedby as aria-describedby when isSearchable is false', () => {
		render(
			<AtlaskitSelect
				options={OPTIONS}
				placeholder="Placeholder"
				isSearchable={false}
				descriptionId="descriptionId"
				label="Options"
			/>,
		);

		const placeholder = screen.queryByText('Placeholder');
		expect(placeholder).toBeInTheDocument();
		const placeholderId = placeholder?.id;
		const element = screen.getByRole('combobox').getAttribute('aria-describedby');
		expect(element).toBe(`descriptionId ${placeholderId}`);
	});

	describe('multi value select', () => {
		it('should show the default AtlaskitSelected value', () => {
			render(
				<AtlaskitSelect
					options={OPTIONS}
					isMulti
					value={[OPTIONS[0], OPTIONS[3]]}
					label="Options"
				/>,
			);

			// Hides options cause the menu is closed
			expect(screen.queryByText('1')).not.toBeInTheDocument();
			// Displays the provided values
			expect(screen.getByText('0')).toBeInTheDocument();
			expect(screen.getByText('3')).toBeInTheDocument();
		});

		it('should show clear icons on selections plus clear icon for whole select', () => {
			render(
				<AtlaskitSelect
					classNamePrefix="react-select"
					defaultValue={OPTIONS.slice(3, 5)}
					options={OPTIONS}
					isMulti
					label="Options"
				/>,
			);

			expect(screen.getByRole('button', { name: 'Remove 3' })).toBeInTheDocument();
			expect(screen.getByRole('button', { name: 'Remove 4' })).toBeInTheDocument();
			expect(screen.getByRole('button', { name: 'clear' })).toBeInTheDocument();
		});

		it('disabled multiselect should not show clear icon on selections or select itself', () => {
			render(
				<AtlaskitSelect
					isDisabled
					classNamePrefix="react-select"
					defaultValue={OPTIONS.slice(3, 5)}
					options={OPTIONS}
					isMulti
					label="Options"
				/>,
			);

			expect(screen.queryByRole('button', { name: 'Remove 3' })).not.toBeInTheDocument();
			expect(screen.queryByRole('button', { name: 'Remove 4' })).not.toBeInTheDocument();
			expect(screen.queryByRole('button', { name: 'clear' })).not.toBeInTheDocument();
		});
	});

	it('should disable options if isDisabled prop is true', async () => {
		const { container } = render(
			<AtlaskitSelect
				isDisabled
				classNamePrefix="react-select"
				options={OPTIONS}
				isMulti
				label="Options"
				testId={testId}
			/>,
		);

		expect(screen.getByTestId(new RegExp(`${testId}.*placeholder`))).toBeInTheDocument();

		// eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
		const selectControl = container.getElementsByClassName('react-select__control--is-disabled');

		expect(selectControl).toHaveLength(1);
		expect(selectControl[0]).toHaveStyle('pointer-events: none');
	});

	it('should not disable options if isDisabled prop is false', async () => {
		render(
			<AtlaskitSelect
				isDisabled={false}
				classNamePrefix="react-select"
				options={OPTIONS}
				isMulti
				label="Options"
				testId={testId}
			/>,
		);

		act(() => {
			selectEvent.openMenu(screen.getByTestId(new RegExp(`${testId}.*placeholder`)));
		});

		expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'true');
		expect(screen.getByText('1')).toBeInTheDocument();
	});

	it('should display options with group inside menu', () => {
		const options = [
			{
				label: 'group',
				options: [
					{ value: 1, label: '1' },
					{ value: 2, label: '2' },
				],
			},
		];
		render(<AtlaskitSelect options={options} menuIsOpen label="Options" />);

		expect(screen.getByText('group')).toBeInTheDocument();
		expect(screen.getAllByText('group')).toHaveLength(1);

		// eslint-disable-next-line testing-library/no-node-access
		const optionContainers = screen.getByText('group').nextElementSibling;
		expect(optionContainers).toHaveTextContent('1');
		expect(optionContainers).toHaveTextContent('2');
	});

	it('should  render only groups with a match when filtering', async () => {
		const options = [
			{
				label: 'group 1',
				options: [
					{ value: 1, label: '1' },
					{ value: 2, label: '2' },
				],
			},
			{
				label: 'group 2',
				options: [
					{ value: 3, label: '3' },
					{ value: 4, label: '4' },
				],
			},
		];
		render(<AtlaskitSelect options={options} menuIsOpen label="Options" />);

		await user.click(screen.getByRole('combobox'));
		await user.keyboard('1');

		expect(screen.getByRole('combobox')).toHaveValue('1');
		expect(screen.getByText('group 1')).toBeInTheDocument();
		expect(screen.getByText('1')).toBeInTheDocument();
		expect(screen.queryByText('2')).not.toBeInTheDocument();
		expect(screen.queryByText('group 2')).not.toBeInTheDocument();
	});

	it('should not render any groups when there is no match when filtering', async () => {
		const options = [
			{
				label: 'group 1',
				options: [
					{ value: 1, label: '1' },
					{ value: 2, label: '2' },
				],
			},
			{
				label: 'group 2',
				options: [
					{ value: 3, label: '3' },
					{ value: 4, label: '4' },
				],
			},
		];
		render(<AtlaskitSelect options={options} menuIsOpen label="Options" />);

		await user.click(screen.getByRole('combobox'));
		await user.keyboard('5');

		expect(screen.getByRole('combobox')).toHaveValue('5');
		expect(screen.queryByText('group 1')).not.toBeInTheDocument();
		expect(screen.queryByText('group 2')).not.toBeInTheDocument();
	});

	it('should autoFocus on the AtlaskitSelect when autoFocus is set to true', async () => {
		// eslint-disable-next-line @atlassian/a11y/no-autofocus
		render(<AtlaskitSelect options={OPTIONS} autoFocus label="Options" />);

		await user.keyboard('5');

		expect(screen.getByRole('combobox')).toHaveValue('5');
	});

	it('should not autoFocus on the AtlaskitSelect when autoFocus is set to false', async () => {
		// eslint-disable-next-line @atlassian/a11y/no-autofocus
		render(<AtlaskitSelect options={OPTIONS} autoFocus={false} label="Options" />);

		await user.keyboard('5');

		expect(screen.getByRole('combobox')).toHaveValue('');
	});

	it('should pass the className down to react-select', () => {
		const customClass = 'custom-class-name';

		const { container } = render(
			<AtlaskitSelect
				// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop
				className={customClass}
				label="Options"
			/>,
		);

		// eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
		const selectWrapper = container.getElementsByClassName('custom-class-name');

		expect(selectWrapper).toHaveLength(1);
	});

	it('should render a hidden form field when name prop is passed', () => {
		const { container } = render(<AtlaskitSelect name="test-name" label="Options" />);

		// eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
		const inputs = container.getElementsByTagName('input');

		expect(inputs).toHaveLength(2);
		expect(inputs[1]).toHaveValue('');
		expect(inputs[1]).toHaveAttribute('type', 'hidden');
	});

	/**
	 * FilterOption is getting called multiple for a change in inputValue.
	 */
	it('should call filterOption when input of select is changed', async () => {
		const filterOptionSpy = jest.fn();
		render(
			<AtlaskitSelect
				options={OPTIONS}
				filterOption={filterOptionSpy}
				label="Options"
				testId={testId}
			/>,
		);

		await user.keyboard('5');
		await user.clear(screen.getByTestId(`${testId}-select--input`));
		await user.keyboard('1');

		expect(filterOptionSpy).toHaveBeenCalled();
	});
});

describe('Select input', () => {
	it('should respect explicit aria-described attribute value', () => {
		const errorId = 'error';

		render(<AtlaskitSelect options={OPTIONS} isInvalid descriptionId={errorId} label="Options" />);

		screen.getByRole('combobox').focus();
		screen.getByRole('combobox').blur();

		expect(screen.getByRole('combobox')).toHaveAttribute(
			'aria-describedby',
			expect.stringContaining(`${errorId}`),
		);
	});

	it('should respect explicit aria-describedby when there is components prop', () => {
		const labelId = 'label-1';

		render(
			<AtlaskitSelect
				options={OPTIONS}
				descriptionId={labelId}
				isSearchable={true} // To bypass the componentDidMount solution
				components={{
					DropdownIndicator: null,
				}}
				label="Options"
			/>,
		);

		expect(screen.getByRole('combobox')).toHaveAttribute(
			'aria-describedby',
			expect.stringContaining(labelId),
		);
	});

	it('should respect dynamically updated explicit aria-describedby', async () => {
		const label = 'label-1';
		const newLabel = 'newLabel-2';

		const { rerender } = render(
			<AtlaskitSelect
				options={OPTIONS}
				descriptionId={label}
				value={OPTIONS[0]}
				isSearchable={true} // To bypass the componentDidMount solution
				components={{
					DropdownIndicator: null,
				}}
				label="Options"
			/>,
		);

		const input = screen.getByRole('combobox');
		expect(input).toHaveAttribute('aria-describedby', expect.stringContaining(`${label}`));
		expect(input).toHaveAttribute('aria-describedby', expect.stringContaining('single-value'));

		rerender(
			<AtlaskitSelect
				options={OPTIONS}
				descriptionId={newLabel}
				value={OPTIONS[0]}
				isSearchable={true} // To bypass the componentDidMount solution
				components={{
					DropdownIndicator: null,
				}}
				label="Options"
			/>,
		);

		// It shouldn't contain the old aria-describedby
		expect(input).toHaveAttribute('aria-describedby', expect.stringContaining(`${newLabel}`));
		expect(input).toHaveAttribute('aria-describedby', expect.stringContaining('single-value'));
	});

	it("should respect dynamically updated explicit aria-describedby when the placeholder's ID is passed to aria-describedby", () => {
		const label = 'label-1';
		const newLabel = 'newLabel-2';

		const { rerender } = render(
			<AtlaskitSelect
				options={OPTIONS}
				descriptionId={label}
				value={OPTIONS[0]}
				isSearchable={true} // To bypass the componentDidMount solution
				components={{
					DropdownIndicator: null,
				}}
				label="Options"
			/>,
		);

		const input = screen.getByRole('combobox');
		expect(input).toHaveAttribute('aria-describedby', expect.stringContaining(`${label}`));
		expect(input).toHaveAttribute('aria-describedby', expect.stringContaining('single-value'));

		rerender(
			<AtlaskitSelect
				options={OPTIONS}
				descriptionId={newLabel}
				value={null} // Clear the value so that react-select adds the placeholder aria-describedby
				isSearchable={true} // To bypass the componentDidMount solution
				components={{
					DropdownIndicator: null,
				}}
				label="Options"
			/>,
		);

		expect(input).toHaveAttribute('aria-describedby', expect.stringContaining(`${newLabel}`));
		expect(input).toHaveAttribute('aria-describedby', expect.stringContaining('placeholder'));
	});
});

it('UNSAFE_is_experimental_generic should pass down and replace semantics', async () => {
	skipA11yAudit();
	const testId = 'select';

	render(
		<AtlaskitSelect menuIsOpen options={OPTIONS} testId={testId} UNSAFE_is_experimental_generic />,
	);

	const input = screen.getByTestId(`${testId}-select--input`);
	expect(input).toHaveAttribute('aria-haspopup', 'dialog');
	expect(input).not.toHaveAttribute('aria-haspopup', 'true');

	const dialog = screen.getByTestId(`${testId}-select--listbox`);

	expect(dialog).not.toHaveAttribute('aria-multiselectable');
	expect(dialog).toHaveAttribute('role', 'dialog');
	expect(dialog).not.toHaveAttribute('role', 'listbox');

	const list = within(dialog).getByRole('list');
	expect(within(list).queryAllByRole('listitem')).toHaveLength(OPTIONS.length);
	expect(within(list).queryAllByRole('option')).toHaveLength(0);
});

it('UNSAFE_is_experimental_listbox keeps the generic layout but exposes listbox semantics', () => {
	const testId = 'select';

	render(
		<AtlaskitSelect
			menuIsOpen
			options={OPTIONS}
			testId={testId}
			UNSAFE_is_experimental_generic
			UNSAFE_is_experimental_listbox
		/>,
	);

	// Combobox input advertises a listbox popup, not a dialog.
	const input = screen.getByTestId(`${testId}-select--input`);
	expect(input).toHaveAttribute('aria-haspopup', 'listbox');

	// The menu is the listbox itself (no nested role="list" wrapper).
	const listbox = screen.getByTestId(`${testId}-select--listbox`);
	expect(listbox).toHaveAttribute('role', 'listbox');
	expect(within(listbox).queryByRole('list')).not.toBeInTheDocument();

	// Rows are options with aria-selected rather than listitems.
	const options = within(listbox).getAllByRole('option');
	expect(options).toHaveLength(OPTIONS.length);
	options.forEach((option) => {
		expect(option).toHaveAttribute('aria-selected');
		expect(option).toHaveAttribute('id');
	});
	expect(within(listbox).queryAllByRole('listitem')).toHaveLength(0);
});

describe('Select dropdown indicator accessibility', () => {
	it('hides the decorative dropdown indicator without rendering a button', () => {
		const testId = 'select';
		render(<AtlaskitSelect options={OPTIONS} testId={testId} />);

		const indicator = screen.getByTestId(`${testId}-select--dropdown-indicator`);

		expect(within(indicator).queryByRole('button', { hidden: true })).not.toBeInTheDocument();
		expect(indicator).toHaveAttribute('aria-hidden', 'true');
		expect(within(indicator).getByLabelText('open')).toBeInTheDocument();
	});

	it('hides consumer-supplied children from the accessibility tree', () => {
		const testId = 'select';
		render(
			<AtlaskitSelect
				options={OPTIONS}
				testId={testId}
				components={{
					DropdownIndicator: (innerProps) => (
						<components.DropdownIndicator {...innerProps}>
							<button type="button" data-testid="legacy-unnamed-button" />
						</components.DropdownIndicator>
					),
				}}
			/>,
		);

		const indicator = screen.getByTestId(`${testId}-select--dropdown-indicator`);
		expect(indicator).toHaveAttribute('aria-hidden', 'true');
		expect(within(indicator).getByTestId('legacy-unnamed-button')).toBeInTheDocument();
	});
});
