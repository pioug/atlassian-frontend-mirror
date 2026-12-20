import React, { useState } from 'react';

import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { IntlProvider } from 'react-intl';
import invariant from 'tiny-invariant';

import type { DatasourceResponseSchemaProperty } from '@atlaskit/linking-types/datasource';
import ModalDialog from '@atlaskit/modal-dialog/modal-dialog';
import type { ConcurrentExperience } from '@atlaskit/ufo/concurrent-experience';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { DatasourceExperienceIdProvider } from '../../../../contexts/datasource-experience-id/datasource-experience-id-provider';
import { SELECT_ITEMS_MAXIMUM_THRESHOLD } from '../concatenated-menu-list';
import { ColumnPicker } from '../index';

const CSS_PREFIX = 'column-picker-popup';
const OPTION_CLASS = `.${CSS_PREFIX}__option`;
const OPTION_LIST_CLASS = `.${CSS_PREFIX}__menu-list`;
const OPTION_SELECTED_CLASS = `${OPTION_CLASS}--is-selected`;
const mockOnChange = jest.fn();

const mockUfoStart = jest.fn();
const mockUfoSuccess = jest.fn();

jest.mock('@atlaskit/ufo/concurrent-experience', () => ({
	...jest.requireActual('@atlaskit/ufo/concurrent-experience'),
	__esModule: true,
	ConcurrentExperience: jest.fn().mockImplementation((): Partial<ConcurrentExperience> => ({
		getInstance: jest.fn().mockImplementation(() => ({
			start: mockUfoStart,
			success: mockUfoSuccess,
		})),
	})),
}));

const renderColumnPicker = (
	columns: DatasourceResponseSchemaProperty[],
	selectedColumnKeys: string[],
	shouldIncludeColumn?: (column: DatasourceResponseSchemaProperty) => boolean,
	onExpandReference?: (parentFieldKey: string) => Promise<void>,
	isColumnReorderEnabled?: boolean,
	showAttributeDetails?: boolean,
) => {
	const columnPickerRender = render(
		<DatasourceExperienceIdProvider>
			<IntlProvider locale="en">
				<ColumnPicker
					columns={columns}
					onSelectedColumnKeysChange={mockOnChange}
					selectedColumnKeys={selectedColumnKeys}
					shouldIncludeColumn={shouldIncludeColumn}
					onExpandReference={onExpandReference}
					isColumnReorderEnabled={isColumnReorderEnabled}
					showAttributeDetails={showAttributeDetails}
				/>
			</IntlProvider>
		</DatasourceExperienceIdProvider>,
	);

	const openPopUpMenu = () =>
		fireEvent.click(columnPickerRender.getByTestId('column-picker-trigger-button'));

	return { ...columnPickerRender, openPopUpMenu };
};

