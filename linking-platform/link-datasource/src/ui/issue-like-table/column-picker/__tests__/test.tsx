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

	it('lists a selected nested field in table order and keeps its grouped checkbox in sync', async () => {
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

		const name = 'Trainer › Name';
		const expandId = 'reference-expander-trainer:1';
		const fields = [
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
		const selectedRow = screen.getByRole('option', { name });
		const separator = screen.getByTestId('column-picker-selected-options-separator');
		expect(selectedRow).toHaveAttribute('aria-selected', 'true');
		expect(selectedRow.compareDocumentPosition(separator)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
		expect(screen.getByRole('option', { name: 'Name' })).toHaveAttribute('aria-selected', 'true');

		fireEvent.click(screen.getByTestId(expandId));
		expect(screen.queryByRole('option', { name: 'Name' })).not.toBeInTheDocument();
		fireEvent.click(screen.getByRole('option', { name }));
		expect(screen.queryByRole('option', { name })).not.toBeInTheDocument();
		fireEvent.click(screen.getByTestId(expandId));
		expect(screen.getByRole('option', { name: 'Name' })).toHaveAttribute('aria-selected', 'false');
	});

	it('keeps matching nested fields in their respective reference groups when filtering', async () => {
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
			[trainerReferenceColumn, trainerWeightColumn, peopleReferenceColumn, peopleWeightColumn],
			[],
			undefined,
			onExpandReference,
		);

		await act(async () => {
			openPopUpMenu();
		});

		fireEvent.click(screen.getByTestId('reference-expander-trainer:1'));
		fireEvent.click(await screen.findByTestId('reference-expander-people:1'));
		fireEvent.change(screen.getByLabelText('Search for fields'), { target: { value: 'Weight' } });

		await waitFor(() => {
			expect(screen.getAllByText('Attributes from linked object type')).toHaveLength(2);
			expect(screen.getByText('‘Trainer’:')).toBeInTheDocument();
			expect(screen.getByText('‘People’:')).toBeInTheDocument();
		});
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

		const loadingGroup = await screen.findByRole('status', {
			name: 'Loading linked object attributes',
		});
		const label = within(loadingGroup).getByText('Attributes from linked object type', {
			exact: false,
		});
		const skeletons = loadingGroup.lastElementChild;
		invariant(skeletons);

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

	it(`should list only first ${SELECT_ITEMS_MAXIMUM_THRESHOLD} items and explanation at the end`, async () => {
		const columns = generateBunchOfItems(SELECT_ITEMS_MAXIMUM_THRESHOLD + 20);

		const { openPopUpMenu, findByText } = renderColumnPicker(columns, []);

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
				fireEvent.mouseDown(dragHandle);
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

			const dragAndDrop = (dragHandle: HTMLElement, destination: HTMLElement) => {
				const draggableElement = dragHandle.parentElement;
				invariant(draggableElement);
				// The drag only starts when the pointer is over the drag handle
				document.elementsFromPoint = jest.fn(() => [dragHandle]);

				fireEvent.dragStart(draggableElement);
				act(() => {
					// @ts-ignore
					requestAnimationFrame.step();
				});
				fireEvent.dragEnter(destination);
				fireEvent.dragOver(destination);
				act(() => {
					// @ts-ignore
					requestAnimationFrame.step();
				});
				fireEvent.drop(destination);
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

			it('drags a nested column into table order using its saved key while its reference is expanded', async () => {
				passGate('astral_assets_macro_table_ui_coloumn_reorder');
				mockOnChange.mockClear();
				const reference = {
					key: 'trainer',
					title: 'Trainer',
					type: 'objectReference',
					nestedPropertiesAvailable: true,
				} as const;
				const child = {
					key: 'trainer.name',
					title: 'Name',
					type: 'string',
					parentKey: reference.key,
				} as const;
				const { openPopUpMenu } = renderColumnPicker(
					[...columns, reference, child],
					['trainer', child.key, 'tom'],
					undefined,
					jest.fn().mockResolvedValue(undefined),
					true,
				);
				openPopUpMenu();
				fireEvent.click(await screen.findByTestId('reference-expander-trainer'));
				const childOption = await screen.findByRole('option', { name: 'Name' });
				expect(childOption).toHaveAttribute('aria-selected', 'true');
				expect(screen.getAllByTestId('column-picker-drag-handle')).toHaveLength(3);
				const separator = screen.getByTestId('column-picker-selected-options-separator');
				expect(childOption.compareDocumentPosition(separator)).toBe(
					Node.DOCUMENT_POSITION_FOLLOWING,
				);
				expect(screen.getByText('Attributes from linked object type')).toBeInTheDocument();
				dragAndDrop(getDragHandleFor('Trainer › Name'), getOptionContainerFor('Trainer'));
				expect(mockOnChange).toHaveBeenLastCalledWith([child.key, 'trainer', 'tom']);
			});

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