describe('Column picker', () => {
	beforeEach(() => {
		mockOnChange.mockClear();
	});

	it('should render the distribute columns icon without a chevron', () => {
		renderColumnPicker([], []);

		expect(screen.getByRole('button', { name: 'Configure columns' })).toBeInTheDocument();
		expect(screen.queryByLabelText('down')).not.toBeInTheDocument();
		expect(screen.queryByLabelText('customize')).not.toBeInTheDocument();
	});

	it('should have specific html element id', async () => {
		const { openPopUpMenu } = renderColumnPicker([], []);

		await waitFor(() => {
			openPopUpMenu();

			expect(document.getElementById('column-picker-popup')).not.toBeNull();
		});
	});

	it('should have correct default checked and unchecked checkboxes based on the columns info passed in', async () => {
		const columns: DatasourceResponseSchemaProperty[] = [
			{
				key: 'type',
				type: 'icon',
				title: 'Type',
			},
			{
				key: 'blah',
				type: 'string',
				title: 'Blah',
			},
		];

		const selectedColumnKeys: string[] = ['type'];

		const { openPopUpMenu, getByText } = renderColumnPicker(columns, selectedColumnKeys);

		await waitFor(() => {
			openPopUpMenu();

			expect(getByText('Type').closest(OPTION_SELECTED_CLASS)).not.toBeNull();
			expect(getByText('Blah').closest(OPTION_SELECTED_CLASS)).toBeNull();
		});
	});

	it('only shows columns accepted by shouldIncludeColumn', async () => {
		const columns: DatasourceResponseSchemaProperty[] = [
			{ key: 'name', title: 'Name', type: 'string' },
			{ key: 'trainer.Name', title: 'trainer.Name', type: 'string' },
		];

		const { openPopUpMenu } = renderColumnPicker(
			columns,
			[],
			(column) => column.key !== 'trainer.Name',
		);

		await act(async () => {
			openPopUpMenu();
		});

		expect(screen.getByText('Name')).toBeInTheDocument();
		expect(screen.queryByText('trainer.Name')).not.toBeInTheDocument();
	});

	it('loads and displays nested fields when a reference is expanded', async () => {
		mockOnChange.mockClear();
		const referenceColumn = {
			key: 'trainer:1',
			title: 'Trainer',
			type: 'objectReference',
			nestedPropertiesAvailable: true,
		} as DatasourceResponseSchemaProperty;
		const referenceColumnWithObjectType = {
			...referenceColumn,
			referencedObjectTypes: [{ id: 'trainer', name: 'Trainer' }],
		} as DatasourceResponseSchemaProperty;
		const nestedColumn = {
			key: 'trainer:1::name:0:0',
			title: 'trainer.Name',
			displayTitle: 'Name',
			parentKey: 'trainer:1',
			type: 'string',
		} as DatasourceResponseSchemaProperty;
		const onExpandReference = jest.fn().mockResolvedValue(undefined);

		const { openPopUpMenu, rerender } = renderColumnPicker(
			[referenceColumn],
			[],
			undefined,
			onExpandReference,
		);

		await act(async () => {
			openPopUpMenu();
		});

		expect(
			screen.getByRole('button', { name: 'Expand Trainer', hidden: true }),
		).toBeInTheDocument();
		fireEvent.click(screen.getByTestId('reference-expander-trainer:1'));
		await waitFor(() => expect(onExpandReference).toHaveBeenCalledWith('trainer:1'));
		expect(mockOnChange).not.toHaveBeenCalled();

		rerender(
			<DatasourceExperienceIdProvider>
				<IntlProvider locale="en">
					<ColumnPicker
						columns={[referenceColumnWithObjectType, nestedColumn]}
						onSelectedColumnKeysChange={mockOnChange}
						selectedColumnKeys={[]}
						onExpandReference={onExpandReference}
					/>
				</IntlProvider>
			</DatasourceExperienceIdProvider>,
		);

		expect(await screen.findByText('Name')).toBeInTheDocument();
		expect(screen.queryByText('trainer.Name')).not.toBeInTheDocument();
		expect(screen.getByText('Attributes from linked object type')).toBeInTheDocument();
		expect(screen.getByText('‘Trainer’:')).toBeInTheDocument();
	});

	it('preserves unloaded nested keys when a visible column is deselected with reordering off', async () => {
		const columns = [{ key: 'key', title: 'Key', type: 'string' }] as const;
		const { openPopUpMenu } = renderColumnPicker(
			[...columns],
			['key', 'trainer::name'],
			undefined,
			jest.fn(),
		);
		await act(async () => {
			openPopUpMenu();
		});
		fireEvent.click(await screen.findByRole('option', { name: 'Key' }));
		expect(mockOnChange).toHaveBeenCalledWith(['trainer::name']);
	});

	it('expands and collapses a reference with the arrow keys when the search field is empty', async () => {
		const referenceColumn = {
			key: 'trainer:1',
			title: 'Trainer',
			type: 'objectReference',
			nestedPropertiesAvailable: true,
		} as DatasourceResponseSchemaProperty;
		const onExpandReference = jest.fn().mockResolvedValue(undefined);

		const { openPopUpMenu } = renderColumnPicker(
			[referenceColumn],
			[],
			undefined,
			onExpandReference,
		);

		await act(async () => {
			openPopUpMenu();
		});

		const searchInput = screen.getByRole('combobox');
		expect(screen.getByRole('option', { name: 'Trainer' })).toHaveAccessibleDescription(
			'Expand Trainer',
		);
		await expect(screen.getByRole('listbox')).toBeAccessible();
		fireEvent.keyDown(searchInput, { key: 'ArrowDown' });
		render(<input aria-label="Other field" />);
		fireEvent.keyDown(screen.getByRole('textbox', { name: 'Other field' }), { key: 'ArrowRight' });
		expect(onExpandReference).not.toHaveBeenCalled();
		fireEvent.keyDown(searchInput, { key: 'ArrowRight' });
		await waitFor(() => expect(onExpandReference).toHaveBeenCalledWith('trainer:1'));
		expect(
			await screen.findByRole('button', { name: 'Collapse Trainer', hidden: true }),
		).toBeInTheDocument();

		fireEvent.keyDown(searchInput, { key: 'ArrowLeft' });
		expect(
			await screen.findByRole('button', { name: 'Expand Trainer', hidden: true }),
		).toBeInTheDocument();
	});

	it('shows direct attribute details without offering nested expansion when nesting is off', async () => {
		passGate('astral_assets_macro_attribute_tooltips');
		const { openPopUpMenu } = renderColumnPicker(
			[
				{
					key: 'ref',
					title: 'REF',
					type: 'string',
					nestedPropertiesAvailable: true,
					sourceObjectTypes: [{ id: '1', name: 'Hardware' }],
					assetsAttributeType: 'text',
				},
			],
			[],
			undefined,
			undefined,
			undefined,
			true,
		);
		openPopUpMenu();
		const input = await screen.findByRole('combobox');
		fireEvent.keyDown(input, { key: 'ArrowDown' });
		expect(
			screen.queryByRole('button', { name: 'Expand REF', hidden: true }),
		).not.toBeInTheDocument();
		fireEvent.keyDown(input, { key: 'F2' });
		expect(await screen.findByRole('tooltip')).toHaveTextContent('Hardware');
	});

	it('opens the focused attribute details without changing selection or expanding a reference', async () => {
		passGate('astral_assets_macro_attribute_tooltips');
		const onExpand = jest.fn().mockResolvedValue(undefined);
		const { openPopUpMenu } = renderColumnPicker(
			[
				{
					key: 'serial',
					title: 'Serial',
					type: 'number',
					assetsAttributeType: 'integer',
					sourceObjectTypes: [
						{ id: '1', name: 'Compute' },
						{ id: '2', name: 'Hardware' },
					],
				},
			],
			[],
			undefined,
			onExpand,
		);
		openPopUpMenu();
		const input = await screen.findByRole('combobox');
		fireEvent.keyDown(input, { key: 'ArrowDown' });
		expect(screen.getByText('Press F2 for details on attributes with an info icon.')).toBeVisible();
		fireEvent.keyDown(input, { key: 'F2' });
		const tooltip = await screen.findByRole('tooltip');
		await expect(tooltip).toBeAccessible();
		expect(within(tooltip).getByText('Integer')).toBeVisible();
		expect(within(tooltip).getByText('Multiple')).toBeVisible();
		expect(input).toHaveFocus();
		fireEvent.keyDown(input, { key: 'F2' });
		await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument());
		expect(mockOnChange).not.toHaveBeenCalled();
		expect(onExpand).not.toHaveBeenCalled();
	});

	it.each([
		{ tooltipGate: false, sourceObjectTypes: [{ id: '1', name: 'Hardware' }] },
		{ tooltipGate: true, sourceObjectTypes: [] },
	])(
		'omits the shortcut when details are unavailable (tooltip gate $tooltipGate)',
		async ({ tooltipGate, sourceObjectTypes }) => {
			(tooltipGate ? passGate : failGate)('astral_assets_macro_attribute_tooltips');
			const { openPopUpMenu } = renderColumnPicker(
				[{ key: 'serial', title: 'Serial', type: 'string', sourceObjectTypes }],
				[],
				undefined,
				jest.fn(),
			);
			openPopUpMenu();
			const input = await screen.findByRole('combobox');
			fireEvent.keyDown(input, { key: 'ArrowDown' });
			expect(screen.queryByText(/Press F2/)).not.toBeInTheDocument();
			fireEvent.keyDown(input, { key: 'F2' });
			expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
			await userEvent.keyboard('{Escape}');
			expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
		},
	);

	it('lets Escape close the legacy picker when an unrelated tooltip is visible', async () => {
		passGate('astral_assets_macro_attribute_tooltips');
		failGate('platform-dst-top-layer');
		const { openPopUpMenu } = renderColumnPicker(
			[
				{
					key: 'key',
					title: 'Key',
					type: 'string',
					sourceObjectTypes: [{ id: '1', name: 'Hardware' }],
				},
			],
			[],
			undefined,
			jest.fn(),
		);
		openPopUpMenu();
		const input = await screen.findByRole('combobox');
		const unrelatedTooltip = document.createElement('div');
		unrelatedTooltip.setAttribute('role', 'tooltip');
		screen.getByTestId('column-picker-popup--menu').append(unrelatedTooltip);
		fireEvent.keyDown(input, { key: 'Escape' });
		expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
	});

	it.each([
		[false, false],
		[false, true],
		[true, false],
		[true, true],
	])(
		'keeps only one details panel and preserves filtering (top layer %s, grouping %s)',
		async (topLayer, grouping) => {
			(grouping ? passGate : failGate)('astral_assets_macro_table_ui_coloumn_reorder');
			passGate('astral_assets_macro_attribute_tooltips');
			(topLayer ? passGate : failGate)('platform-dst-top-layer');
			const { openPopUpMenu } = renderColumnPicker(
				[
					{
						key: 'first',
						title: 'Field first',
						type: 'string',
						sourceObjectTypes: [{ id: '1', name: 'First' }],
					},
					{
						key: 'last',
						title: 'Field last',
						type: 'string',
						sourceObjectTypes: [{ id: '2', name: 'Last' }],
					},
					...Array.from({ length: 5 }, (_, index) => ({
						key: `other-${index}`,
						title: `Other ${index}`,
						type: 'string' as const,
					})),
				],
				['last'],
				undefined,
				jest.fn(),
				true,
			);
			openPopUpMenu();
			const input = await screen.findByRole('combobox');
			await userEvent.type(input, 'Field');
			expect(input).toHaveValue('Field');
			fireEvent.keyDown(input, { key: 'ArrowDown' });
			fireEvent.keyDown(input, { key: 'F2' });
			expect(
				within(await screen.findByRole('tooltip')).getByText(
					'\u2068First\u2069 / \u2068Field first\u2069',
				),
			).toBeVisible();
			await userEvent.keyboard('{Escape}');
			await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument());
			expect(screen.getByRole('listbox')).toBeVisible();
			expect(input).toHaveFocus();
			expect(input).toHaveValue('Field');
			fireEvent.mouseEnter(screen.getByText('Details for Field last'));
			await waitFor(() => expect(screen.getAllByRole('tooltip')).toHaveLength(1));
			const location = within(screen.getByRole('tooltip')).getByText(
				'\u2068Last\u2069 / \u2068Field last\u2069',
			);
			expect(screen.getByRole('listbox')).not.toContainElement(location);
			expect(screen.getByTestId('column-picker-popup--menu')).toContainElement(location);
			expect(input).toHaveValue('Field');
			await userEvent.click(location);
			expect(screen.getByRole('listbox')).toBeVisible();
			expect(input).toHaveValue('Field');
			fireEvent.touchEnd(location);
			expect(input).toHaveValue('Field');
			expect(input).toHaveFocus();
			await userEvent.keyboard('{Escape}');
			await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument());
			expect(screen.getByRole('listbox')).toBeVisible();
			await userEvent.keyboard('{Escape}');
			await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
			expect(mockOnChange).not.toHaveBeenCalled();
		},
	);

	it.each([false, true])(
		'preserves the active option when nested fields load (moved during request: %s)',
		async (moveWhileLoading) => {
			passGate('astral_assets_macro_table_ui_uplift');
			passGate('platform_lp_sllv_assets_reference_attribute_headers');
			const columns: DatasourceResponseSchemaProperty[] = [
				{ key: 'tag', title: 'Asset tag', type: 'string' },
				{ key: 'os', title: 'OS', type: 'objectReference', nestedPropertiesAvailable: true },
				{ key: 'serial', title: 'Serial', type: 'string' },
				{ key: 'owner', title: 'Owner', type: 'string' },
				{ key: 'model', title: 'Model', type: 'string' },
				{ key: 'vendor', title: 'Vendor', type: 'string' },
			];
			const child: DatasourceResponseSchemaProperty = {
				key: 'os::version',
				title: 'Version',
				parentKey: 'os',
				type: 'string',
			};
			let finishRequest: () => void;
			const request = new Promise<void>((resolve) => {
				finishRequest = resolve;
			});
			const onExpandReference = () => request;
			const selectedKeys = ['tag', 'os'];
			const { openPopUpMenu, rerender } = renderColumnPicker(
				columns,
				selectedKeys,
				undefined,
				onExpandReference,
			);
			openPopUpMenu();
			const input = await screen.findByRole('combobox');
			const press = (key: string) => fireEvent.keyDown(input, { key });
			const expectActive = (name: string) =>
				expect(input).toHaveAttribute(
					'aria-activedescendant',
					screen.getByRole('option', { name }).id,
				);

			press('Home');
			press('ArrowDown');
			expectActive('OS');
			press('ArrowRight');
			expect(
				screen.getByRole('status', { name: 'Loading linked object attributes' }),
			).toBeVisible();
			expectActive('OS');
			if (moveWhileLoading) {
				press('ArrowDown');
				expectActive('Serial');
			}
			rerender(
				<DatasourceExperienceIdProvider>
					<IntlProvider locale="en">
						<ColumnPicker
							columns={[
								...columns.map((column) => ({
									...column,
									title: column.key === 'os' ? 'Operating system' : column.title,
								})),
								child,
							]}
							selectedColumnKeys={selectedKeys}
							onSelectedColumnKeysChange={mockOnChange}
							onExpandReference={onExpandReference}
						/>
					</IntlProvider>
				</DatasourceExperienceIdProvider>,
			);
			await act(async () => finishRequest());
			expect(await screen.findByRole('option', { name: 'Version' })).toBeVisible();
			expectActive(moveWhileLoading ? 'Serial' : 'Operating system');
			if (!moveWhileLoading) {
				press('ArrowLeft');
				expect(screen.queryByRole('option', { name: 'Version' })).not.toBeInTheDocument();
				expectActive('Operating system');
				fireEvent.change(input, { target: { value: 'Operating system' } });
				expect(screen.getAllByRole('option')).toHaveLength(1);
				expect(screen.getByRole('option', { name: 'Operating system' })).toHaveAttribute(
					'aria-selected',
					'true',
				);
			}
			expect(mockOnChange).not.toHaveBeenCalled();
		},
	);

	it('keeps selected nested fields collapsed when the picker opens', async () => {
		const referenceColumn = {
			key: 'trainer:1',
			title: 'Trainer',
			type: 'objectReference',
			nestedPropertiesAvailable: true,
		} as DatasourceResponseSchemaProperty;
		const nestedColumn = {
			key: 'trainer:1::name:0:0',
			title: 'trainer.Name',
			displayTitle: 'Name',
			parentKey: 'trainer:1',
			type: 'string',
		} as DatasourceResponseSchemaProperty;

		const { openPopUpMenu } = renderColumnPicker(
			[referenceColumn, nestedColumn],
			[nestedColumn.key],
			undefined,
			jest.fn().mockResolvedValue(undefined),
		);

		await act(async () => {
			openPopUpMenu();
		});

		expect(screen.getByTestId('reference-expander-trainer:1')).toBeInTheDocument();
		expect(screen.queryByText('Name')).not.toBeInTheDocument();
	});

	it('moves an expanded reference and its siblings above the divider when a child is selected', async () => {
		passGate('astral_assets_macro_table_ui_coloumn_reorder');
		const referenceColumn = {
			key: 'trainer:1',
			title: 'Trainer',
			type: 'objectReference',
			nestedPropertiesAvailable: true,
			referencedObjectTypes: [{ id: 'trainer', name: 'Trainer' }],
		} as DatasourceResponseSchemaProperty;
		const nestedColumn = {
			key: 'trainer:1::name:0:0',
			title: 'trainer.Name',
			displayTitle: 'Name',
			parentKey: referenceColumn.key,
			type: 'string',
		} as DatasourceResponseSchemaProperty;

		const sibling = { ...nestedColumn, key: 'trainer:1::age', displayTitle: 'Age' };
		const expandId = 'reference-expander-trainer:1';
		const fields = [
			sibling,
			{ key: 'other', title: 'Other', type: 'string' } as const,
			referenceColumn,
			nestedColumn,
			{ key: 'key', title: 'Key', type: 'string' } as const,
		];
		const loadChildren = jest.fn().mockResolvedValue(undefined);
		const StatefulPicker = () => {
			const [selection, setSelection] = useState(['key']);
			return (
				<ColumnPicker
					columns={fields}
					selectedColumnKeys={selection}
					onSelectedColumnKeysChange={setSelection}
					onExpandReference={loadChildren}
					isColumnReorderEnabled
				/>
			);
		};
		render(
			<DatasourceExperienceIdProvider>
				<IntlProvider locale="en">
					<StatefulPicker />
				</IntlProvider>
			</DatasourceExperienceIdProvider>,
		);
		fireEvent.click(screen.getByRole('button', { name: 'Configure columns' }));
		fireEvent.click(await screen.findByTestId(expandId));
		fireEvent.click(await screen.findByRole('option', { name: 'Name' }));
		const parent = screen.getByText('Trainer').closest('[role="option"]');
		expect(parent).toHaveAttribute('aria-selected', 'false');
		const separator = screen.getByTestId('column-picker-selected-options-separator');
		for (const title of ['Age', 'Name']) {
			const child = screen.getByRole('option', { name: title });
			expect(child).toHaveAttribute('aria-selected', String(title === 'Name'));
			expect(child.compareDocumentPosition(separator)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
		}
		expect(screen.getAllByTestId('column-picker-drag-handle')).toHaveLength(2);
		fireEvent.click(screen.getByRole('option', { name: 'Name' }));
		expect(screen.getAllByTestId('column-picker-drag-handle')).toHaveLength(1);
		expect(separator.compareDocumentPosition(screen.getByText('Age'))).toBe(
			Node.DOCUMENT_POSITION_FOLLOWING,
		);
	});

	it.each([true, false])(
		'preserves the search while toggling a nested result with reordering set to %s',
		async (reorderEnabled) => {
			passGate('astral_assets_macro_table_ui_uplift');
			passGate('platform_lp_sllv_assets_reference_attribute_headers');
			(reorderEnabled ? passGate : failGate)('astral_assets_macro_table_ui_coloumn_reorder');
			const parent = {
				key: 'ref',
				title: 'REF',
				type: 'objectReference',
				nestedPropertiesAvailable: true,
			} as const;
			const child = {
				key: 'ref::danceability',
				parentKey: parent.key,
				title: 'Danceability',
				type: 'number',
			} as const;
			const columns = [
				parent,
				child,
				...['Key', 'Label', 'Created', 'Updated'].map((title) => ({
					key: title,
					title,
					type: 'string' as const,
				})),
			];
			const loadChildren = jest.fn().mockResolvedValue(undefined);
			function Picker() {
				const [keys, setKeys] = useState(['Key']);
				return (
					<ColumnPicker
						columns={columns}
						selectedColumnKeys={keys}
						onSelectedColumnKeysChange={setKeys}
						onExpandReference={loadChildren}
						isColumnReorderEnabled
					/>
				);
			}
			render(
				<DatasourceExperienceIdProvider>
					<IntlProvider locale="en">
						<Picker />
					</IntlProvider>
				</DatasourceExperienceIdProvider>,
			);
			const trigger = screen.getByRole('button', { name: 'Configure columns' });
			fireEvent.click(trigger);
			fireEvent.click(await screen.findByTestId('reference-expander-ref'));
			fireEvent.click(await screen.findByRole('option', { name: 'Danceability' }));
			const input = screen.getByRole('combobox');
			fireEvent.change(input, { target: { value: 'dance' } });
			const result = () => screen.getByRole('option', { name: 'REF › Danceability' });
			expect(result()).toHaveAttribute('aria-selected', 'true');
			fireEvent.click(result());
			expect(input).toHaveValue('dance');
			expect(result()).toHaveAttribute('aria-selected', 'false');
			expect(screen.queryByRole('option', { name: 'Label' })).not.toBeInTheDocument();
			fireEvent.click(result());
			expect(input).toHaveValue('dance');
			expect(result()).toHaveAttribute('aria-selected', 'true');
			fireEvent.change(input, { target: { value: '' } });
			expect(screen.getByRole('option', { name: 'Label' })).toBeVisible();
		},
	);

	it('distinguishes selected children of collapsed references to the same object type in search', async () => {
		// TODO(top-layer): two elements have the label "Search for fields" on the top layer; scope the query.
		failGate('platform-dst-top-layer');
		passGate('astral_assets_macro_table_ui_uplift');
		passGate('platform_lp_sllv_assets_reference_attribute_headers');
		passGate('astral_assets_macro_table_ui_coloumn_reorder');
		const parent = {
			key: 'os',
			title: 'Operating system',
			type: 'objectReference' as const,
			nestedPropertiesAvailable: true,
			referencedObjectTypes: [{ id: '100', name: 'Operating system' }],
		};
		const alternateParent = { ...parent, key: 'alt-os', title: 'Alternate OS' };
		const child = {
			key: 'opaque-id',
			title: 'Version',
			parentKey: parent.key,
			type: 'string',
		} as const;
		const alternateChild = { ...child, key: 'other-opaque-id', parentKey: alternateParent.key };
		const directColumns = Array.from({ length: 3 }, (_, index) => ({
			key: String(index),
			title: `Column ${index}`,
			type: 'string' as const,
		}));
		const loadChildren = jest.fn().mockResolvedValue(undefined);
		const { openPopUpMenu } = renderColumnPicker(
			[parent, child, alternateParent, alternateChild, ...directColumns],
			[child.key, '0', alternateChild.key],
			undefined,
			loadChildren,
			true,
		);
		openPopUpMenu();
		const input = await screen.findByLabelText('Search for fields');
		expect(input).toBeVisible();
		expect(screen.getAllByRole('option')).toHaveLength(5);
		expect(screen.queryByRole('option', { name: 'Version' })).not.toBeInTheDocument();
		fireEvent.change(input, { target: { value: 'vErSiOn' } });
		expect(screen.getByRole('option', { name: 'Operating system › Version' })).toHaveAttribute(
			'aria-selected',
			'true',
		);
		const alternateResult = screen.getByRole('option', { name: 'Alternate OS › Version' });
		expect(screen.getAllByRole('option').map((row) => row.textContent)).toEqual([
			'Operating system',
			'Version',
			'Alternate OS',
			'Version',
		]);
		expect(alternateResult).toHaveAttribute('aria-selected', 'true');
		expect(mockOnChange).not.toHaveBeenCalled();
		fireEvent.change(input, { target: { value: 'Alternate OS › Version' } });
		expect(screen.getAllByRole('option').map((row) => row.textContent)).toEqual([
			'Alternate OS',
			'Version',
		]);
		expect(input).toHaveAttribute('aria-activedescendant', alternateResult.id);
		fireEvent.keyDown(input, { key: 'Enter' });
		expect(mockOnChange).toHaveBeenCalledTimes(1);
		expect(mockOnChange).toHaveBeenCalledWith([child.key, '0']);
		fireEvent.change(input, { target: { value: '' } });
		expect(screen.queryByRole('option', { name: /Version/ })).not.toBeInTheDocument();
		expect(loadChildren).not.toHaveBeenCalled();
	});

	describe('search with a collapsed reference', () => {
		const reference = {
			key: 'trainer:1',
			title: 'Trainer',
			type: 'objectReference' as const,
			nestedPropertiesAvailable: true,
		};
		const fields = ['Weight', 'Height', 'Country', 'Name', 'Role'].map((title) => ({
			key: `trainer:1::${title.toLowerCase()}`,
			parentKey: reference.key,
			title,
			type: 'string' as const,
		}));

		beforeEach(() => {
			passGate('astral_assets_macro_table_ui_uplift');
			passGate('platform_lp_sllv_assets_reference_attribute_headers');
		});

		it.each([
			[false, false],
			[false, true],
			[true, false],
			[true, true],
		])(
			'preserves the previous expansion when only the parent matches (reordering: %s, expanded: %s)',
			async (reordering, initiallyExpanded) => {
				(reordering ? passGate : failGate)('astral_assets_macro_table_ui_coloumn_reorder');
				const loadChildren = jest.fn().mockResolvedValue(undefined);
				const { openPopUpMenu } = renderColumnPicker(
					[reference, ...fields],
					[],
					undefined,
					loadChildren,
					true,
				);
				openPopUpMenu();
				const input = await screen.findByLabelText('Search for fields');
				if (initiallyExpanded) {
					await userEvent.click(screen.getByTestId('reference-expander-trainer:1'));
				}
				await userEvent.type(input, 'Trainer');
				expect(screen.getAllByRole('option').map((row) => row.textContent)).toEqual(['Trainer']);
				expect(screen.queryByTestId('reference-expander-trainer:1')).not.toBeInTheDocument();
				await userEvent.clear(input);
				expect(screen.getAllByRole('option').map((row) => row.textContent)).toEqual(
					initiallyExpanded ? ['Trainer', ...fields.map((field) => field.title)] : ['Trainer'],
				);
				expect(screen.getByTestId('reference-expander-trainer:1')).toBeInTheDocument();
				expect(loadChildren).toHaveBeenCalledTimes(initiallyExpanded ? 1 : 0);
			},
		);

		it('can search five loaded children without expanding the only reference', async () => {
			failGate('astral_assets_macro_table_ui_coloumn_reorder');
			const loadChildren = jest.fn().mockResolvedValue(undefined);
			const { openPopUpMenu } = renderColumnPicker(
				[reference, ...fields],
				[],
				undefined,
				loadChildren,
				true,
			);
			openPopUpMenu();
			const input = await screen.findByRole('combobox');
			expect(screen.getAllByRole('option')).toHaveLength(1);
			await userEvent.type(input, 'Weight');
			expect(screen.getAllByRole('option').map((row) => row.textContent)).toEqual([
				'Trainer',
				'Weight',
			]);
			fireEvent.change(input, { target: { value: 'Trainer › Weight' } });
			const weight = screen.getByRole('option', { name: 'Trainer › Weight' });
			expect(input).toHaveAttribute('aria-activedescendant', weight.id);
			fireEvent.keyDown(input, { key: 'ArrowUp' });
			expect(input).toHaveAttribute(
				'aria-activedescendant',
				screen.getByRole('option', { name: 'Trainer' }).id,
			);
			await userEvent.clear(input);
			expect(screen.getAllByRole('option')).toHaveLength(1);
			expect(loadChildren).not.toHaveBeenCalled();
		});
	});

	it('keeps matching nested fields in their respective reference groups when filtering', async () => {
		passGate('astral_assets_macro_table_ui_uplift');
		passGate('platform_lp_sllv_assets_reference_attribute_headers');
		const trainerReferenceColumn = {
			key: 'trainer:1',
			title: 'Trainer',
			type: 'objectReference',
			nestedPropertiesAvailable: true,
			referencedObjectTypes: [{ id: 'trainer', name: 'Trainer' }],
		} as DatasourceResponseSchemaProperty;
		const peopleReferenceColumn = {
			key: 'people:1',
			title: 'People',
			type: 'objectReference',
			nestedPropertiesAvailable: true,
			referencedObjectTypes: [{ id: 'people', name: 'People' }],
		} as DatasourceResponseSchemaProperty;
		const trainerWeightColumn = {
			key: 'trainer:1::weight:0:0',
			title: 'trainer.Weight',
			displayTitle: 'Weight',
			parentKey: trainerReferenceColumn.key,
			type: 'number',
		} as DatasourceResponseSchemaProperty;
		const peopleWeightColumn = {
			key: 'people:1::weight:0:0',
			title: 'people.Weight',
			displayTitle: 'Weight',
			parentKey: peopleReferenceColumn.key,
			type: 'number',
		} as DatasourceResponseSchemaProperty;
		const onExpandReference = jest.fn().mockResolvedValue(undefined);

		const { openPopUpMenu } = renderColumnPicker(
			[
				trainerReferenceColumn,
				trainerWeightColumn,
				{ ...trainerWeightColumn, key: 'trainer:1::height', displayTitle: 'Height' },
				peopleReferenceColumn,
				peopleWeightColumn,
				...['Key', 'Label', 'Created', 'Updated'].map((title) => ({
					key: title,
					title,
					type: 'string' as const,
				})),
			],
			[],
			undefined,
			onExpandReference,
		);

		await act(async () => {
			openPopUpMenu();
		});

		fireEvent.click(screen.getByTestId('reference-expander-trainer:1'));
		fireEvent.click(await screen.findByTestId('reference-expander-people:1'));
		fireEvent.click(screen.getByTestId('reference-expander-trainer:1'));
		fireEvent.click(screen.getByTestId('reference-expander-people:1'));
		fireEvent.change(screen.getByLabelText('Search for fields'), { target: { value: 'Weight' } });

		await waitFor(() => {
			expect(screen.getAllByText('Attributes from linked object type')).toHaveLength(2);
			expect(screen.getAllByRole('option').map((row) => row.textContent)).toEqual([
				'Trainer',
				'Weight',
				'People',
				'Weight',
			]);
			expect(screen.queryByText('Height')).not.toBeInTheDocument();
			expect(onExpandReference).toHaveBeenCalledTimes(2);
			expect(screen.getByText('‘Trainer’:')).toBeInTheDocument();
			expect(screen.getByText('‘People’:')).toBeInTheDocument();
		});

		fireEvent.change(screen.getByLabelText('Search for fields'), {
			target: { value: 'People › Weight' },
		});
		expect(screen.getAllByRole('option').map((row) => row.textContent)).toEqual([
			'People',
			'Weight',
		]);
	});

	it('shows a skeleton while nested fields load', async () => {
		const referenceColumn = {
			key: 'trainer:1',
			title: 'Trainer',
			type: 'objectReference',
			nestedPropertiesAvailable: true,
		} as DatasourceResponseSchemaProperty;
		const onExpandReference = jest.fn(() => new Promise<void>(() => undefined));

		const { openPopUpMenu } = renderColumnPicker(
			[referenceColumn],
			[],
			undefined,
			onExpandReference,
		);

		await act(async () => {
			openPopUpMenu();
		});

		fireEvent.click(screen.getByTestId('reference-expander-trainer:1'));

		expect(
			await screen.findByRole('status', { name: 'Loading linked object attributes' }),
		).toBeInTheDocument();
	});

	it.each([true, false])(
		'shows loading beside an existing child only in grouped mode (reordering: %s)',
		async (reordering) => {
			if (reordering) {
				passGate('astral_assets_macro_table_ui_coloumn_reorder');
			} else {
				failGate('astral_assets_macro_table_ui_coloumn_reorder');
			}
			const reference = {
				key: 'liason',
				title: 'liason',
				type: 'objectReference',
				nestedPropertiesAvailable: true,
			} as const;
			const child = {
				key: 'liason::membership',
				title: 'Membership',
				type: 'string',
				parentKey: reference.key,
			} as const;
			let finishLoading!: () => void;
			const pending = new Promise<void>((resolve) => {
				finishLoading = resolve;
			});
			const { openPopUpMenu } = renderColumnPicker(
				[reference, child],
				[child.key],
				undefined,
				() => pending,
				true,
			);
			openPopUpMenu();
			fireEvent.click(await screen.findByTestId('reference-expander-liason'));
			const row = screen.getByRole('option', { name: 'Membership' });
			const loading = screen.queryByRole('status', { name: 'Loading linked object attributes' });
			expect(row).toHaveAttribute('aria-selected', 'true');
			if (reordering) {
				expect(loading?.parentElement).toContainElement(row);
			} else {
				expect(loading).not.toBeInTheDocument();
			}
			expect(screen.getAllByText('Attributes from linked object type')).toHaveLength(1);
			await act(async () => finishLoading());
			expect(loading).not.toBeInTheDocument();
			expect(row).toBeVisible();
		},
	);

	it('shows the linked object type label above the skeleton while nested fields load', async () => {
		const referenceColumn = {
			key: 'liason:1',
			title: 'liason',
			type: 'objectReference',
			nestedPropertiesAvailable: true,
			referencedObjectTypes: [
				{ id: '309', name: 'trainer' },
				{ id: '424', name: 'people' },
			],
		} as DatasourceResponseSchemaProperty;
		const onExpandReference = jest.fn(() => new Promise<void>(() => undefined));

		const { openPopUpMenu } = renderColumnPicker(
			[referenceColumn],
			[],
			undefined,
			onExpandReference,
		);

		await act(async () => {
			openPopUpMenu();
		});

		fireEvent.click(screen.getByTestId('reference-expander-liason:1'));

		const skeletons = await screen.findByRole('status', {
			name: 'Loading linked object attributes',
		});
		const label = screen.getByText('Attributes from linked object type', {
			exact: false,
		});

		expect(label.parentElement).toHaveTextContent(
			'Attributes from linked object type ‘trainer, people’:',
		);
		expect(
			label.compareDocumentPosition(skeletons) & Node.DOCUMENT_POSITION_FOLLOWING,
		).toBeTruthy();
	});

	it('should call onChange with correct parameters if a checkbox is clicked', async () => {
		const columns: DatasourceResponseSchemaProperty[] = [
			{
				key: 'type',
				type: 'icon',
				title: 'Type',
			},
			{
				key: 'blah',
				type: 'string',
				title: 'Blah',
			},
		];

		const selectedColumnKeys: string[] = ['type'];

		const { openPopUpMenu } = renderColumnPicker(columns, selectedColumnKeys);
		openPopUpMenu();
		await userEvent.click(await screen.findByRole('option', { name: 'Blah' }));
		expect(mockOnChange).toHaveBeenCalledTimes(1);
		expect(mockOnChange).toHaveBeenCalledWith(['type', 'blah']);
	});

	it('should disable the checkbox if only 1 is passed in and is selected', async () => {
		const columns: DatasourceResponseSchemaProperty[] = [
			{
				key: 'type',
				type: 'icon',
				title: 'Type',
			},
		];

		const selectedColumnKeys: string[] = ['type'];

		const { openPopUpMenu, getByText } = renderColumnPicker(columns, selectedColumnKeys);

		await waitFor(() => {
			openPopUpMenu();

			const checkbox = getByText('Type').closest(OPTION_CLASS);
			expect(checkbox).toHaveClass('column-picker-popup__option--is-disabled');
		});
	});

	it('should disable last checked checkbox when there are multiple options and they are all deselected', async () => {
		const columns: DatasourceResponseSchemaProperty[] = [
			{
				key: 'type',
				type: 'icon',
				title: 'Type',
			},
			{
				key: 'blah',
				type: 'string',
				title: 'Blah',
			},
			{
				key: 'cool',
				type: 'string',
				title: 'Cool',
			},
		];

		const selectedColumnKeys: string[] = ['type'];

		const { openPopUpMenu, getByText } = renderColumnPicker(columns, selectedColumnKeys);

		await waitFor(() => {
			openPopUpMenu();

			const typeCheckbox = getByText('Type').closest(OPTION_CLASS);
			expect(typeCheckbox).toHaveClass('column-picker-popup__option--is-disabled');
		});
	});

	it('should bring all selected options to the top when opening the popup', async () => {
		const columns: DatasourceResponseSchemaProperty[] = [
			{
				key: 'matt',
				type: 'icon',
				title: 'Matt',
			},
			{
				key: 'tom',
				type: 'string',
				title: 'Tom',
			},
			{
				key: 'bob',
				type: 'string',
				title: 'Bob',
			},
			{
				key: 'john',
				type: 'string',
				title: 'John',
			},
		];

		const selectedColumnKeys: string[] = ['tom', 'john'];

		const { openPopUpMenu, getByText } = renderColumnPicker(columns, selectedColumnKeys);

		await waitFor(() => {
			openPopUpMenu();

			const popupList = getByText('Matt').closest(OPTION_LIST_CLASS);
			expect(popupList).toHaveTextContent('TomJohnMattBob');
		});
	});

	it('should show loading text when no columns are passed', async () => {
		const { openPopUpMenu, getByText } = renderColumnPicker([], []);

		await waitFor(() => {
			openPopUpMenu();

			expect(getByText('Loading...')).not.toBeNull();
		});
	});

	it('preserves the default loading indicator when the Assets reference gate is off', async () => {
		failGate('platform_lp_sllv_assets_reference_attribute_headers');
		failGate('astral_assets_macro_table_ui_coloumn_reorder');
		const { container, openPopUpMenu } = renderColumnPicker([], [], undefined, jest.fn(), true);
		expect(within(container).queryByRole('status')).not.toBeInTheDocument();
		openPopUpMenu();
		expect(await screen.findByText('Loading...')).toBeVisible();
		expect(screen.queryByRole('status', { name: 'Loading...' })).not.toBeInTheDocument();
	});

	it.each([false, true])('uses the expected loading announcement (cached: %s)', async (cached) => {
		passGate('astral_assets_macro_table_ui_uplift');
		passGate('platform_lp_sllv_assets_reference_attribute_headers');
		const columns: DatasourceResponseSchemaProperty[] = cached
			? Array.from({ length: 6 }, (_, i) => ({
					key: String(i),
					title: `Column ${i}`,
					type: 'string',
				}))
			: [];
		const onExpandReference = jest.fn();
		const picker = (isLoading: boolean) => (
			<DatasourceExperienceIdProvider>
				<IntlProvider locale="en">
					<ColumnPicker
						columns={columns}
						selectedColumnKeys={[]}
						onSelectedColumnKeysChange={mockOnChange}
						onExpandReference={onExpandReference}
						isLoadingColumns={isLoading}
					/>
				</IntlProvider>
			</DatasourceExperienceIdProvider>
		);
		const { container, rerender } = render(picker(true));
		const loadingStatus = within(container).queryByRole('status');
		expect(loadingStatus).toBeEmptyDOMElement();
		fireEvent.click(screen.getByRole('button', { name: 'Configure columns' }));
		const input = await screen.findByRole('combobox');
		if (cached) {
			await userEvent.type(input, 'missing');
		}
		const listbox = screen.getByRole('listbox');
		const loading = within(listbox).getByRole('option', { name: 'Loading...' });
		expect(loading).toBeVisible();
		expect(within(listbox).queryByRole('status')).not.toBeInTheDocument();
		const [selectStatus] = screen
			.getAllByRole('status')
			.filter((status) => status !== loadingStatus);
		if (cached) {
			expect(loadingStatus).toBeEmptyDOMElement();
			expect(loading.querySelector('[aria-live="polite"]')).toBeNull();
			expect(selectStatus).toHaveTextContent('Loading.');
		} else {
			expect(loadingStatus).toBeInTheDocument();
			expect(loadingStatus).toHaveTextContent('Loading...');
			expect(selectStatus).toHaveAttribute('aria-live', 'off');
		}
		await expect(listbox).toBeAccessible();
		rerender(picker(false));
		expect(selectStatus).not.toHaveAttribute('aria-live', 'off');
		expect(within(listbox).queryByText('Loading...')).not.toBeInTheDocument();
		expect(loadingStatus).toBeEmptyDOMElement();
	});

	it('should focus the search input when opened and options are passed in', async () => {
		const columns: DatasourceResponseSchemaProperty[] = [
			{
				key: 'matt',
				type: 'icon',
				title: 'Matt',
			},
			{
				key: 'tom',
				type: 'string',
				title: 'Tom',
			},
			{
				key: 'bob',
				type: 'string',
				title: 'Bob',
			},
			{
				key: 'john',
				type: 'string',
				title: 'John',
			},
		];

		const selectedColumnKeys: string[] = ['tom', 'john'];
		const { openPopUpMenu, getByRole } = renderColumnPicker(columns, selectedColumnKeys);

		await act(async () => {
			openPopUpMenu();
		});

		expect(getByRole('combobox')).toHaveFocus();
	});

	const generateBunchOfItems = (numOfItems: number): DatasourceResponseSchemaProperty[] => [
		{
			key: 'matt',
			type: 'icon',
			title: 'Matt',
		},
		{
			key: 'john',
			type: 'string',
			title: 'John',
		},
		...Array(numOfItems - 2)
			.fill(null)
			.map<DatasourceResponseSchemaProperty>((_, i) => ({
				key: `option_${
					i + 2 /* Default ones at the front */ + 1 /* To make counting start with 1 instead of 0 */
				}`,
				type: 'string',
				title: `Option ${i + 2 + 1}`,
			})),
	];

	// Compiled injects <style> siblings into the menu list in Jest.
	const getRenderedMenuChildren = (popupList: Element) =>
		Array.from(popupList.children).filter((child) => child.tagName !== 'STYLE');

	it(`should not show limit reached explaination if less than ${SELECT_ITEMS_MAXIMUM_THRESHOLD} items are listed`, async () => {
		const columns = generateBunchOfItems(SELECT_ITEMS_MAXIMUM_THRESHOLD - 1);

		const { openPopUpMenu, findByText } = renderColumnPicker(columns, []);

		openPopUpMenu();

		const popupList = (await findByText('Matt', {}, { timeout: 20000 })).closest(OPTION_LIST_CLASS);
		invariant(popupList);
		expect(getRenderedMenuChildren(popupList)).toHaveLength(SELECT_ITEMS_MAXIMUM_THRESHOLD - 1);
		expect((popupList.children[popupList.children.length - 1] as HTMLElement).innerText).toBe(
			`Option ${SELECT_ITEMS_MAXIMUM_THRESHOLD - 1}`,
		);
	});

	it(`caps the total at ${SELECT_ITEMS_MAXIMUM_THRESHOLD} even with selected columns when reordering is off`, async () => {
		failGate('astral_assets_macro_table_ui_coloumn_reorder');
		const columns = generateBunchOfItems(SELECT_ITEMS_MAXIMUM_THRESHOLD + 20);
		const { openPopUpMenu, findByText } = renderColumnPicker(
			columns,
			['matt', 'john'],
			undefined,
			undefined,
			true,
		);

		openPopUpMenu();

		const popupList = (await findByText('Matt')).closest(OPTION_LIST_CLASS);
		invariant(popupList);
		expect(getRenderedMenuChildren(popupList)).toHaveLength(SELECT_ITEMS_MAXIMUM_THRESHOLD + 1);
		expect((popupList.children[popupList.children.length - 1] as HTMLElement).innerText).toBe(
			'Your search returned too many results.Try again with more specific keywords.',
		);
	});

	describe('UFO metrics: ColumnPicker', () => {
		beforeEach(() => {
			jest.clearAllMocks();
		});

		it('should mark UFO experience as successful when columns are loaded', async () => {
			const columns: DatasourceResponseSchemaProperty[] = [
				{
					key: 'matt',
					type: 'icon',
					title: 'Matt',
				},
				{
					key: 'tom',
					type: 'string',
					title: 'Tom',
				},
				{
					key: 'bob',
					type: 'string',
					title: 'Bob',
				},
				{
					key: 'john',
					type: 'string',
					title: 'John',
				},
			];

			const selectedColumnKeys: string[] = ['tom', 'john'];
			const { openPopUpMenu } = renderColumnPicker(columns, selectedColumnKeys);

			await act(() => {
				openPopUpMenu();
			});

			expect(mockUfoSuccess).toHaveBeenCalled();
		});

		it('should not mark UFO experience as successful when columns are not loaded', async () => {
			const { openPopUpMenu } = renderColumnPicker([], []);

			await act(() => {
				openPopUpMenu();
			});

			expect(mockUfoSuccess).not.toHaveBeenCalled();
		});
	});

	describe('selected options drag handle and separator', () => {
		const columns: DatasourceResponseSchemaProperty[] = [
			{ key: 'matt', type: 'icon', title: 'Matt' },
			{ key: 'tom', type: 'string', title: 'Tom' },
			{ key: 'bob', type: 'string', title: 'Bob' },
		];

		it.each(['gate off', 'filtered'])(
			'still dismisses the picker on Tab when %s',
			async (state) => {
				const user = userEvent.setup();
				(state === 'gate off' ? failGate : passGate)(
					'astral_assets_macro_table_ui_coloumn_reorder',
				);
				renderColumnPicker(generateBunchOfItems(6), ['matt', 'john'], undefined, undefined, true);
				await user.click(screen.getByRole('button', { name: 'Configure columns' }));
				const input = await screen.findByRole('combobox');
				await waitFor(() => expect(input).toHaveFocus());
				if (state === 'filtered') {
					expect(screen.getByRole('button', { name: 'Reorder Matt' })).toBeEnabled();
					await user.type(input, 'Matt');
					expect(screen.getByRole('button', { name: 'Reorder Matt' })).toBeDisabled();
				} else {
					expect(screen.queryByRole('button', { name: 'Reorder Matt' })).not.toBeInTheDocument();
				}
				await user.tab();
				expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
				expect(mockOnChange).not.toHaveBeenCalled();
			},
		);

		describe('move menu', () => {
			beforeEach(() => passGate('astral_assets_macro_table_ui_coloumn_reorder'));

			it.each([false, true])(
				'switches the open menu to the clicked handle (grouped: %s)',
				async (grouped) => {
					passGate('platform-dst-top-layer');
					const user = userEvent.setup();
					renderColumnPicker(
						columns,
						['matt', 'tom', 'bob'],
						undefined,
						grouped ? jest.fn() : undefined,
						true,
					).openPopUpMenu();
					await user.click(await screen.findByRole('button', { name: 'Reorder Tom' }));
					expect(screen.getByRole('menu', { name: 'Reorder Tom' })).toBeVisible();
					await user.click(screen.getByRole('button', { name: 'Reorder Matt' }));
					const menu = await screen.findByRole('menu', { name: 'Reorder Matt' });
					await user.click(within(menu).getByRole('menuitem', { name: 'Move to bottom' }));
					expect(mockOnChange).toHaveBeenCalledTimes(1);
					expect(mockOnChange).toHaveBeenCalledWith(['tom', 'bob', 'matt']);
				},
			);

			it.each([
				['Move to top', ['tom', 'matt', 'bob', 'last']],
				['Move up', ['tom', 'matt', 'bob', 'last']],
				['Move down', ['matt', 'bob', 'tom', 'last']],
				['Move to bottom', ['matt', 'bob', 'last', 'tom']],
			] as const)('%s reorders selected columns without toggling them', async (action, order) => {
				const user = userEvent.setup();
				renderColumnPicker(
					[...columns, { key: 'last', title: 'Last', type: 'string' }],
					['matt', 'tom', 'bob', 'last'],
					undefined,
					undefined,
					true,
				).openPopUpMenu();
				await user.click(await screen.findByTestId('column-move-tom'));
				expect(mockOnChange).not.toHaveBeenCalled();
				await user.click(await screen.findByRole('menuitem', { name: action }));
				expect(mockOnChange).toHaveBeenCalledTimes(1);
				expect(mockOnChange).toHaveBeenCalledWith(order);
				expect(screen.getByRole('listbox')).toBeVisible();
				const message = `Tom moved from position 2 to position ${order.indexOf('tom') + 1} of 4.`;
				expect(await screen.findByText(message)).toHaveAttribute('role', 'status');
			});

			it('moves between visible fields when the schema loads after opening', async () => {
				const user = userEvent.setup();
				const { rerender } = renderColumnPicker([], [], undefined, undefined, true);
				await user.click(screen.getByRole('button', { name: 'Configure columns' }));

				rerender(
					<DatasourceExperienceIdProvider>
						<IntlProvider locale="en">
							<ColumnPicker
								columns={[{ key: 'untitled', title: '', type: 'string' }, ...columns]}
								selectedColumnKeys={['untitled', 'matt', 'tom', 'bob']}
								onSelectedColumnKeysChange={mockOnChange}
								isColumnReorderEnabled
							/>
						</IntlProvider>
					</DatasourceExperienceIdProvider>,
				);

				await user.click(await screen.findByTestId('column-move-matt'));
				expect(screen.queryByTestId('column-move-untitled')).not.toBeInTheDocument();
				expect(screen.getByRole('menuitem', { name: 'Move to top' })).toBeDisabled();
				expect(screen.getByRole('menuitem', { name: 'Move up' })).toBeDisabled();
				await user.click(screen.getByRole('menuitem', { name: 'Move down' }));
				expect(mockOnChange).toHaveBeenCalledWith(['untitled', 'tom', 'matt', 'bob']);
				expect(screen.getByRole('button', { name: 'Reorder Matt' })).toHaveFocus();
			});

			it.each([
				{ grouped: false, title: '' },
				{ grouped: false, title: '   ' },
				{ grouped: true, title: '' },
				{ grouped: true, title: '   ' },
			])(
				'omits a saved column with title "$title" from the reorder handles and positions after reopening (grouped: $grouped)',
				async ({ grouped, title }) => {
					const user = userEvent.setup();
					const { openPopUpMenu } = renderColumnPicker(
						[{ key: 'untitled', title, type: 'string' }, ...columns],
						['untitled', 'matt', 'tom', 'bob'],
						undefined,
						grouped ? jest.fn() : undefined,
						true,
					);
					openPopUpMenu();
					await user.keyboard('{Escape}');
					expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
					openPopUpMenu();

					expect(screen.queryByTestId('column-move-untitled')).not.toBeInTheDocument();
					expect(screen.getAllByRole('button', { name: /^Reorder / })).toHaveLength(3);
					await user.click(screen.getByRole('button', { name: 'Reorder Matt' }));
					expect(screen.getByRole('menuitem', { name: 'Move up' })).toBeDisabled();
					expect(screen.getByRole('menuitem', { name: 'Move to top' })).toBeDisabled();
					await user.click(screen.getByRole('menuitem', { name: 'Move down' }));

					expect(mockOnChange).toHaveBeenCalledWith(['untitled', 'tom', 'matt', 'bob']);
					const announcement = await screen.findByText(
						'Matt moved from position 1 to position 2 of 3.',
					);
					expect(announcement).toHaveAttribute('role', 'status');
				},
			);

			it.each([false, true])(
				'opens the group or column by touching its named handle (grouped: %s)',
				async (grouped) => {
					const user = userEvent.setup();
					const ref = {
						key: 'os',
						title: 'Operating system',
						type: 'string',
						nestedPropertiesAvailable: true,
					} as const;
					const child = {
						key: 'os::version',
						title: 'Version',
						parentKey: 'os',
						type: 'string',
					} as const;
					renderColumnPicker(
						[...columns, ref, child],
						grouped ? ['os::version', 'matt', 'tom'] : ['os', 'matt', 'tom'],
						undefined,
						grouped ? jest.fn() : undefined,
						true,
					).openPopUpMenu();

					const handle = await screen.findByRole('button', { name: 'Reorder Operating system' });
					expect(screen.queryByRole('button', { name: 'Reorder Version' })).not.toBeInTheDocument();
					await expect(screen.getByRole('listbox').parentElement).toBeAccessible();
					await user.pointer({ keys: '[TouchA]', target: handle });
					expect(mockOnChange).not.toHaveBeenCalled();
					await user.click(await screen.findByRole('menuitem', { name: 'Move down' }));
					expect(mockOnChange).toHaveBeenCalledWith([
						'matt',
						grouped ? 'os::version' : 'os',
						'tom',
					]);
					expect(screen.getByRole('button', { name: 'Reorder Operating system' })).toHaveFocus();
				},
			);

			it.each([
				{ grouped: false, topLayer: false },
				{ grouped: false, topLayer: true },
				{ grouped: true, topLayer: false },
				{ grouped: true, topLayer: true },
			])(
				'tabs between named handles and returns focus to the invoking handle after Escape (grouped: $grouped, top layer: $topLayer)',
				async ({ grouped, topLayer }) => {
					(topLayer ? passGate : failGate)('platform-dst-top-layer');
					const user = userEvent.setup();
					renderColumnPicker(
						generateBunchOfItems(6),
						['matt', 'john'],
						undefined,
						grouped ? jest.fn() : undefined,
						true,
					);
					await user.click(screen.getByRole('button', { name: 'Configure columns' }));
					const input = await screen.findByRole('combobox');
					await waitFor(() => expect(input).toHaveFocus());
					await user.tab();
					const firstHandle = screen.getByRole('button', { name: 'Reorder Matt' });
					expect(firstHandle).toHaveFocus();
					await user.tab();
					expect(screen.getByRole('button', { name: 'Reorder John' })).toHaveFocus();
					await user.tab({ shift: true });
					expect(firstHandle).toHaveFocus();
					await user.tab({ shift: true });
					expect(input).toHaveFocus();
					await user.tab();
					await user.keyboard('{Enter}');
					expect(await screen.findByRole('menuitem', { name: 'Move up' })).toBeVisible();
					await user.keyboard('{Escape}');
					expect(screen.queryByRole('menuitem')).not.toBeInTheDocument();
					expect(firstHandle).toHaveFocus();
					await user.keyboard('{Escape}');
					expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
					expect(mockOnChange).not.toHaveBeenCalled();
				},
			);

			it('closes the move menu when only its own column remains selected', async () => {
				const user = userEvent.setup();
				const picker = (keys: string[]) => (
					<DatasourceExperienceIdProvider>
						<IntlProvider locale="en">
							<ColumnPicker
								columns={columns}
								selectedColumnKeys={keys}
								onSelectedColumnKeysChange={mockOnChange}
								isColumnReorderEnabled
							/>
						</IntlProvider>
					</DatasourceExperienceIdProvider>
				);
				const { rerender } = render(picker(['matt', 'tom']));
				await user.click(screen.getByTestId('column-picker-trigger-button'));
				await user.click(await screen.findByRole('button', { name: 'Reorder Matt' }));
				expect(screen.getByRole('menuitem', { name: 'Move down' })).toBeVisible();

				rerender(picker(['matt']));
				expect(screen.queryByRole('menuitem')).not.toBeInTheDocument();
				rerender(picker(['matt', 'tom']));
				expect(screen.getByRole('button', { name: 'Reorder Matt' })).toBeEnabled();
				expect(screen.queryByRole('menuitem')).not.toBeInTheDocument();
				expect(mockOnChange).not.toHaveBeenCalled();
			});

			const renderControlledPicker = (
				initialKeys: string[],
				grouped: boolean,
				extraFields: DatasourceResponseSchemaProperty[] = [],
			) => {
				const reference = {
					key: 'os',
					title: 'Operating system',
					type: 'string',
					nestedPropertiesAvailable: true,
				} as const;
				const children = ['Version', 'Manufacturer'].map((title) => ({
					key: 'os::' + title,
					parentKey: 'os',
					title,
					type: 'string' as const,
				}));
				const fields = [...columns, reference, ...children, ...extraFields];
				const onExpandReference = grouped ? jest.fn().mockResolvedValue(undefined) : undefined;
				const ControlledPicker = () => {
					const [keys, setKeys] = useState(initialKeys);
					return (
						<ColumnPicker
							columns={fields}
							selectedColumnKeys={keys}
							onSelectedColumnKeysChange={(next) => {
								mockOnChange(next);
								setKeys(next);
							}}
							onExpandReference={onExpandReference}
							isColumnReorderEnabled
						/>
					);
				};
				render(
					<DatasourceExperienceIdProvider>
						<IntlProvider locale="en">
							<ControlledPicker />
						</IntlProvider>
					</DatasourceExperienceIdProvider>,
				);
			};

			it.each([false, true])(
				'advertises the move shortcut only when another column or group can be moved (grouped: %s)',
				async (grouped) => {
					renderControlledPicker(grouped ? ['os::Version', 'os::Manufacturer'] : ['os'], grouped);
					fireEvent.click(screen.getByRole('button', { name: 'Configure columns' }));
					const row = await screen.findByRole('option', { name: 'Operating system' });
					expect(screen.getByRole('button', { name: 'Reorder Operating system' })).toBeDisabled();
					if (grouped) {
						expect(row).toHaveAttribute('aria-keyshortcuts', 'ArrowRight');
						fireEvent.click(screen.getByTestId('reference-expander-os'));
						await waitFor(() => expect(row).toHaveAttribute('aria-keyshortcuts', 'ArrowLeft'));
					} else {
						expect(row).not.toHaveAttribute('aria-keyshortcuts');
					}
					fireEvent.click(screen.getByRole('option', { name: 'Matt' }));
					expect(screen.getByRole('button', { name: 'Reorder Operating system' })).toBeEnabled();
					expect(screen.getByRole('option', { name: 'Operating system' })).toHaveAttribute(
						'aria-keyshortcuts',
						grouped ? 'Shift+F10 ArrowLeft' : 'Shift+F10',
					);
				},
			);

			const numberedFields = (count: number): DatasourceResponseSchemaProperty[] =>
				Array.from({ length: count }, (_, index) => ({
					key: `field-${index + 1}`,
					title: `Field ${String(index + 1).padStart(3, '0')}`,
					type: 'string',
				}));

			it.each([false, true])(
				'can move directly from first to last and back with 201 selected attributes (grouped: %s)',
				async (grouped) => {
					const fields = numberedFields(SELECT_ITEMS_MAXIMUM_THRESHOLD);
					const otherKeys = fields.map(({ key }) => key);
					const first = grouped ? 'os::Version' : 'os';
					renderControlledPicker([first, ...otherKeys], grouped, fields);
					fireEvent.click(screen.getByTestId('column-picker-trigger-button'));
					fireEvent.click(await screen.findByTestId('column-move-os'));
					fireEvent.click(screen.getByRole('menuitem', { name: 'Move to bottom' }));

					expect(mockOnChange).toHaveBeenLastCalledWith([...otherKeys, first]);
					expect(screen.getByTestId('column-move-os')).toHaveFocus();
					expect(screen.getAllByTestId('column-picker-drag-handle')).toHaveLength(201);
					expect(screen.queryByText('Your search returned too many results.')).toBeNull();
					fireEvent.click(screen.getByTestId('column-move-os'));
					fireEvent.click(screen.getByRole('menuitem', { name: 'Move to top' }));
					expect(mockOnChange).toHaveBeenLastCalledWith([first, ...otherKeys]);
					expect(screen.getByTestId('column-move-os')).toHaveFocus();
				},
			);

			it.each([0, 1, SELECT_ITEMS_MAXIMUM_THRESHOLD + 1])(
				'limits only the available rows with %i unchecked nested siblings',
				async (siblingCount) => {
					const grouped = siblingCount > 0;
					const reference = {
						key: 'os',
						title: 'Operating system',
						type: 'string',
						nestedPropertiesAvailable: true,
					} as const;
					const nestedFields = [
						...numberedFields(siblingCount).map((field) => ({
							...field,
							key: `os::${field.key}`,
							title: `Nested ${field.title}`,
							parentKey: 'os',
						})),
						{ key: 'os::Version', title: 'Version', parentKey: 'os', type: 'string' as const },
					];
					const { openPopUpMenu } = renderColumnPicker(
						[
							reference,
							...(grouped ? nestedFields : []),
							...numberedFields(SELECT_ITEMS_MAXIMUM_THRESHOLD + 1),
						],
						[grouped ? 'os::Version' : 'os'],
						undefined,
						grouped ? jest.fn().mockResolvedValue(undefined) : undefined,
						true,
					);
					openPopUpMenu();
					await screen.findByTestId('column-move-os');
					if (grouped) {
						await act(async () => {
							fireEvent.click(screen.getByTestId('reference-expander-os'));
						});
						expect(screen.getByText('Version').closest('[role="option"]')).toHaveAttribute(
							'aria-selected',
							'true',
						);
					}
					expect(screen.queryAllByText(/^Nested Field \d+$/)).toHaveLength(
						Math.min(siblingCount, SELECT_ITEMS_MAXIMUM_THRESHOLD),
					);
					expect(screen.queryAllByText(/^Field \d+$/)).toHaveLength(
						Math.max(0, SELECT_ITEMS_MAXIMUM_THRESHOLD - siblingCount),
					);
					expect(screen.getByText('Your search returned too many results.')).toBeVisible();
				},
			);

			it.each([false, true])(
				'keeps keyboard focus on the moved handle for consecutive commands (grouped: %s)',
				async (grouped) => {
					const user = userEvent.setup();
					const member = grouped ? 'os::Version' : 'os';
					renderControlledPicker([member, 'matt', 'bob'], grouped);
					await user.click(screen.getByRole('button', { name: 'Configure columns' }));
					const input = await screen.findByRole('combobox');
					await waitFor(() => expect(input).toHaveFocus());
					await user.tab();

					for (const expectedOrder of [
						['matt', member, 'bob'],
						['matt', 'bob', member],
					]) {
						expect(screen.getByRole('button', { name: 'Reorder Operating system' })).toHaveFocus();
						await user.keyboard('{Enter}');
						const moveDown = await screen.findByRole('menuitem', { name: 'Move down' });
						for (let step = 0; step < 4 && document.activeElement !== moveDown; step++) {
							await user.keyboard('{ArrowDown}');
						}
						expect(moveDown).toHaveFocus();
						await user.keyboard('{Enter}');
						expect(mockOnChange).toHaveBeenLastCalledWith(expectedOrder);
						await waitFor(() =>
							expect(
								screen.getByRole('button', { name: 'Reorder Operating system' }),
							).toHaveFocus(),
						);
					}
				},
			);

			it.each(['search shortcut', 'handle activation'])(
				'restores focus to the invoker after a move from %s while search has focus',
				async (origin) => {
					const user = userEvent.setup();
					renderControlledPicker(['os', 'matt', 'bob'], false);
					await user.click(screen.getByRole('button', { name: 'Configure columns' }));
					const input = await screen.findByRole('combobox');
					await waitFor(() => expect(input).toHaveFocus());
					const handleName = 'Reorder Operating system';
					if (origin === 'search shortcut') {
						await user.keyboard('{ArrowDown}{Shift>}{F10}{/Shift}');
					} else {
						// A screen reader can activate a button without moving DOM focus onto it.
						fireEvent.click(screen.getByRole('button', { name: handleName }));
					}
					await user.click(await screen.findByRole('menuitem', { name: 'Move down' }));
					expect(mockOnChange).toHaveBeenCalledTimes(1);
					await waitFor(() =>
						expect(
							origin === 'search shortcut'
								? input
								: screen.getByRole('button', { name: handleName }),
						).toHaveFocus(),
					);
				},
			);

			const osVersion = 'os::Version';
			const osManufacturer = 'os::Manufacturer';
			const group = [osVersion, osManufacturer];
			const groupFirst = [osVersion, 'matt', osManufacturer, 'bob'];
			const groupThird = ['matt', 'tom', osVersion, 'bob', osManufacturer];
			it.each([
				['Move to top', groupThird, [...group, 'matt', 'tom', 'bob'], 3, 1],
				['Move up', groupThird, ['matt', ...group, 'tom', 'bob'], 3, 2],
				['Move down', groupFirst, ['matt', ...group, 'bob'], 1, 2],
				['Move to bottom', groupFirst, ['matt', 'bob', ...group], 1, 3],
			] as const)(
				'%s moves an unchecked reference with its interleaved selected children together',
				async (action, initialOrder, finalOrder, from, to) => {
					const user = userEvent.setup();
					renderControlledPicker(initialOrder, true);
					await user.click(screen.getByRole('button', { name: 'Configure columns' }));
					await user.click(await screen.findByRole('button', { name: 'Reorder Operating system' }));
					if (from === 1) {
						expect(screen.getByRole('menuitem', { name: 'Move to top' })).toBeDisabled();
						expect(screen.getByRole('menuitem', { name: 'Move up' })).toBeDisabled();
					}
					await user.click(screen.getByRole('menuitem', { name: action }));
					expect(mockOnChange).toHaveBeenLastCalledWith(finalOrder);
					expect(
						await screen.findByText(
							`Operating system moved from position ${from} to position ${to} of ${finalOrder.length - 1}.`,
						),
					).toHaveAttribute('role', 'status');
				},
			);

			it('restores the row move action after dismissing a filtered flat picker', async () => {
				failGate('platform-dst-top-layer');
				passGate('platform_dst_select_popup_return_focus');
				const user = userEvent.setup();
				const extra = ['First', 'Second', 'Third'].map((title) => ({
					key: title,
					title,
					type: 'string' as const,
				}));
				renderColumnPicker([...columns, ...extra], ['matt', 'tom'], undefined, undefined, true);
				const trigger = screen.getByRole('button', { name: 'Configure columns' });

				await user.click(trigger);
				await user.type(screen.getByRole('combobox'), 'Tom');
				expect(screen.getByRole('button', { name: 'Reorder Tom' })).toBeDisabled();
				await user.keyboard('{Escape}');
				expect(screen.queryByRole('combobox')).not.toBeInTheDocument();

				await user.click(trigger);
				expect(screen.getByRole('combobox')).toHaveValue('');
				await user.click(screen.getByRole('button', { name: 'Reorder Tom' }));
				expect(await screen.findByRole('menuitem', { name: 'Move up' })).toBeEnabled();
				expect(mockOnChange).not.toHaveBeenCalled();
			});

			it('disables the last position commands and blocks reordering while searching', async () => {
				const user = userEvent.setup();
				const extra = ['a', 'b', 'c'].map((key) => ({ key, title: key, type: 'string' as const }));
				renderColumnPicker(
					[...columns, ...extra],
					['tom', 'bob'],
					undefined,
					undefined,
					true,
				).openPopUpMenu();
				await user.click(await screen.findByTestId('column-move-bob'));
				expect(screen.getByRole('menuitem', { name: 'Move down' })).toBeDisabled();
				expect(screen.getByRole('menuitem', { name: 'Move to bottom' })).toBeDisabled();
				await user.keyboard('{Escape}');
				await user.type(screen.getByRole('combobox'), 'Bob');
				expect(screen.getByTestId('column-move-bob')).toBeDisabled();
				expect(screen.queryByRole('menuitem')).not.toBeInTheDocument();
				expect(mockOnChange).not.toHaveBeenCalled();
			});

			it.each([false, true])(
				'returns focus to the same attribute when loading a column displaces its open menu (grouped: %s)',
				async (grouped) => {
					const user = userEvent.setup();
					const picker = (fields: DatasourceResponseSchemaProperty[]) => (
						<DatasourceExperienceIdProvider>
							<IntlProvider locale="en">
								<ColumnPicker
									columns={fields}
									selectedColumnKeys={['matt', 'tom', 'bob']}
									onSelectedColumnKeysChange={mockOnChange}
									isColumnReorderEnabled
									onExpandReference={grouped ? jest.fn() : undefined}
								/>
							</IntlProvider>
						</DatasourceExperienceIdProvider>
					);
					const { rerender } = render(picker(columns.slice(1)));
					await user.click(screen.getByRole('button', { name: 'Configure columns' }));
					await user.click(await screen.findByRole('button', { name: 'Reorder Bob' }));
					expect(await screen.findByRole('menuitem', { name: 'Move up' })).toBeVisible();

					rerender(picker(columns));
					expect(screen.queryByRole('menuitem')).not.toBeInTheDocument();
					expect(screen.getByRole('button', { name: 'Reorder Bob' })).toHaveFocus();
					expect(mockOnChange).not.toHaveBeenCalled();
				},
			);

			it.each([false, true])(
				'keeps the move menu closed when its selected row disappears and returns (nested %s)',
				async (nested) => {
					const user = userEvent.setup();
					const onExpandReference = nested ? jest.fn() : undefined;
					const picker = (selectedColumnKeys: string[]) => (
						<DatasourceExperienceIdProvider>
							<IntlProvider locale="en">
								<ColumnPicker
									columns={columns}
									selectedColumnKeys={selectedColumnKeys}
									onSelectedColumnKeysChange={mockOnChange}
									isColumnReorderEnabled
									onExpandReference={onExpandReference}
								/>
							</IntlProvider>
						</DatasourceExperienceIdProvider>
					);
					const { rerender } = render(picker(['tom', 'bob']));
					await user.click(screen.getByTestId('column-picker-trigger-button'));
					await user.click(await screen.findByTestId('column-move-bob'));
					expect(await screen.findByRole('menuitem', { name: 'Move up' })).toBeVisible();

					rerender(picker(['tom']));
					expect(screen.queryByRole('menuitem')).not.toBeInTheDocument();
					expect(screen.queryByTestId('column-move-bob')).not.toBeInTheDocument();
					expect(screen.getByRole('combobox')).toHaveFocus();

					rerender(picker(['tom', 'bob']));
					const handle = await screen.findByTestId('column-move-bob');
					expect(screen.queryByRole('menuitem')).not.toBeInTheDocument();
					expect(handle).toHaveAttribute('aria-expanded', 'false');
					await user.click(handle);
					expect(await screen.findByRole('menuitem', { name: 'Move up' })).toBeVisible();
					expect(mockOnChange).not.toHaveBeenCalled();
				},
			);

			it.each([true, false])(
				'opens from the focused option with Shift+F10 and Escape returns to the picker (top layer %s)',
				async (topLayer) => {
					(topLayer ? passGate : failGate)('platform-dst-top-layer');
					const user = userEvent.setup();
					renderColumnPicker(
						columns,
						['matt', 'tom', 'bob'],
						undefined,
						undefined,
						true,
					).openPopUpMenu();
					const search = await screen.findByRole('combobox');
					await user.keyboard('{ArrowDown}{Shift>}{F10}{/Shift}');
					expect(await screen.findByRole('menuitem', { name: 'Move up' })).toBeVisible();
					await user.keyboard('{Escape}');
					expect(screen.queryByRole('menuitem')).not.toBeInTheDocument();
					expect(search).toHaveFocus();
					expect(mockOnChange).not.toHaveBeenCalled();
				},
			);
		});
		it('should show drag handles on selected options and a separator before unselected options when astral_assets_macro_table_ui_coloumn_reorder is enabled', async () => {
			passGate('astral_assets_macro_table_ui_coloumn_reorder');
			const { openPopUpMenu, findByText } = renderColumnPicker(
				columns,
				['tom'],
				undefined,
				undefined,
				true,
			);

			await act(async () => {
				openPopUpMenu();
			});

			const mattOption = (await findByText('Matt')).closest(OPTION_CLASS);
			const tomOption = screen.getByText('Tom').closest(OPTION_CLASS);
			invariant(mattOption && tomOption);
			const dragHandles = screen.getAllByTestId('column-picker-drag-handle');
			const separator = screen.getByTestId('column-picker-selected-options-separator');

			const reorderHint = screen.getByTestId('column-picker-reorder-hint');

			expect(reorderHint).toHaveTextContent('Drag attributes to change their display order');
			expect(reorderHint.compareDocumentPosition(tomOption)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
			expect(dragHandles).toHaveLength(1);
			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(dragHandles[0].parentElement).toContainElement(tomOption as HTMLElement);
			expect(tomOption.compareDocumentPosition(separator)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
			expect(separator.compareDocumentPosition(mattOption)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
		});

		it('should not change the selection when the drag handle is clicked', async () => {
			passGate('astral_assets_macro_table_ui_coloumn_reorder');
			mockOnChange.mockClear();
			const { openPopUpMenu } = renderColumnPicker(
				columns,
				['tom', 'bob'],
				undefined,
				undefined,
				true,
			);

			await act(async () => {
				openPopUpMenu();
			});

			const [dragHandle] = await screen.findAllByTestId('column-picker-drag-handle');

			await act(async () => {
				// @ts-expect-error - TS2345 - Value may be undefined.
				fireEvent.mouseDown(dragHandle);
				// @ts-expect-error - TS2345 - Value may be undefined.
				fireEvent.click(dragHandle);
			});

			expect(mockOnChange).not.toHaveBeenCalled();
		});

		it('should move an unchecked option below the separator and keep all selected options above it when astral_assets_macro_table_ui_coloumn_reorder is enabled', async () => {
			passGate('astral_assets_macro_table_ui_coloumn_reorder');
			const fiveColumns: DatasourceResponseSchemaProperty[] = [
				{ key: 'a', type: 'string', title: 'Alpha' },
				{ key: 'b', type: 'string', title: 'Bravo' },
				{ key: 'c', type: 'string', title: 'Charlie' },
				{ key: 'd', type: 'string', title: 'Delta' },
				{ key: 'e', type: 'string', title: 'Echo' },
			];

			const StatefulColumnPicker = () => {
				const [selectedColumnKeys, setSelectedColumnKeys] = useState(['a', 'b', 'c', 'd']);
				return (
					<IntlProvider locale="en">
						<ColumnPicker
							columns={fiveColumns}
							onSelectedColumnKeysChange={setSelectedColumnKeys}
							selectedColumnKeys={selectedColumnKeys}
							isColumnReorderEnabled
						/>
					</IntlProvider>
				);
			};

			render(
				<DatasourceExperienceIdProvider>
					<StatefulColumnPicker />
				</DatasourceExperienceIdProvider>,
			);

			await act(async () => {
				fireEvent.click(screen.getByTestId('column-picker-trigger-button'));
			});

			const bravoOption = (await screen.findByText('Bravo')).closest(OPTION_CLASS);
			invariant(bravoOption);

			await act(async () => {
				fireEvent.click(bravoOption);
			});

			const expectedOrder = [
				screen.getByText('Alpha'),
				screen.getByText('Charlie'),
				screen.getByText('Delta'),
				screen.getByTestId('column-picker-selected-options-separator'),
				screen.getByText('Bravo'),
				screen.getByText('Echo'),
			];

			expectedOrder.slice(1).forEach((element, index) => {
				// @ts-expect-error - TS2532 - Value may be undefined.
				expect(expectedOrder[index].compareDocumentPosition(element)).toBe(
					Node.DOCUMENT_POSITION_FOLLOWING,
				);
			});
		});

		describe('dragging selected options', () => {
			const originalElementsFromPoint = document.elementsFromPoint;

			afterEach(() => {
				document.elementsFromPoint = originalElementsFromPoint;
			});

			const dragAndDrop = (dragHandle: HTMLElement, destination: HTMLElement, clientY = 0) => {
				const pointer = { bubbles: true, cancelable: true, clientY };
				const draggableElement = dragHandle.parentElement;
				invariant(draggableElement);
				// The drag only starts when the pointer is over the drag handle
				document.elementsFromPoint = jest.fn(() => [dragHandle]);

				fireEvent.dragStart(draggableElement);
				act(() => {
					// @ts-ignore
					requestAnimationFrame.step();
				});
				fireEvent(destination, new MouseEvent('dragenter', pointer));
				fireEvent(destination, new MouseEvent('dragover', pointer));
				act(() => {
					// @ts-ignore
					requestAnimationFrame.step();
				});
				fireEvent(destination, new MouseEvent('drop', pointer));
				fireEvent.dragEnd(destination);
			};

			const getDragHandleFor = (title: string) => {
				const dragHandle = screen
					.getAllByTestId('column-picker-drag-handle')
					.find((handle) => handle.parentElement?.textContent?.includes(title));
				invariant(dragHandle);
				return dragHandle;
			};

			const getOptionContainerFor = (title: string) => {
				const option = screen.getByText(title).closest(OPTION_CLASS);
				invariant(option?.parentElement);
				return option.parentElement;
			};

			const renderAndOpen = async (selectedColumnKeys: string[]) => {
				passGate('astral_assets_macro_table_ui_coloumn_reorder');
				mockOnChange.mockClear();
				const result = renderColumnPicker(columns, selectedColumnKeys, undefined, undefined, true);
				await act(async () => {
					result.openPopUpMenu();
				});
				await screen.findByText('Matt');
				return result;
			};

			it('should reorder selected options when dropped on another selected option', async () => {
				await renderAndOpen(['matt', 'tom', 'bob']);

				dragAndDrop(getDragHandleFor('Bob'), getOptionContainerFor('Matt'));

				expect(mockOnChange).toHaveBeenCalledTimes(1);
				expect(mockOnChange).toHaveBeenCalledWith(['bob', 'matt', 'tom']);
			});

			it.each(['filtered', 'untitled'])(
				'keeps a selected child draggable when its parent is %s',
				async (parentState) => {
					passGate('astral_assets_macro_table_ui_coloumn_reorder');
					const parent = {
						key: 'parent-id',
						title: parentState === 'untitled' ? '' : 'Operating system',
						type: 'objectReference',
						nestedPropertiesAvailable: true,
					} as const;
					const child = {
						key: 'field-id',
						parentKey: parent.key,
						title: 'Version',
						type: 'string',
					} as const;
					const { openPopUpMenu } = renderColumnPicker(
						[...columns, parent, child],
						['bob', child.key],
						(column) => parentState !== 'filtered' || column.key !== parent.key,
						jest.fn().mockResolvedValue(undefined),
						true,
					);
					openPopUpMenu();
					await screen.findByRole('option', { name: 'Version' });
					expect(screen.queryByTestId('reference-expander-parent-id')).not.toBeInTheDocument();
					dragAndDrop(getDragHandleFor('Version'), getOptionContainerFor('Bob'));
					expect(mockOnChange).toHaveBeenLastCalledWith([child.key, 'bob']);
				},
			);

			it('keeps interleaved columns in their saved order until the user drags the reference group', async () => {
				passGate('astral_assets_macro_table_ui_coloumn_reorder');
				mockOnChange.mockClear();
				const reference = {
					key: 'trainer',
					title: 'Trainer',
					type: 'objectReference',
					nestedPropertiesAvailable: true,
				} as const;
				const child = {
					key: 'trainer::name',
					title: 'Name',
					type: 'string',
					parentKey: reference.key,
				} as const;
				const { openPopUpMenu } = renderColumnPicker(
					[...columns, reference, child, { ...child, key: 'trainer::age', title: 'Age' }],
					['tom', child.key, 'bob', 'trainer::age'],
					undefined,
					jest.fn().mockResolvedValue(undefined),
					true,
				);
				openPopUpMenu();
				await screen.findByTestId('reference-expander-trainer');
				await userEvent.keyboard('{Escape}');
				await waitFor(() => {
					expect(screen.queryByTestId('reference-expander-trainer')).not.toBeInTheDocument();
				});
				openPopUpMenu();
				fireEvent.click(await screen.findByTestId('reference-expander-trainer'));
				expect(screen.getByText('Trainer').closest('[role="option"]')).toHaveAttribute(
					'aria-selected',
					'false',
				);
				expect(screen.getAllByTestId('column-picker-drag-handle')).toHaveLength(3);
				const separator = screen.getByTestId('column-picker-selected-options-separator');
				for (const title of ['Name', 'Age']) {
					const childOption = screen.getByRole('option', { name: title });
					expect(childOption).toHaveAttribute('aria-selected', 'true');
					expect(childOption.compareDocumentPosition(separator)).toBe(
						Node.DOCUMENT_POSITION_FOLLOWING,
					);
				}
				expect(screen.getByText('Attributes from linked object type')).toBeInTheDocument();
				expect(mockOnChange).not.toHaveBeenCalled();
				dragAndDrop(getDragHandleFor('Trainer'), getOptionContainerFor('Tom'));
				expect(mockOnChange).toHaveBeenLastCalledWith([child.key, 'trainer::age', 'tom', 'bob']);
				dragAndDrop(getDragHandleFor('Trainer'), separator);
				expect(mockOnChange).toHaveBeenLastCalledWith(['tom', 'bob']);
			});

			it('places a column dropped below a group before the next visible group', async () => {
				passGate('astral_assets_macro_table_ui_coloumn_reorder');
				const parent = {
					key: 'os',
					title: 'Operating system',
					type: 'objectReference',
					nestedPropertiesAvailable: true,
				} as const;
				const version = {
					key: 'version',
					parentKey: parent.key,
					title: 'Version',
					type: 'string',
				} as const;
				const manufacturer = { ...version, key: 'manufacturer', title: 'Manufacturer' };
				const { openPopUpMenu } = renderColumnPicker(
					[...columns, parent, version, manufacturer],
					[version.key, 'tom', manufacturer.key, 'matt'],
					undefined,
					jest.fn().mockResolvedValue(undefined),
					true,
				);
				openPopUpMenu();
				await screen.findByTestId('reference-expander-os');
				const destination = getDragHandleFor('Operating system').parentElement;
				invariant(destination);
				jest.spyOn(destination, 'getBoundingClientRect').mockReturnValue({
					...destination.getBoundingClientRect(),
					top: 0,
					bottom: 20,
				});
				dragAndDrop(getDragHandleFor('Matt'), destination, 19);
				expect(mockOnChange).toHaveBeenLastCalledWith([
					version.key,
					'matt',
					'tom',
					manufacturer.key,
				]);
			});

			it.each(['unloaded', 'direct', 'nested'])(
				'uses the API parent when dragging a group with a saved %s field',
				async (state) => {
					passGate('astral_assets_macro_table_ui_coloumn_reorder');
					const parent = {
						key: 'trainer',
						title: 'Trainer',
						type: 'objectReference',
						nestedPropertiesAvailable: true,
					} as const;
					const knownChild = {
						key: 'opaque-id',
						parentKey: parent.key,
						title: 'Age',
						type: 'string',
					} as const;
					const saved = {
						key: 'trainer::pending',
						title: 'Saved field',
						type: 'string',
						parentKey: state === 'nested' ? parent.key : undefined,
					} as const;
					const savedSchema = state === 'unloaded' ? [] : [saved];
					const { openPopUpMenu } = renderColumnPicker(
						[...columns, parent, knownChild, ...savedSchema],
						[parent.key, saved.key, 'bob', knownChild.key],
						undefined,
						jest.fn().mockResolvedValue(undefined),
						true,
					);
					openPopUpMenu();
					const separator = await screen.findByTestId('column-picker-selected-options-separator');
					dragAndDrop(getDragHandleFor('Trainer'), separator);
					expect(mockOnChange).toHaveBeenCalledWith(
						state === 'nested' ? ['bob'] : [saved.key, 'bob'],
					);
				},
			);

			it.each([true, false])(
				'inserts a reference before the first confirmed child (child schema loaded: %s)',
				async (hasChildSchema) => {
					passGate('astral_assets_macro_table_ui_coloumn_reorder');
					const parent = {
						key: 'trainer',
						title: 'Trainer',
						type: 'objectReference',
						nestedPropertiesAvailable: true,
					} as const;
					const child = {
						key: 'trainer::name',
						title: 'Name',
						parentKey: parent.key,
						type: 'string',
					} as const;
					const selected = ['tom', child.key, 'bob', 'trainer::age'];
					const { openPopUpMenu } = renderColumnPicker(
						[...columns, parent, ...(hasChildSchema ? [child] : [])],
						selected,
						undefined,
						jest.fn().mockResolvedValue(undefined),
						true,
					);
					openPopUpMenu();
					fireEvent.click(await screen.findByRole('option', { name: 'Trainer' }));
					expect(mockOnChange).toHaveBeenLastCalledWith(
						hasChildSchema
							? ['tom', parent.key, child.key, 'bob', 'trainer::age']
							: [...selected, parent.key],
					);
				},
			);

			it('preserves saved nested keys while checking a column before its reference details load', async () => {
				passGate('astral_assets_macro_table_ui_coloumn_reorder');
				const { openPopUpMenu } = renderColumnPicker(
					columns,
					['tom', 'trainer.name'],
					undefined,
					jest.fn().mockResolvedValue(undefined),
					true,
				);
				openPopUpMenu();
				fireEvent.click(await screen.findByRole('option', { name: 'Matt' }));
				expect(mockOnChange).toHaveBeenLastCalledWith(['tom', 'trainer.name', 'matt']);
			});

			it('should unselect an option when dropped below the separator', async () => {
				await renderAndOpen(['tom', 'bob']);

				dragAndDrop(getDragHandleFor('Tom'), getOptionContainerFor('Matt'));

				expect(mockOnChange).toHaveBeenCalledTimes(1);
				expect(mockOnChange).toHaveBeenCalledWith(['bob']);
			});

			it('should unselect an option when dropped on the separator', async () => {
				await renderAndOpen(['tom', 'bob']);

				dragAndDrop(
					getDragHandleFor('Bob'),
					screen.getByTestId('column-picker-selected-options-separator'),
				);

				expect(mockOnChange).toHaveBeenCalledWith(['tom']);
			});

			it('should not unselect the last selected option when dropped below the separator', async () => {
				await renderAndOpen(['tom']);

				dragAndDrop(getDragHandleFor('Tom'), getOptionContainerFor('Matt'));

				expect(mockOnChange).not.toHaveBeenCalled();
			});

			it('should sort unselected options alphabetically below the separator', async () => {
				await renderAndOpen(['tom']);

				const expectedOrder = [
					screen.getByText('Tom'),
					screen.getByTestId('column-picker-selected-options-separator'),
					screen.getByText('Bob'),
					screen.getByText('Matt'),
				];

				expectedOrder.slice(1).forEach((element, index) => {
					// @ts-expect-error - TS2532 - Value may be undefined.
					expect(expectedOrder[index].compareDocumentPosition(element)).toBe(
						Node.DOCUMENT_POSITION_FOLLOWING,
					);
				});
			});

			describe('with two mounted pickers sharing column keys', () => {
				const firstOnChange = jest.fn();
				const secondOnChange = jest.fn();

				const renderTwoPickersAndOpenFirst = async (selectedColumnKeys: string[]) => {
					passGate('astral_assets_macro_table_ui_coloumn_reorder');
					render(
						<DatasourceExperienceIdProvider>
							<IntlProvider locale="en">
								<ColumnPicker
									columns={columns}
									onSelectedColumnKeysChange={firstOnChange}
									selectedColumnKeys={selectedColumnKeys}
									isColumnReorderEnabled
								/>
								<ColumnPicker
									columns={columns}
									onSelectedColumnKeysChange={secondOnChange}
									selectedColumnKeys={selectedColumnKeys}
									isColumnReorderEnabled
								/>
							</IntlProvider>
						</DatasourceExperienceIdProvider>,
					);

					const [firstTrigger] = screen.getAllByTestId('column-picker-trigger-button');
					await act(async () => {
						// @ts-expect-error - TS2345 - Value may be undefined.
						fireEvent.click(firstTrigger);
					});
					await screen.findByText('Matt');
				};

				beforeEach(() => {
					firstOnChange.mockClear();
					secondOnChange.mockClear();
				});

				it('should only unselect in the open picker when dropped below the separator', async () => {
					await renderTwoPickersAndOpenFirst(['tom', 'bob']);

					dragAndDrop(getDragHandleFor('Tom'), getOptionContainerFor('Matt'));

					expect(firstOnChange).toHaveBeenCalledTimes(1);
					expect(firstOnChange).toHaveBeenCalledWith(['bob']);
					expect(secondOnChange).not.toHaveBeenCalled();
				});

				it('should only reorder in the open picker when dropped on another selected option', async () => {
					await renderTwoPickersAndOpenFirst(['matt', 'tom', 'bob']);

					dragAndDrop(getDragHandleFor('Bob'), getOptionContainerFor('Matt'));

					expect(firstOnChange).toHaveBeenCalledTimes(1);
					expect(firstOnChange).toHaveBeenCalledWith(['bob', 'matt', 'tom']);
					expect(secondOnChange).not.toHaveBeenCalled();
				});
			});

			it('should keep the user order of selected options when another option is checked', async () => {
				await renderAndOpen(['bob', 'tom']);

				const mattOption = screen.getByText('Matt').closest(OPTION_CLASS);
				invariant(mattOption);

				await act(async () => {
					fireEvent.click(mattOption);
				});

				expect(mockOnChange).toHaveBeenCalledWith(['bob', 'tom', 'matt']);
			});
		});

		it('should not show drag handles or a separator when astral_assets_macro_table_ui_coloumn_reorder is disabled', async () => {
			failGate('astral_assets_macro_table_ui_coloumn_reorder');
			const { openPopUpMenu, findByText } = renderColumnPicker(
				columns,
				['tom'],
				undefined,
				undefined,
				true,
			);

			await act(async () => {
				openPopUpMenu();
			});

			await findByText('Matt');
			expect(screen.queryByTestId('column-picker-reorder-hint')).not.toBeInTheDocument();
			expect(screen.queryByTestId('column-picker-drag-handle')).not.toBeInTheDocument();
			expect(
				screen.queryByTestId('column-picker-selected-options-separator'),
			).not.toBeInTheDocument();
		});

		it('should not show drag handles or a separator when column reorder is not enabled for the datasource', async () => {
			const { openPopUpMenu, findByText } = renderColumnPicker(columns, ['tom']);

			await act(async () => {
				openPopUpMenu();
			});

			await findByText('Matt');
			expect(screen.queryByTestId('column-picker-reorder-hint')).not.toBeInTheDocument();
			expect(screen.queryByTestId('column-picker-drag-handle')).not.toBeInTheDocument();
			expect(
				screen.queryByTestId('column-picker-selected-options-separator'),
			).not.toBeInTheDocument();
		});
	});

	it('should capture and report a11y violations', async () => {
		const { container } = renderColumnPicker([], []);
		await expect(container).toBeAccessible();
	});

	describe('Escape', () => {
		const columns: DatasourceResponseSchemaProperty[] = [
			{ key: 'type', type: 'icon', title: 'Type' },
			{ key: 'blah', type: 'string', title: 'Blah' },
		];

		const renderPicker = () => (
			<DatasourceExperienceIdProvider>
				<IntlProvider locale="en">
					<ColumnPicker
						columns={columns}
						onSelectedColumnKeysChange={mockOnChange}
						selectedColumnKeys={['type']}
					/>
				</IntlProvider>
			</DatasourceExperienceIdProvider>
		);

		it.each([
			{ path: 'legacy', setGate: failGate, documentEscapeCount: 0 },
			{ path: 'top-layer', setGate: passGate, documentEscapeCount: 1 },
		])(
			'lets $documentEscapeCount Escape from the open picker reach the document on the $path path',
			async ({ setGate, documentEscapeCount }) => {
				setGate('platform-dst-top-layer');
				const onDocumentKeyDown = jest.fn();
				document.addEventListener('keydown', onDocumentKeyDown);
				try {
					const user = userEvent.setup();
					render(renderPicker());
					await user.click(screen.getByTestId('column-picker-trigger-button'));
					expect(await screen.findByText('Blah')).toBeInTheDocument();

					await user.keyboard('{Escape}');

					expect(
						onDocumentKeyDown.mock.calls.filter(([event]) => event.key === 'Escape'),
					).toHaveLength(documentEscapeCount);
				} finally {
					document.removeEventListener('keydown', onDocumentKeyDown);
				}
			},
		);

		it('closes the open picker first and the modal on the next Escape (top-layer)', async () => {
			passGate('platform-dst-top-layer');
			const user = userEvent.setup();
			const onModalClose = jest.fn();
			render(
				<ModalDialog label="Issues" onClose={onModalClose}>
					{renderPicker()}
				</ModalDialog>,
			);
			await user.click(screen.getByTestId('column-picker-trigger-button'));
			expect(await screen.findByText('Blah')).toBeInTheDocument();

			await user.keyboard('{Escape}');

			await waitFor(() => expect(screen.queryByText('Blah')).not.toBeInTheDocument());
			expect(onModalClose).not.toHaveBeenCalled();

			await user.keyboard('{Escape}');

			expect(onModalClose).toHaveBeenCalledTimes(1);
		});
	});
});
