import React from 'react';

const mockColumnPickerUfoSuccess = jest.fn();

import {
	act,
	findByTestId,
	fireEvent,
	render,
	screen,
	waitFor,
	waitForElementToBeRemoved,
	within,
} from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { defaultRegistry } from 'react-sweet-state';
import invariant from 'tiny-invariant';

import AnalyticsListener from '@atlaskit/analytics-next/AnalyticsListener';
import { useAnalyticsEvents } from '@atlaskit/analytics-next/useAnalyticsEvents';
import { SmartCardProvider } from '@atlaskit/link-provider/smart-card-provider';
import {
	MockIntersectionObserverFactory,
	type MockIntersectionObserverOpts,
} from '@atlaskit/link-test-helpers/intersection-observer';
import { asMock } from '@atlaskit/link-test-helpers/jest/as-mock';
import '@atlaskit/link-test-helpers/jest/to-be-fired-with-analytic-event-once';
import { flushPromises } from '@atlaskit/link-test-helpers/promise/flush-promises';
import type {
	DatasourceDataResponseItem,
	DatasourceResponseSchemaProperty,
	Icon,
} from '@atlaskit/linking-types/datasource';
import { ActionOperationStatus } from '@atlaskit/linking-types/datasource-actions';
import type { Input } from '@atlaskit/pragmatic-drag-and-drop/internal-types';
import type { ConcurrentExperience } from '@atlaskit/ufo/concurrent-experience';
import { skipAutoA11yFile } from '@atlassian/a11y-jest-testing/skip-file-decorator';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { userEvent } from '@atlassian/testing-library/user-event';

import SmartLinkClient from '../../../../examples-helpers/smartLinkCustomClient';
import { DatasourceExperienceIdProvider } from '../../../contexts/datasource-experience-id/datasource-experience-id-provider';
import { Store } from '../../../state';
import { ActionsStore } from '../../../state/actions';
import * as assetsTooltipGate from '../../assets-modal/is-assets-attribute-tooltip-enabled';
import { getColumnMinWidth } from '../get-column-min-width';
import { getOrderedColumns } from '../get-ordered-columns';
import { IssueLikeDataTableView } from '../issue-like-data-table-view';
import { type IssueLikeDataTableViewProps, type TableViewPropsRenderType } from '../types';

let mockUseExecuteAtomicAction = jest.fn();

jest.mock('../../../state/actions/useExecuteAtomicAction', () => {
	return {
		__esModule: true,
		...jest.requireActual('../../../state/actions/useExecuteAtomicAction'),
		useExecuteAtomicAction: () => mockUseExecuteAtomicAction(),
	};
});

function getDefaultInput(overrides: Partial<Input> = {}): Input {
	const defaults: Input = {
		// user input
		altKey: false,
		button: 0,
		buttons: 0,
		ctrlKey: false,
		metaKey: false,
		shiftKey: false,

		// coordinates
		clientX: 0,
		clientY: 0,
		pageX: 0,
		pageY: 0,
	};

	return {
		...defaults,
		...overrides,
	};
}
const mockColumnPickerUfoStart = jest.fn();
const mockTableRenderUfoSuccess = jest.fn();
const mockTableRenderUfoFailure = jest.fn();
const mockInlineEditUfoStart = jest.fn();
const mockInlineEditUfoSuccess = jest.fn();
const mockInlineEditUfoFailure = jest.fn();

jest.mock('@atlaskit/ufo/concurrent-experience', () => ({
	...jest.requireActual('@atlaskit/ufo/concurrent-experience'),
	__esModule: true,
	ConcurrentExperience: jest
		.fn()
		.mockImplementation((experienceId: string): Partial<ConcurrentExperience> => ({
			experienceId: experienceId,
			getInstance: jest.fn().mockImplementation(() => {
				if (experienceId === 'datasource-rendered') {
					return {
						success: mockTableRenderUfoSuccess,
					};
				}
				if (experienceId === 'smart-link-rendered' || experienceId === 'smart-link-authenticated') {
					return {
						success: mockTableRenderUfoSuccess,
						start: mockColumnPickerUfoStart,
						failure: mockTableRenderUfoFailure,
					};
				}
				if (experienceId === 'column-picker-rendered') {
					return {
						start: mockColumnPickerUfoStart,
						addMetadata: mockColumnPickerUfoAddMetadata,
						success: mockColumnPickerUfoSuccess,
					};
				}
				if (experienceId === 'inline-edit-rendered') {
					return {
						success: mockInlineEditUfoSuccess,
						start: mockInlineEditUfoStart,
						failure: mockInlineEditUfoFailure,
					};
				}
			}),
		})),
}));

const mockColumnPickerUfoAddMetadata = jest.fn();

const drag = async (source: HTMLElement, destination: HTMLElement, moveItBy: number = 5) => {
	fireEvent.dragStart(source, getDefaultInput({ clientX: 5 }));
	act(() => {
		// ticking forward an animation frame will complete the lift
		// @ts-ignore
		requestAnimationFrame.step();
	});
	fireEvent.dragEnter(destination);
	fireEvent.dragOver(destination, getDefaultInput({ clientX: 5 + moveItBy }));
	act(() => {
		// ticking forward an animation frame will complete the lift
		// @ts-ignore
		requestAnimationFrame.step();
	});
};

const drop = async (destination: HTMLElement) => {
	fireEvent.drop(destination);
	// dragEnd is important to be called if there are tooltips involved in any tests
	// tooltip watches dragstart event and stops appearing until dragend is called
	fireEvent.dragEnd(destination);
};

const dragAndDrop = async (source: HTMLElement, destination: HTMLElement, moveItBy: number = 5) => {
	await drag(source, destination, moveItBy);
	await drop(destination);
};

// This file exposes one or more accessibility violations. Testing is currently skipped but violations need to
// be fixed in a timely manner or result in escalation. Once all violations have been fixed, you can remove
// the next line and associated import. For more information, see go/afm-a11y-tooling:jest
skipAutoA11yFile();

describe('IssueLikeDataTableView', () => {
	let mockGetEntries: jest.Mock;
	let mockIntersectionObserverOpts: MockIntersectionObserverOpts;
	let mockCallBackFn: jest.Mock;
	let mockGetBoundingClientRect: jest.MockedFunction<
		typeof Element.prototype.getBoundingClientRect
	>;
	const store = defaultRegistry.getStore(Store);
	const actionStore = defaultRegistry.getStore(ActionsStore);

	const setup = (props: Partial<IssueLikeDataTableViewProps>) => {
		const onAnalyticsEvent = jest.fn();
		const onNextPage = jest.fn(() => {});
		const onLoadDatasourceDetails = jest.fn(() => Promise.resolve());
		const onVisibleColumnKeysChange = jest.fn(() => {});
		const onColumnResize = jest.fn(() => {});
		const onWrappedColumnChange = jest.fn(() => {});
		const onWrappedColumnsChange = jest.fn(() => {});
		const smartLinkClient = new SmartLinkClient();

		const renderTable = (overrides?: Partial<IssueLikeDataTableViewProps>) => (
			<AnalyticsListener channel="media" onEvent={onAnalyticsEvent}>
				<DatasourceExperienceIdProvider>
					<IntlProvider locale="en">
						<SmartCardProvider client={smartLinkClient}>
							<IssueLikeDataTableView
								testId="sometable"
								status={'resolved'}
								onNextPage={onNextPage}
								onLoadDatasourceDetails={onLoadDatasourceDetails}
								hasNextPage={false}
								onVisibleColumnKeysChange={onVisibleColumnKeysChange}
								onColumnResize={onColumnResize}
								onWrappedColumnChange={onWrappedColumnChange}
								onWrappedColumnsChange={onWrappedColumnsChange}
								items={[]}
								itemIds={[]}
								columns={[]}
								visibleColumnKeys={['id', 'status', 'priority']}
								{...props}
								{...overrides}
							/>
						</SmartCardProvider>
					</IntlProvider>
				</DatasourceExperienceIdProvider>
			</AnalyticsListener>
		);
		const renderResult = render(renderTable());

		let wasColumnPickerOpenBefore = false;
		const openColumnPicker = async () => {
			const { findByTestId, getByText, baseElement } = renderResult;

			const triggerButton = await findByTestId('column-picker-trigger-button');

			// open popup
			act(() => {
				fireEvent.click(triggerButton);
			});

			if (!wasColumnPickerOpenBefore) {
				expect(getByText('Loading...')).not.toBeNull();
				await waitForElementToBeRemoved(() => getByText('Loading...'));
			}
			wasColumnPickerOpenBefore = true;

			const picker = baseElement.querySelector('#column-picker-popup');
			invariant(picker);
			const allOptions = picker.querySelectorAll('.column-picker-popup__option');
			const selectedOptions = picker.querySelectorAll('.column-picker-popup__option--is-selected');

			const close = () => {
				// close popup
				act(() => {
					fireEvent.click(triggerButton);
				});
			};

			return {
				close,
				picker,
				allOptions,
				selectedOptions,
			};
		};

		const openInlineEdit = async ({
			currentCellText,
			dropdownOptionText,
		}: {
			currentCellText: string;
			dropdownOptionText: string;
		}) => {
			const { findByText } = renderResult;
			const priorityCell = await findByText(currentCellText);

			// open popup
			act(() => {
				fireEvent.click(priorityCell);
			});

			await findByText(dropdownOptionText);
		};

		return {
			...renderResult,
			rerenderTable: (overrides: Partial<IssueLikeDataTableViewProps>) =>
				renderResult.rerender(renderTable(overrides)),
			onAnalyticsEvent,
			onNextPage,
			onLoadDatasourceDetails,
			onVisibleColumnKeysChange,
			onColumnResize,
			onWrappedColumnChange,
			onWrappedColumnsChange,
			openColumnPicker,
			openInlineEdit,
		};
	};

	describe('Assets picker column refresh', () => {
		const column = { key: 'cpu', title: 'CPU', type: 'string' } as const;
		const updated = [{ ...column, title: 'Processor' }];
		let tooltipGate: jest.SpyInstance<boolean>;

		beforeEach(() => {
			tooltipGate = jest.spyOn(assetsTooltipGate, 'isAssetsAttributeTooltipEnabled');
		});

		afterEach(() => tooltipGate.mockRestore());

		it('keeps the flat picker on its existing path when the Assets tooltip gate is on', async () => {
			tooltipGate.mockReturnValue(true);
			const { rerenderTable, openColumnPicker, onLoadDatasourceDetails } = setup({
				columns: [column],
				visibleColumnKeys: ['cpu'],
			});
			const { close } = await openColumnPicker();
			close();

			rerenderTable({ columns: updated });
			await openColumnPicker();
			expect(screen.getByRole('option', { name: 'CPU' })).toBeVisible();
			expect(onLoadDatasourceDetails).toHaveBeenCalledTimes(1);
			expect(tooltipGate).not.toHaveBeenCalled();
		});

		it('uses the current gate value when the Assets picker schema stays the same', async () => {
			tooltipGate.mockReturnValue(false);
			const { rerenderTable } = setup({
				columns: [column],
				visibleColumnKeys: ['cpu'],
				onLoadNestedDatasourceDetails: jest.fn(),
			});
			await userEvent.click(screen.getByRole('button', { name: 'Configure columns' }));
			await screen.findByRole('option', { name: 'CPU' });
			rerenderTable({ columns: updated });
			expect(screen.getByRole('option', { name: 'CPU' })).toBeVisible();

			tooltipGate.mockReturnValue(true);
			rerenderTable({ columns: updated });
			expect(await screen.findByRole('option', { name: 'Processor' })).toBeVisible();

			tooltipGate.mockReturnValue(false);
			rerenderTable({ columns: updated });
			expect(await screen.findByRole('option', { name: 'CPU' })).toBeVisible();
		});
		it('refreshes expanders and removes replaced fields while preserving existing labels and order', async () => {
			tooltipGate.mockReturnValue(false);
			const os = { key: 'os', title: 'OS', type: 'objectReference' } as const;
			const disk = { key: 'disk', title: 'Disk', type: 'string' } as const;
			const vendor = { key: 'vendor', title: 'Vendor', type: 'string' } as const;
			const { rerenderTable } = setup({
				columns: [column, os, disk],
				visibleColumnKeys: ['os', 'cpu'],
				onLoadNestedDatasourceDetails: jest.fn(),
			});
			await userEvent.click(screen.getByRole('button', { name: 'Configure columns' }));
			await screen.findByRole('option', { name: 'Disk' });
			const reference = { ...os, nestedPropertiesAvailable: true };
			rerenderTable({ columns: [vendor, ...updated, reference] });

			expect(screen.getByTestId('reference-expander-os')).toBeVisible();
			expect(screen.queryByRole('option', { name: 'Disk' })).toBeNull();
			expect(screen.queryByRole('option', { name: 'Processor' })).toBeNull();
			const options = screen.getAllByRole('option');
			expect(options).toHaveLength(3);
			expect(options[0]).toHaveTextContent('OS');
			expect(options[1]).toHaveTextContent('CPU');
			expect(options[2]).toHaveTextContent('Vendor');

			rerenderTable({ columns: [vendor, ...updated, os] });
			expect(screen.queryByTestId('reference-expander-os')).toBeNull();
		});
	});

	it('refreshes details for existing column keys without changing picker order', async () => {
		passGate('astral_assets_macro_attribute_tooltips');
		const columns: DatasourceResponseSchemaProperty[] = [
			{ key: 'first', title: 'First', type: 'string' },
			{ key: 'second', title: 'Second', type: 'string' },
		];
		const { rerenderTable } = setup({
			columns,
			visibleColumnKeys: ['second', 'first'],
			onLoadNestedDatasourceDetails: jest.fn(),
		});
		fireEvent.click(screen.getByTestId('column-picker-trigger-button'));
		await screen.findByRole('listbox');
		rerenderTable({
			columns: columns.map((column) => ({
				...column,
				sourceObjectTypes: [{ id: '1', name: 'Source' }],
				assetsAttributeType: 'text',
			})),
		});
		await waitFor(() =>
			expect(screen.getByRole('option', { name: 'First' })).toHaveAccessibleDescription(
				'Location: \u2068Source\u2069 / \u2068First\u2069. Type: Text.',
			),
		);
		expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
			'Second',
			'First',
		]);
	});

	const mockCellBoundingRect = (args: { cellWidth?: number; tableWidth?: number }) => {
		const { cellWidth = 200, tableWidth = 1000 } = args;
		mockGetBoundingClientRect = jest.fn();
		Element.prototype.getBoundingClientRect = mockGetBoundingClientRect;
		mockGetBoundingClientRect.mockImplementation(function () {
			// @ts-ignore
			const thisElement = this as HTMLElement;
			const thisElementTestId = thisElement.getAttribute('data-testid');
			// getBoundingClientRect is used in couple of different places
			// we want to be able to distinguish between them
			// when it is used to measure tale container width we want it
			// to be very narrow to make sure last column is resizable and can has `width` css
			if (thisElementTestId === 'issue-like-table-container') {
				return { width: tableWidth, height: 350 } as DOMRect;
			} else {
				return { width: cellWidth, height: 42 } as DOMRect;
			}
		});
	};

	beforeEach(() => {
		jest.useRealTimers();
		store.storeState.resetState();
		mockGetEntries = jest.fn().mockImplementation(() => [{ isIntersecting: false }]);
		mockCallBackFn = jest.fn(async () => {});
		mockIntersectionObserverOpts = {
			disconnect: jest.fn(),
			getMockEntries: mockGetEntries,
		};
		// Gives us access to a mock IntersectionObserver, which we can
		// use to spoof visibility of a Smart Link.
		window.IntersectionObserver = MockIntersectionObserverFactory(mockIntersectionObserverOpts);
		mockCellBoundingRect({ cellWidth: 600, tableWidth: 100 });
		mockUseExecuteAtomicAction.mockClear();
		mockInlineEditUfoStart.mockClear();
		mockInlineEditUfoSuccess.mockClear();
		mockInlineEditUfoFailure.mockClear();
	});

	afterEach(() => {
		asMock(Element.prototype.getBoundingClientRect).mockRestore();
	});

	const getSimpleItems = (amount: number = 3): DatasourceDataResponseItem[] =>
		Array(amount)
			.fill(null)
			.map<DatasourceDataResponseItem>((_, i) => ({
				id: {
					data: `id${i}`,
				},
			}));

	const getComplexItems = (): DatasourceDataResponseItem[] => [
		{
			ari: {
				data: 'ari/blah',
			},
			id: {
				data: 'id0',
			},
			someKey: {
				data: 'someData',
			},
			someOtherKey: {
				data: 'someOtherValue',
			},
		},
	];

	const getFalsyItems = (): DatasourceDataResponseItem[] => [
		{
			ari: {
				data: 'ari/blah',
			},
			someNumericKey: {
				data: 0,
			},
			someBooleanKey: {
				data: false,
			},
		},
	];

	const getSimpleColumns = (): DatasourceResponseSchemaProperty[] => [
		{
			key: 'id',
			title: 'ID',
			type: 'string',
		},
	];

	const getComplexColumns = (): DatasourceResponseSchemaProperty[] => [
		{
			key: 'id',
			title: 'Some Id',
			type: 'string',
		},
		{
			key: 'someKey',
			title: 'Some key',
			type: 'string',
		},
		{
			key: 'someOtherKey',
			title: 'Some Other key',
			type: 'string',
		},
	];

	const getFalsyColumns = (): DatasourceResponseSchemaProperty[] => [
		{
			key: 'someNumericKey',
			title: 'numeric key',
			type: 'number',
		},
		{
			key: 'someBooleanKey',
			title: 'boolean key',
			type: 'boolean',
		},
	];

	const getExampleColumns = (): DatasourceResponseSchemaProperty[] => [
		{
			key: 'key',
			title: 'Key',
			type: 'link',
		},
		{
			key: 'type',
			type: 'icon',
			title: 'Type',
		},
		{
			key: 'summary',
			title: 'Summary',
			type: 'link',
		},
		{
			key: 'description',
			title: 'Description',
			type: 'richtext',
		},
		{
			key: 'assignee',
			title: 'Assignee',
			type: 'user',
		},
		{
			key: 'priority',
			title: 'Priority',
			type: 'icon',
		},
		{
			key: 'labels',
			title: 'Labels',
			type: 'tag',
			isList: true,
		},
		{
			key: 'status',
			title: 'Status for each issue',
			type: 'status',
		},
		{
			key: 'created',
			title: 'Date of Creation for each issue',
			type: 'date',
		},
	];

	async function assertColumnTitles(onColumnChange?: () => void) {
		const items = getComplexItems();
		const columns = getComplexColumns();

		const { getByTestId } = setup({
			itemIds: items.map((item) => `${item.ari?.data}`),
			items,
			columns,
			visibleColumnKeys: ['id', 'someOtherKey'],
			onVisibleColumnKeysChange: onColumnChange,
		});

		expect(getByTestId('id-column-heading')).toHaveTextContent('Some Id');
		expect(getByTestId('someOtherKey-column-heading')).toHaveTextContent('Some Other key');
	}

	describe('common logic between read only implementation and inline editable cell', () => {
		const setupItemIds = (items: DatasourceDataResponseItem[]) =>
			store.actions.onAddItems(items, 'jira', 'work-item');

		it('should capture and report a11y violations', async () => {
			const {
				onColumnsChange: onColumnsChange1,
				columns: columns1,
				onNextPage: onNextPage1,
				items: items1,
				itemIds: itemIds1,
				visibleColumnKeys,
			} = makeDragAndDropTableProps();
			const {
				onColumnsChange: onColumnsChange2,
				columns: columns2,
				onNextPage: onNextPage2,
				items: items2,
				itemIds: itemIds2,
			} = makeDragAndDropTableProps();
			const { container } = render(
				<DatasourceExperienceIdProvider>
					<IntlProvider locale="en">
						<div>
							<IssueLikeDataTableView
								testId="sometable1"
								status={'resolved'}
								items={items1}
								itemIds={itemIds1}
								onNextPage={onNextPage1}
								onLoadDatasourceDetails={mockCallBackFn}
								hasNextPage={false}
								columns={columns1}
								visibleColumnKeys={visibleColumnKeys}
								onVisibleColumnKeysChange={onColumnsChange1}
							/>
							<IssueLikeDataTableView
								testId="sometable2"
								status={'resolved'}
								items={items2}
								itemIds={itemIds2}
								onNextPage={onNextPage2}
								onLoadDatasourceDetails={mockCallBackFn}
								hasNextPage={false}
								columns={columns2}
								visibleColumnKeys={visibleColumnKeys}
								onVisibleColumnKeysChange={onColumnsChange2}
							/>
						</div>
					</IntlProvider>
				</DatasourceExperienceIdProvider>,
			);

			await waitFor(async () => {
				await expect(container).toBeAccessible();
			});
		});

		it('should display X rows in correct order given the data', async () => {
			const items: DatasourceDataResponseItem[] = [
				{ id: { data: 'id0' } },
				{},
				{
					id: {
						data: 'id2',
					},
				},
				{
					id: {
						data: 'id3',
					},
				},
			];
			const itemIds = setupItemIds(items);

			const columns: DatasourceResponseSchemaProperty[] = [
				{
					key: 'id',
					title: 'ID',
					type: 'string',
				},
			];

			setup({
				items,
				itemIds,
				columns,
			});

			const rows = await screen.findAllByTestId(/sometable--row-.+/);
			await waitFor(async () => {
				expect(rows[0]).toHaveTextContent('id0');
				expect(rows[1]).toHaveTextContent('');
				expect(rows[2]).toHaveTextContent('id2');
				expect(rows[3]).toHaveTextContent('id3');
			});
		});

		it('should display only selected columns', async () => {
			const items = getComplexItems();
			const columns = getComplexColumns();
			const itemIds = setupItemIds(items);

			const visibleColumnKeys = ['id', 'someOtherKey'];

			setup({
				itemIds,
				items,
				columns,
				visibleColumnKeys,
			});

			const rowColumnTestIds = (await screen.findAllByTestId(/sometable--cell-.+/)).map((el) =>
				el.getAttribute('data-testid'),
			);

			expect(rowColumnTestIds).toEqual(['sometable--cell-0', 'sometable--cell-1']);

			expect(screen.getByTestId('sometable--cell-0')).toHaveTextContent('id0');
			expect(screen.getByTestId('sometable--cell-1')).toHaveTextContent('someOtherValue');
		});

		it('should have column titles in table header', async () => {
			await assertColumnTitles(() => {});
		});

		it('should show tooltip when table header title is hovered', async () => {
			jest.useFakeTimers();
			const items = getComplexItems();
			const columns = getComplexColumns();
			const itemIds = setupItemIds(items);

			setup({
				itemIds,
				items,
				columns,
				visibleColumnKeys: ['id', 'someOtherKey'],
			});

			const headerText = screen.getByText('Some Id');
			expect(headerText).toBeInTheDocument();

			// hover over the tooltip
			fireEvent.mouseOver(headerText);
			act(() => {
				// when there is _.debounce use in the code runOnlyPendingTimers needs to be used
				jest.runAllTimers();
			});

			const usersListWrapper = await screen.findByRole('tooltip');
			expect(usersListWrapper).toBeInTheDocument();
			expect(usersListWrapper).toHaveAttribute('data-placement', 'bottom-start');

			expect(usersListWrapper.textContent).toEqual('Some Id');
		});

		it('should show tooltip when row with list of items is hovered', async () => {
			jest.useFakeTimers();
			const items: DatasourceDataResponseItem[] = [
				{
					ari: { data: 'ari/something' },
					listProp: {
						data: [
							{
								text: 'item1',
							},
							{
								text: 'item2',
							},
						],
					},
				},
			];
			const itemIds = setupItemIds(items);

			const columns: DatasourceResponseSchemaProperty[] = [
				{
					key: 'listProp',
					title: 'List',
					type: 'tag',
					isList: true,
				},
			];

			setup({
				itemIds,
				items,
				columns,
				visibleColumnKeys: ['listProp'],
			});

			expect(await screen.findByTestId('sometable--cell-0')).toHaveTextContent('item1item2');

			const listText = screen.getByText('item1');

			// hover over the tooltip
			fireEvent.mouseOver(listText);
			act(() => {
				jest.runOnlyPendingTimers();
			});

			const tooltip = await screen.findByTestId('issues-table-cell-tooltip');

			expect(tooltip).toBeInTheDocument();
			expect(tooltip).toHaveTextContent('item1, item2');

			await waitFor(async () => {
				const hoverCard = screen.queryByTestId('hover-card-trigger-wrapper');
				expect(hoverCard).not.toBeInTheDocument();
			});
		});

		it('should not show tooltip when row with link item is hovered', async () => {
			jest.useFakeTimers();
			const items: DatasourceDataResponseItem[] = [
				{
					ari: { data: 'ari/something' },
					link: {
						data: {
							url: 'https://www.google.com/',
							text: 'sample link',
							style: {
								appearance: 'key',
							},
						},
					},
				},
			];
			const itemIds = setupItemIds(items);

			const columns: DatasourceResponseSchemaProperty[] = [
				{
					key: 'link',
					title: 'link',
					type: 'link',
				},
			];

			setup({
				itemIds,
				items,
				columns,
				visibleColumnKeys: ['link'],
			});

			const link = screen.getByText('sample link');

			// hover over the tooltip
			fireEvent.mouseOver(link);
			act(() => {
				jest.runOnlyPendingTimers();
			});

			const tooltip = screen.queryByTestId('issues-table-cell-tooltip');
			expect(tooltip).not.toBeInTheDocument();

			const hoverCard = screen.queryByTestId('hover-card-trigger-wrapper');
			expect(hoverCard).toBeInTheDocument();
		});

		it('should render list type', async () => {
			const items: DatasourceDataResponseItem[] = [
				{
					ari: { data: 'ari/something' },
					listProp: {
						data: [
							{
								text: 'item1',
							},
							{
								text: 'item2',
							},
						],
					},
				},
			];
			const itemIds = setupItemIds(items);

			const columns: DatasourceResponseSchemaProperty[] = [
				{
					key: 'listProp',
					title: 'List',
					type: 'tag',
					isList: true,
				},
			];

			setup({
				itemIds,
				items,
				columns,
				visibleColumnKeys: ['listProp'],
			});

			expect(await screen.findByTestId('sometable--cell-0')).toHaveTextContent('item1item2');
		});

		it('should use provided renderer to transform data by type', async () => {
			const items: DatasourceDataResponseItem[] = [
				{
					ari: { data: 'ari/something' },
					someNumber: { data: 40 },
					someString: { data: 'abc' },
				},
			];
			const itemIds = setupItemIds(items);
			const columns: DatasourceResponseSchemaProperty[] = [
				{
					key: 'someNumber',
					title: 'Some number',
					type: 'number',
				},
				{
					key: 'someString',
					title: 'Some string',
					type: 'string',
				},
			];

			const visibleColumnKeys: string[] = ['someNumber', 'someString'];

			const renderItem: TableViewPropsRenderType = (item) => {
				switch (item.type) {
					case 'number':
						return item.values.map((value) => value + 2);
					case 'string':
						return item.values.map((value) => value + '-blah');
				}
			};

			setup({
				itemIds,
				items,
				columns,
				visibleColumnKeys,
				renderItem,
				hasNextPage: true,
			});

			expect(await screen.findByTestId('sometable--cell-0')).toHaveTextContent('42');
			expect(await screen.findByTestId('sometable--cell-1')).toHaveTextContent('abc-blah');
		});

		it('should process and render falsy values correctly', async () => {
			const items = getFalsyItems();
			const columns = getFalsyColumns();
			const itemIds = setupItemIds(items);
			const visibleColumnKeys = ['someNumericKey', 'someBooleanKey'];

			setup({
				itemIds,
				items,
				columns,
				visibleColumnKeys,
			});
			expect(screen.getByTestId('sometable--cell-0')).toHaveTextContent('0');
			expect(screen.getByTestId('sometable--cell-1')).toHaveTextContent('No');
		});

		describe('cell analytics context', () => {
			const ClickableCell = () => {
				const { createAnalyticsEvent } = useAnalyticsEvents();
				return (
					<button
						onClick={() =>
							createAnalyticsEvent({ action: 'clicked', actionSubject: 'testCell' }).fire('media')
						}
					>
						Cell
					</button>
				);
			};

			const clickCell = () => {
				const items = getComplexItems();
				const { onAnalyticsEvent } = setup({
					itemIds: setupItemIds(items),
					items,
					columns: getComplexColumns(),
					visibleColumnKeys: ['id'],
					renderItem: () => <ClickableCell />,
				});
				fireEvent.click(screen.getByRole('button', { name: 'Cell' }));
				return onAnalyticsEvent.mock.calls.find(
					([event]) => event.payload.actionSubject === 'testCell',
				)?.[0].context;
			};

			it('should add the item ARI when kd_jira_card_result_analytics is enabled', () => {
				passGate('kd_jira_card_result_analytics');
				expect(clickCell()).toContainEqual({ datasourceItemAri: 'ari/blah' });
			});

			it('should not add the item ARI when kd_jira_card_result_analytics is disabled', () => {
				failGate('kd_jira_card_result_analytics');
				expect(clickCell()).not.toContainEqual({ datasourceItemAri: 'ari/blah' });
			});
		});

		it('should call onNextPage again when scrolled to the bottom and actually has a next page', async () => {
			jest.useFakeTimers();

			const items = getSimpleItems();
			const itemIds = setupItemIds(items);
			const columns = getSimpleColumns();

			const { onNextPage } = setup({
				items,
				itemIds,
				columns,
				hasNextPage: true,
			});

			// set bottom visible
			mockGetEntries.mockImplementation(() => [{ isIntersecting: true }]);

			act(() => {
				jest.runOnlyPendingTimers();
			});

			// should be called twice total since nextPage is called on initial page load and then when bottom is visible
			expect(onNextPage).toHaveBeenCalledTimes(1);
			expect(onNextPage).toHaveBeenCalledWith({
				isSchemaFromData: false,
				shouldForceRequest: true,
			});
		});

		it('should not call nextPage again when scrolled to the bottom and does not have a next page', async () => {
			jest.useFakeTimers();
			const items = getSimpleItems();
			const itemIds = setupItemIds(items);
			const columns = getSimpleColumns();

			const { onNextPage } = setup({
				items,
				itemIds,
				columns,
				hasNextPage: false,
			});

			mockGetEntries.mockImplementation(() => [{ isIntersecting: true }]);

			act(() => {
				jest.runOnlyPendingTimers();
			});

			expect(onNextPage).toHaveBeenCalledTimes(0);
		});

		it('should not call nextPage when scrolled to the bottom and next page is already loading', async () => {
			jest.useFakeTimers();
			const items = getSimpleItems();
			const itemIds = setupItemIds(items);
			const columns = getSimpleColumns();

			const { onNextPage } = setup({
				items,
				itemIds,
				columns,
				status: 'loading',
				hasNextPage: true,
			});

			// first scroll to bottom
			mockGetEntries.mockImplementation(() => [{ isIntersecting: true }]);
			act(() => {
				jest.runOnlyPendingTimers();
			});

			// second scroll to bottom
			mockGetEntries.mockImplementation(() => [{ isIntersecting: false }]);
			act(() => {
				jest.runOnlyPendingTimers();
			});
			mockGetEntries.mockImplementation(() => [{ isIntersecting: true }]);
			act(() => {
				jest.runOnlyPendingTimers();
			});

			// should only be called twice even though we scrolled to bottom again since second scroll was still in loading state
			expect(onNextPage).not.toHaveBeenCalled();
			act(() => {
				jest.runOnlyPendingTimers();
			});

			// make sure again only called twice after all async stuff just in case
			expect(onNextPage).not.toHaveBeenCalled();
		});

		it('returns 10 loading rows when there are no tableRows and status is loading and scrollableContainerHeight is not provided (modal)', () => {
			jest.useFakeTimers();
			const items: DatasourceDataResponseItem[] = [];
			const itemIds = setupItemIds(items);
			const columns: DatasourceResponseSchemaProperty[] = [];

			const { getByTestId, queryByTestId } = setup({
				items,
				itemIds,
				columns,
				status: 'loading',
				hasNextPage: false,
			});
			for (let i = 0; i < 10; i++) {
				expect(getByTestId(`sometable--row-loading-${i}`)).toBeInTheDocument();
			}
			expect(queryByTestId('sometable--row-loading-10')).toBeNull();
		});

		it('returns 14 loading rows when there are no tableRows and status is loading and scrollableContainerHeight is provided (non-modal)', () => {
			jest.useFakeTimers();
			const items: DatasourceDataResponseItem[] = [];
			const itemIds = setupItemIds(items);
			const columns: DatasourceResponseSchemaProperty[] = [];

			const { getByTestId, queryByTestId } = setup({
				items,
				itemIds,
				columns,
				status: 'loading',
				hasNextPage: false,
				scrollableContainerHeight: 590,
			});
			for (let i = 0; i < 14; i++) {
				expect(getByTestId(`sometable--row-loading-${i}`)).toBeInTheDocument();
			}
			expect(queryByTestId('sometable--row-loading-14')).toBeNull();
		});

		it('does not treat empty status as loading when there were no previous real rows', () => {
			const items: DatasourceDataResponseItem[] = [];
			const itemIds = setupItemIds(items);
			const columns: DatasourceResponseSchemaProperty[] = [];

			const { queryByTestId } = setup({
				items,
				itemIds,
				columns,
				status: 'empty',
				hasNextPage: false,
			});

			expect(queryByTestId('sometable--row-loading-0')).toBeNull();
		});

		it('treats empty status as loading when there were previous real rows and reuses smaller row count', async () => {
			const initialItems = getSimpleItems(3);
			const initialItemIds = setupItemIds(initialItems);
			const columns = getSimpleColumns();
			const onAnalyticsEvent = jest.fn();
			const onNextPage = jest.fn(() => {});
			const onLoadDatasourceDetails = jest.fn(() => Promise.resolve());
			const onVisibleColumnKeysChange = jest.fn(() => {});
			const onColumnResize = jest.fn(() => {});
			const onWrappedColumnChange = jest.fn(() => {});
			const smartLinkClient = new SmartLinkClient();

			const renderTable = (props: Partial<IssueLikeDataTableViewProps>) => (
				<AnalyticsListener channel="media" onEvent={onAnalyticsEvent}>
					<DatasourceExperienceIdProvider>
						<IntlProvider locale="en">
							<SmartCardProvider client={smartLinkClient}>
								<IssueLikeDataTableView
									testId="sometable"
									status={'resolved'}
									onNextPage={onNextPage}
									onLoadDatasourceDetails={onLoadDatasourceDetails}
									hasNextPage={false}
									onVisibleColumnKeysChange={onVisibleColumnKeysChange}
									onColumnResize={onColumnResize}
									onWrappedColumnChange={onWrappedColumnChange}
									items={[]}
									itemIds={[]}
									columns={[]}
									visibleColumnKeys={['id']}
									{...props}
								/>
							</SmartCardProvider>
						</IntlProvider>
					</DatasourceExperienceIdProvider>
				</AnalyticsListener>
			);

			const { rerender, findByTestId, getByTestId, queryByTestId } = render(
				renderTable({
					status: 'resolved',
					items: initialItems,
					itemIds: initialItemIds,
					columns,
					visibleColumnKeys: ['id'],
				}),
			);

			await findByTestId(`sometable--row-${initialItemIds[0]}`);

			rerender(
				renderTable({
					status: 'empty',
					items: [],
					itemIds: [],
					columns,
					visibleColumnKeys: ['id'],
				}),
			);

			expect(getByTestId('sometable--row-loading-0')).toBeInTheDocument();
			expect(getByTestId('sometable--row-loading-1')).toBeInTheDocument();
			expect(getByTestId('sometable--row-loading-2')).toBeInTheDocument();
			expect(queryByTestId('sometable--row-loading-3')).toBeNull();
		});

		it('should show 1 loading row when new page is loading', async () => {
			jest.useFakeTimers();
			const items = getSimpleItems();
			const itemIds = setupItemIds(items);
			const columns = getSimpleColumns();

			const { findByTestId } = setup({
				items,
				itemIds,
				columns,
				status: 'loading',
				hasNextPage: true,
			});

			// scroll down
			mockGetEntries.mockImplementation(() => [{ isIntersecting: true }]);
			act(() => {
				jest.runOnlyPendingTimers();
			});

			expect(await findByTestId('issues-table-row-loading')).toBeInTheDocument();
		});

		it('should not show column picker button if onColumnsChange is not passed in', async () => {
			jest.useFakeTimers();
			const items = getSimpleItems();
			const itemIds = setupItemIds(items);
			const columns = getSimpleColumns();

			setup({
				items,
				itemIds,
				columns,
				hasNextPage: true,
				onVisibleColumnKeysChange: undefined,
			});

			expect(screen.queryByTestId('column-picker-trigger-button')).not.toBeInTheDocument();
		});

		it('should show column picker button if onColumnsChange is passed in', async () => {
			jest.useFakeTimers();
			const items = getSimpleItems();
			const itemIds = setupItemIds(items);
			const columns = getSimpleColumns();

			setup({
				items,
				itemIds,
				hasNextPage: true,
				columns,
			});

			expect(screen.getByTestId('column-picker-trigger-button')).toBeInTheDocument();
		});

		it('should not show the table settings menu without an available setting', () => {
			jest.useFakeTimers();
			const items = getSimpleItems();
			const itemIds = setupItemIds(items);
			const columns = getSimpleColumns();

			setup({
				items,
				itemIds,
				hasNextPage: true,
				columns,
				onWrappedColumnsChange: undefined,
			});

			expect(screen.getByTestId('column-picker-trigger-button')).toBeInTheDocument();
			expect(screen.queryByRole('button', { name: 'More actions' })).not.toBeInTheDocument();
		});

		it('should show the table settings menu next to the column picker', async () => {
			jest.useFakeTimers();
			const items = getSimpleItems();
			const itemIds = setupItemIds(items);
			const columns = getSimpleColumns();

			setup({
				items,
				itemIds,
				hasNextPage: true,
				columns,
			});

			expect(screen.getByTestId('column-picker-trigger-button')).toBeInTheDocument();
			const moreActionsButton = screen.getByRole('button', { name: 'More actions' });
			expect(moreActionsButton).toBeInTheDocument();

			fireEvent.click(moreActionsButton);
			expect(await screen.findByTestId('table-settings-menu-wrap-text-toggle')).toBeInTheDocument();
			expect(screen.getByText('Wrap text in all columns')).toBeInTheDocument();
		});

		it('should show the wrap-all toggle as on when every visible column is wrapped', async () => {
			const items = getComplexItems();
			const itemIds = setupItemIds(items);

			setup({
				items,
				itemIds,
				columns: getComplexColumns(),
				visibleColumnKeys: ['id', 'someOtherKey'],
				wrappedColumnKeys: ['id', 'someOtherKey'],
			});

			fireEvent.click(screen.getByRole('button', { name: 'More actions' }));
			expect(
				await screen.findByRole('checkbox', { name: 'Wrap text in all columns' }),
			).toBeChecked();
		});

		it('should show the wrap-all toggle as off when any visible column is unwrapped', async () => {
			const items = getComplexItems();
			const itemIds = setupItemIds(items);

			setup({
				items,
				itemIds,
				columns: getComplexColumns(),
				visibleColumnKeys: ['id', 'someOtherKey'],
				wrappedColumnKeys: ['id'],
			});

			fireEvent.click(screen.getByRole('button', { name: 'More actions' }));
			expect(
				await screen.findByRole('checkbox', { name: 'Wrap text in all columns' }),
			).not.toBeChecked();
		});

		it('should wrap all visible columns when the wrap-all toggle is off', async () => {
			const items = getComplexItems();
			const itemIds = setupItemIds(items);

			const { onWrappedColumnsChange } = setup({
				items,
				itemIds,
				columns: getComplexColumns(),
				visibleColumnKeys: ['id', 'someOtherKey'],
				wrappedColumnKeys: ['id', 'hiddenWrapped'],
			});

			fireEvent.click(screen.getByRole('button', { name: 'More actions' }));
			fireEvent.click(await screen.findByRole('checkbox', { name: 'Wrap text in all columns' }));

			expect(onWrappedColumnsChange).toHaveBeenCalledWith(['id', 'hiddenWrapped', 'someOtherKey']);
		});

		it('should unwrap all visible columns when the wrap-all toggle is on', async () => {
			const items = getComplexItems();
			const itemIds = setupItemIds(items);

			const { onWrappedColumnsChange } = setup({
				items,
				itemIds,
				columns: getComplexColumns(),
				visibleColumnKeys: ['id', 'someOtherKey'],
				wrappedColumnKeys: ['id', 'someOtherKey', 'hiddenWrapped'],
			});

			fireEvent.click(screen.getByRole('button', { name: 'More actions' }));
			fireEvent.click(await screen.findByRole('checkbox', { name: 'Wrap text in all columns' }));

			expect(onWrappedColumnsChange).toHaveBeenCalledWith(['hiddenWrapped']);
		});

		describe('when the request resolved without any items', () => {
			const setupWithNoItems = () =>
				setup({
					items: [],
					itemIds: [],
					columns: getSimpleColumns(),
					visibleColumnKeys: ['id'],
					status: 'resolved',
				});

			it('should render the no results view in the table body while keeping the headers', () => {
				const { getByTestId, getByText } = setupWithNoItems();

				expect(getByTestId('sometable--head')).toBeInTheDocument();
				expect(getByTestId('id-column-heading')).toBeInTheDocument();
				expect(getByTestId('sometable--no-results-row')).toBeInTheDocument();
				expect(getByText("We couldn't find anything matching your search")).toBeInTheDocument();
			});

			it('should span the no results cell across every column including the column picker', () => {
				const { getByTestId } = setupWithNoItems();

				expect(within(getByTestId('sometable--no-results-row')).getByRole('cell')).toHaveAttribute(
					'colspan',
					'2',
				);
			});
		});

		describe('column picker integration', () => {
			it('should call onLoadDatasourceDetails when opening the picker for the first time', async () => {
				const items = getSimpleItems();
				const itemIds = setupItemIds(items);
				const columns = getSimpleColumns();

				const { onLoadDatasourceDetails, openColumnPicker } = setup({
					items,
					itemIds,
					columns,
					hasNextPage: true,
				});

				await openColumnPicker();
				expect(onLoadDatasourceDetails).toHaveBeenCalledTimes(1);
			});

			it('keeps the expanded row and the latest scroll position when nested columns arrive', async () => {
				const items = getSimpleItems();
				const reference: DatasourceResponseSchemaProperty = {
					key: 'trainer',
					title: 'Trainer',
					type: 'objectReference',
					nestedPropertiesAvailable: true,
					referencedObjectTypes: [{ id: 'trainer', name: 'Trainer' }],
				};
				const columns = [...getSimpleColumns(), reference];
				let finishLoading!: () => void;
				const loadChildren = jest.fn(
					() =>
						new Promise<void>((resolve) => {
							finishLoading = resolve;
						}),
				);
				const { openColumnPicker, rerenderTable } = setup({
					items,
					itemIds: setupItemIds(items),
					columns,
					onLoadNestedDatasourceDetails: loadChildren,
				});
				await openColumnPicker();
				const menu = screen.getByRole('listbox');
				const expander = screen.getByTestId('reference-expander-trainer');
				menu.scrollTop = 180;
				fireEvent.click(expander);
				expect(loadChildren).toHaveBeenCalledWith('trainer');
				menu.scrollTop = 240;
				fireEvent.scroll(menu);

				rerenderTable({
					columns: [
						...columns,
						{
							key: 'trainer::name',
							title: 'Trainer.Name',
							displayTitle: 'Name',
							parentKey: reference.key,
							type: 'string',
						},
					],
				});
				await act(async () => finishLoading());

				expect(await screen.findByRole('option', { name: 'Name' })).toBeVisible();
				expect(screen.getByTestId('reference-expander-trainer')).toBe(expander);
				expect(screen.getByRole('listbox').scrollTop).toBe(240);
			});

			it('should not call onLoadDatasourceDetails after opening the picker for the first time', async () => {
				const items = getSimpleItems();
				const itemIds = setupItemIds(items);
				const columns = getSimpleColumns();

				const { onLoadDatasourceDetails, openColumnPicker } = setup({
					items,
					itemIds,
					columns,
					hasNextPage: true,
				});

				const { close } = await openColumnPicker();

				await flushPromises();

				close();

				await openColumnPicker();

				expect(onLoadDatasourceDetails).toHaveBeenCalledTimes(1);
			});

			it('should show all columns', async () => {
				const items = getComplexItems();
				const itemIds = setupItemIds(items);
				const columns = getComplexColumns();

				const { openColumnPicker } = setup({
					items,
					itemIds,
					columns,
					visibleColumnKeys: ['someKey', 'someOtherKey'],
					hasNextPage: true,
				});

				const { allOptions } = await openColumnPicker();

				expect(allOptions).toHaveLength(3);
			});

			it('should have visible columns selected', async () => {
				const items = getComplexItems();
				const itemIds = setupItemIds(items);
				const columns = getComplexColumns();

				const { openColumnPicker } = setup({
					items,
					itemIds,
					columns,
					visibleColumnKeys: ['someKey', 'someOtherKey'],
					hasNextPage: true,
				});

				const { selectedOptions } = await openColumnPicker();

				expect(selectedOptions).toHaveLength(2);
			});

			it('should update visible columns when column is unselected', async () => {
				const items = getComplexItems();
				const itemIds = setupItemIds(items);
				const columns = getComplexColumns();

				const { onVisibleColumnKeysChange, openColumnPicker, findByTestId } = setup({
					items,
					itemIds,
					columns,
					visibleColumnKeys: ['someKey', 'someOtherKey'],
					hasNextPage: true,
				});

				const { selectedOptions } = await openColumnPicker();

				const someKeyColumn = await findByTestId('someKey-column-heading');
				const someOtherKeyColumn = await findByTestId('someOtherKey-column-heading');

				expect(someKeyColumn).toHaveTextContent('Some key');
				expect(someOtherKeyColumn).toHaveTextContent('Some Other key');

				const otherKeyItem = Array.from(selectedOptions).find(
					(el) => (el as HTMLElement).innerText === 'Some Other key',
				);
				invariant(otherKeyItem);

				fireEvent.click(otherKeyItem);

				expect(onVisibleColumnKeysChange).toHaveBeenLastCalledWith(['someKey']);
			});
		});

		const makeDragAndDropTableProps = () => {
			const onColumnsChange = jest.fn();
			const onNextPage = jest.fn();
			const items: DatasourceDataResponseItem[] = [
				{
					id: { data: `id1` },
					task: {
						data: 'TASK-1',
					},
					emoji: { data: ':D' },
					summary: { data: 'some summary' },
					assignee: { data: 'some assignee' },
				},
				{
					id: { data: `id2` },
					task: { data: 'TASK-2' },
					emoji: { data: ':)' },
					summary: { data: 'some summary' },
					assignee: { data: 'some assignee' },
				},
				{
					id: { data: `id3` },
					task: { data: 'TASK-3' },
					emoji: { data: ':(' },
					summary: { data: 'some summary' },
					assignee: { data: 'some assignee' },
				},
			];
			const itemIds = setupItemIds(items);
			const columns: DatasourceResponseSchemaProperty[] = [
				{
					key: 'id',
					title: 'id',
					type: 'string',
				},
				{
					key: 'task',
					title: 'task',
					type: 'string',
				},
				{
					key: 'emoji',
					title: 'emoji',
					type: 'string',
				},
				{
					key: 'summary',
					title: 'summary',
					type: 'string',
				},
				{
					key: 'assignee',
					title: 'assignee',
					type: 'user',
				},
			];

			const visibleColumnKeys: string[] = ['id', 'task', 'emoji'];

			return {
				onNextPage,
				items,
				itemIds,
				columns,
				visibleColumnKeys,
				onColumnsChange,
			};
		};

		it('should not have column resizing handles when no onWidthChange was given', () => {
			const { columns, items, itemIds, visibleColumnKeys } = makeDragAndDropTableProps();

			const { queryByTestId } = setup({
				onColumnResize: undefined,
				items,
				itemIds,
				columns,
				visibleColumnKeys,
				columnCustomSizes: { id: 100, task: 200, emoji: 300 },
				hasNextPage: false,
			});

			expect(queryByTestId('column-resize-handle')).toBeNull();
		});

		it('should use max-width when onWidthChange is not defined AND there are NO custom widths defined neither', () => {
			const { columns, items, itemIds, visibleColumnKeys } = makeDragAndDropTableProps();

			const { queryByTestId, queryAllByTestId } = setup({
				onColumnResize: undefined,
				items,
				itemIds,
				columns,
				visibleColumnKeys,
				columnCustomSizes: undefined,
				hasNextPage: false,
			});

			expect(queryByTestId('task-column-heading')).toHaveStyle('max-width: 176px');
			expect(queryAllByTestId('sometable--cell-1')[0]).toHaveStyle('max-width: 176px');
			expect(queryByTestId('sometable')).not.toHaveStyle('table-layout: fixed');
		});

		it('should use max-width when in readonly mode AND there are NO custom widths defined either', () => {
			const { columns, items, itemIds, visibleColumnKeys } = makeDragAndDropTableProps();

			const { queryByTestId, queryAllByTestId } = setup({
				onColumnResize: undefined,
				onVisibleColumnKeysChange: undefined,
				items,
				itemIds,
				columns,
				visibleColumnKeys,
				columnCustomSizes: undefined,
				hasNextPage: false,
			});

			expect(queryByTestId('task-column-heading')).toHaveStyle('max-width: 176px');
			expect(queryAllByTestId('sometable--cell-1')[0]).toHaveStyle('max-width: 176px');
			expect(queryByTestId('sometable')).not.toHaveStyle('table-layout: fixed');
		});

		it('should use width when in readonly mode AND there ARE custom widths defined', () => {
			const { columns, items, itemIds, visibleColumnKeys } = makeDragAndDropTableProps();

			const { queryByTestId, queryAllByTestId } = setup({
				onColumnResize: undefined,
				onVisibleColumnKeysChange: undefined,
				items,
				itemIds,
				columns,
				visibleColumnKeys,
				columnCustomSizes: { emoji: 300 },
				hasNextPage: false,
			});

			expect(queryByTestId('task-column-heading')).toHaveStyle('width: 176px');
			expect(queryAllByTestId('sometable--cell-1')[0]).toHaveStyle('width: 176px');
			expect(queryByTestId('emoji-column-heading')).toHaveStyle('width: 300px');
			expect(queryByTestId('sometable')).toHaveStyle('table-layout: fixed');
		});

		it('should call onWidthChange when column resized', async () => {
			const { columns, items, itemIds, visibleColumnKeys } = makeDragAndDropTableProps();

			mockCellBoundingRect({ cellWidth: 200 });

			const { onColumnResize, getByTestId } = setup({
				items,
				itemIds,
				columns,
				visibleColumnKeys,
				columnCustomSizes: { id: 100, task: 200, emoji: 300 },
				hasNextPage: false,
			});

			const dragHandle = await findByTestId(
				getByTestId('task-column-heading'),
				'column-resize-handle',
			);
			await dragAndDrop(dragHandle, dragHandle);

			expect(onColumnResize).toHaveBeenCalledWith('task', 205);
		});

		it.each<[string, number]>([
			['task', 32],
			['summary', 208],
			['assignee', 100],
		])(
			'should not allow column "%s" width smaller then %d when resized',
			async (key, expectedMinWidth) => {
				const { columns, items, itemIds } = makeDragAndDropTableProps();

				mockCellBoundingRect({ cellWidth: 400 });

				const { onColumnResize, getByTestId } = setup({
					items,
					itemIds,
					columns,
					visibleColumnKeys: ['id', 'summary', 'task', 'emoji', 'assignee'],
					columnCustomSizes: {
						id: 100,
						task: 200,
						summary: 300,
						emoji: 300,
						assignee: 200,
					},
					hasNextPage: false,
				});

				const dragHandle = await findByTestId(
					getByTestId(`${key}-column-heading`),
					'column-resize-handle',
				);
				await drag(dragHandle, dragHandle, -395);
				expect(getByTestId(`${key}-column-heading`)).toHaveStyle({
					width: `${expectedMinWidth}px`,
				});
				await drop(dragHandle);

				expect(onColumnResize).toHaveBeenCalledWith(key, getColumnMinWidth(key));
			},
		);

		describe('when container is wider then sum of all column widths, last column', () => {
			it('should not have resize handle', async () => {
				const { columns, items, itemIds, visibleColumnKeys } = makeDragAndDropTableProps();

				mockCellBoundingRect({ tableWidth: 1000 });

				const { getByTestId } = setup({
					items,
					itemIds,
					columns,
					visibleColumnKeys,
					columnCustomSizes: { id: 100, task: 200, emoji: 300 },
					hasNextPage: false,
				});

				expect(
					within(getByTestId('emoji-column-heading')).queryByTestId('column-resize-handle'),
				).toBeNull();
			});

			it('should has no with nor max-width css set', () => {
				const { columns, items, itemIds, visibleColumnKeys } = makeDragAndDropTableProps();

				mockCellBoundingRect({ tableWidth: 1000 });

				const { queryByTestId } = setup({
					items,
					itemIds,
					columns,
					visibleColumnKeys,
					columnCustomSizes: { id: 100, task: 200, emoji: 300 },
					hasNextPage: false,
				});

				expect(queryByTestId('emoji-column-heading')).toHaveStyle({
					maxWidth: undefined,
					width: undefined,
				});
			});

			describe('and there is no onColumnResize (readonly)', () => {
				it('should have max-width set', () => {
					const { columns, items, itemIds, visibleColumnKeys } = makeDragAndDropTableProps();

					mockCellBoundingRect({ tableWidth: 1000 });

					const { queryByTestId } = setup({
						items,
						itemIds,
						columns,
						visibleColumnKeys,
						onColumnResize: undefined,
						columnCustomSizes: undefined,
						hasNextPage: false,
					});

					expect(queryByTestId('emoji-column-heading')).toHaveStyle('max-width: 176px');
				});
			});
		});

		describe('when sum of all column widths is bigger than container width, last column', () => {
			it('should have resize handle', () => {
				const { columns, items, itemIds, visibleColumnKeys } = makeDragAndDropTableProps();

				const { getByTestId } = setup({
					items,
					itemIds,
					columns,
					visibleColumnKeys,
					columnCustomSizes: { id: 100, task: 200, emoji: 300 },
					hasNextPage: false,
				});

				expect(
					within(getByTestId('emoji-column-heading')).queryByTestId('column-resize-handle'),
				).not.toBeNull();
			});

			it('should has width css set', () => {
				const { columns, items, itemIds, visibleColumnKeys } = makeDragAndDropTableProps();

				mockCellBoundingRect({ tableWidth: 100 });

				const { queryByTestId } = setup({
					items,
					itemIds,
					columns,
					visibleColumnKeys,
					columnCustomSizes: { id: 100, task: 200, emoji: 300 },
					hasNextPage: false,
				});

				expect(queryByTestId('emoji-column-heading')).toHaveStyle('width: 300px');
			});
		});

		it('should have correct column order after a drag and drop reorder', async () => {
			const { columns, items, itemIds, visibleColumnKeys } = makeDragAndDropTableProps();

			const { onVisibleColumnKeysChange, getByTestId } = setup({
				items,
				itemIds,
				columns,
				visibleColumnKeys,
				hasNextPage: false,
			});

			const dragHandle = screen.getByTestId('id-column-heading');
			const dropTarget = await findByTestId(
				getByTestId('emoji-column-heading'),
				'column-drop-target',
			);
			expect(dropTarget).toBeDefined();

			await dragAndDrop(dragHandle, dropTarget);
			expect(onVisibleColumnKeysChange).toHaveBeenCalledTimes(1);
			expect(onVisibleColumnKeysChange).toHaveBeenCalledWith(['task', 'id', 'emoji']);
		});

		it('should have correct order of columns inside picker', async () => {
			const { columns, items, itemIds, visibleColumnKeys } = makeDragAndDropTableProps();

			const { getByTestId, openColumnPicker } = setup({
				items,
				itemIds,
				columns,
				visibleColumnKeys,
				hasNextPage: false,
			});

			const dragHandle = screen.getByTestId('id-column-heading');
			const dropTarget = await findByTestId(
				getByTestId('emoji-column-heading'),
				'column-drop-target',
			);
			expect(dropTarget).toBeDefined();

			await dragAndDrop(dragHandle, dropTarget);

			const { allOptions } = await openColumnPicker();
			const pickerOptionTitles = Array.from(allOptions).map(
				(el) => (el as HTMLElement).textContent,
			);
			expect(pickerOptionTitles).toEqual(['task', 'id', 'emoji', 'assignee', 'summary']);
		});

		it('should not be able to drag and drop between tables', async () => {
			const {
				onColumnsChange: onColumnsChange1,
				columns: columns1,
				onNextPage: onNextPage1,
				items: items1,
				itemIds: itemIds1,
				visibleColumnKeys,
			} = makeDragAndDropTableProps();
			const {
				onColumnsChange: onColumnsChange2,
				columns: columns2,
				onNextPage: onNextPage2,
				items: items2,
				itemIds: itemIds2,
			} = makeDragAndDropTableProps();

			const { getByTestId } = render(
				<DatasourceExperienceIdProvider>
					<IntlProvider locale="en">
						<div>
							<IssueLikeDataTableView
								testId="sometable1"
								status={'resolved'}
								items={items1}
								itemIds={itemIds1}
								onNextPage={onNextPage1}
								onLoadDatasourceDetails={mockCallBackFn}
								hasNextPage={false}
								columns={columns1}
								visibleColumnKeys={visibleColumnKeys}
								onVisibleColumnKeysChange={onColumnsChange1}
							/>
							<IssueLikeDataTableView
								testId="sometable2"
								status={'resolved'}
								items={items2}
								itemIds={itemIds2}
								onNextPage={onNextPage2}
								onLoadDatasourceDetails={mockCallBackFn}
								hasNextPage={false}
								columns={columns2}
								visibleColumnKeys={visibleColumnKeys}
								onVisibleColumnKeysChange={onColumnsChange2}
							/>
						</div>
					</IntlProvider>
				</DatasourceExperienceIdProvider>,
			);

			const table1Head = getByTestId('sometable1--head');
			const table2Head = getByTestId('sometable2--head');

			const dragHandle = await findByTestId(table1Head, 'id-column-heading');
			const table2EmojiHeader = await findByTestId(table2Head, 'emoji-column-heading');
			const dropTarget = await findByTestId(table2EmojiHeader, 'column-drop-target');

			await dragAndDrop(dragHandle, dropTarget);
			expect(onColumnsChange1).not.toHaveBeenCalled();
			expect(onColumnsChange2).not.toHaveBeenCalled();
		});

		describe('drag and drop features should not be shown', () => {
			it('should not show when onColumnsChange is not provided', async () => {
				const { columns, items, itemIds, visibleColumnKeys } = makeDragAndDropTableProps();
				const { queryByTestId, queryByLabelText } = setup({
					items,
					itemIds,
					columns,
					visibleColumnKeys,
					hasNextPage: false,
					onVisibleColumnKeysChange: undefined,
				});

				expect(queryByLabelText('emoji-drag-icon')).toBeNull();
				expect(queryByTestId('column-drop-target')).toBeNull();
			});

			it('should not show when table is loading', async () => {
				const { columns, visibleColumnKeys } = makeDragAndDropTableProps();
				const { queryByTestId, queryByLabelText } = setup({
					items: [],
					itemIds: [],
					columns,
					status: 'loading',
					visibleColumnKeys,
				});

				expect(queryByLabelText('emoji-drag-icon')).toBeNull();
				expect(queryByTestId('column-drop-target')).toBeNull();
			});

			it('should have column titles in table header', async () => {
				await assertColumnTitles(undefined);
			});

			it('adds aria-sort and accessible sort labels in readonly sortable mode', async () => {
				const { columns, items, itemIds, visibleColumnKeys } = makeDragAndDropTableProps();
				const onColumnSort = jest.fn();

				const { getByTestId } = setup({
					items,
					itemIds,
					columns,
					visibleColumnKeys,
					hasNextPage: false,
					onVisibleColumnKeysChange: undefined,
					onColumnResize: undefined,
					onWrappedColumnChange: undefined,
					onColumnSort,
					sortState: { key: 'task', direction: 'ASC' },
				});

				expect(getByTestId('task-column-heading')).toHaveAttribute('aria-sort', 'ascending');
				expect(getByTestId('id-column-heading')).not.toHaveAttribute('aria-sort');
				expect(getByTestId('task-column-sort-button')).toHaveAttribute(
					'aria-label',
					'Sort by task descending.',
				);
			});
		});

		describe('when custom column size is not defined, and default widths are applied', () => {
			const prepColumns = (): {
				[key: string]: DatasourceResponseSchemaProperty;
			} => ({
				summary: {
					key: 'summary',
					title: 'Summary',
					type: 'string',
					isList: true,
				},
				key: {
					key: 'key',
					title: 'Key',
					type: 'string',
					isList: true,
				},
				name: {
					key: 'name',
					title: 'Name',
					type: 'string',
					isList: true,
				},
				dob: {
					key: 'dob',
					title: 'DoB',
					type: 'date',
					isList: true,
				},
				hobby: {
					key: 'hobby',
					title: 'Hobby',
					type: 'tag',
					isList: true,
				},
				status: {
					key: 'status',
					title: 'Status',
					type: 'status',
				},
				priority: {
					key: 'priority',
					title: 'Priority',
					type: 'icon',
				},
			});

			it('should render the header and cells with width from the configured fields', () => {
				const items: DatasourceDataResponseItem[] = [
					{ summary: { data: 'summary' }, status: { data: { text: 'done' } } },
				];
				const itemIds = setupItemIds(items);
				const columns = prepColumns();

				const { queryByTestId, queryAllByTestId } = setup({
					items,
					itemIds,
					// @ts-expect-error - TS2322 - Value may be undefined.
					columns: [columns.summary, columns.status],
					visibleColumnKeys: ['summary', 'status'],
					hasNextPage: false,
					onColumnResize: undefined,
					onVisibleColumnKeysChange: undefined,
				});

				expect(queryByTestId('summary-column-heading')).toHaveStyle('max-width: 360px');
				expect(queryAllByTestId('sometable--cell-0')[0]).toHaveStyle('max-width: 360px');

				expect(queryByTestId('status-column-heading')).toHaveStyle(`max-width: ${8 * 12.5}px`);
			});

			it('should render the header and cells with width from the configured types', () => {
				const items: DatasourceDataResponseItem[] = [
					{ name: { data: 'key1' }, dob: { data: '12/12/2023' } },
				];
				const itemIds = setupItemIds(items);
				const columns = prepColumns();

				const { queryByTestId } = setup({
					items,
					itemIds,
					// @ts-expect-error - TS2322 - Value may be undefined.
					columns: [columns.name, columns.dob, columns.priority],
					visibleColumnKeys: ['name', 'dob', 'priority'],
					hasNextPage: false,
					onColumnResize: undefined,
					onVisibleColumnKeysChange: undefined,
				});

				expect(queryByTestId('name-column-heading')).toHaveStyle('max-width: 176px');

				expect(queryByTestId('dob-column-heading')).toHaveStyle('max-width: 128px');

				expect(queryByTestId('priority-column-heading')).toHaveStyle('max-width: 100px');
			});

			it('should render the header and cells with given column width in draggable mode', () => {
				const items: DatasourceDataResponseItem[] = [
					{ name: { data: 'key1' }, dob: { data: '12/12/2023' } },
				];
				const itemIds = setupItemIds(items);
				const columns = prepColumns();

				const { queryByTestId, queryAllByTestId } = setup({
					items,
					itemIds,
					// @ts-expect-error - TS2322 - Value may be undefined.
					columns: [columns.name, columns.dob],
					columnCustomSizes: { name: 100, dob: 200 },
					visibleColumnKeys: ['name', 'dob'],
					hasNextPage: false,
				});

				expect(queryByTestId('name-column-heading')).toHaveStyle({
					width: '100px',
				});
				expect(queryAllByTestId('sometable--cell-0')[0]).toHaveStyle('width: 100px');

				expect(queryByTestId('dob-column-heading')).toHaveStyle({
					width: '200px',
				});
			});

			it('should render the header and cells with given column width in static mode', () => {
				const items: DatasourceDataResponseItem[] = [
					{ name: { data: 'key1' }, dob: { data: '12/12/2023' } },
				];
				const itemIds = setupItemIds(items);
				const columns = prepColumns();

				const { queryByTestId } = setup({
					items,
					itemIds,
					// @ts-expect-error - TS2322 - Value may be undefined.
					columns: [columns.name, columns.dob],
					columnCustomSizes: { name: 100, dob: 200 },
					visibleColumnKeys: ['name', 'dob'],
					hasNextPage: false,
					onVisibleColumnKeysChange: undefined,
				});

				expect(queryByTestId('name-column-heading')).toHaveStyle({
					width: '100px',
				});

				expect(queryByTestId('dob-column-heading')).toHaveStyle({
					width: '200px',
				});
			});

			it('should render the header and cells with width in draggable mode', () => {
				const items: DatasourceDataResponseItem[] = [
					{ summary: { data: 'summary' }, status: { data: { text: 'done' } } },
				];
				const itemIds = setupItemIds(items);
				const columns = prepColumns();
				const { queryByTestId } = setup({
					items,
					itemIds,
					// @ts-expect-error - TS2322 - Value may be undefined.
					columns: [columns.summary, columns.status],
					visibleColumnKeys: ['summary', 'status'],
					hasNextPage: false,
				});

				expect(queryByTestId('summary-column-heading')).toHaveStyle({
					width: '360px',
				});

				expect(queryByTestId('status-column-heading')).toHaveStyle({
					width: `${8 * 12.5}px`,
				});
			});

			it('should render the header and cells with truncate css properties', () => {
				const items: DatasourceDataResponseItem[] = [
					{
						summary: {
							data: 'summary',
						},
						key: { data: 'KEY-123' },
					},
				];
				const itemIds = setupItemIds(items);
				const columns = prepColumns();
				const { queryByTestId } = setup({
					items,
					itemIds,
					// @ts-expect-error - TS2322 - Value may be undefined.
					columns: [columns.summary, columns.key],
					visibleColumnKeys: ['summary', 'key'],
					hasNextPage: false,
				});

				const tableCell = queryByTestId('sometable--cell-0');
				const styles = getComputedStyle(tableCell!);
				expect(styles.textOverflow).toBe('ellipsis');
			});

			const getRichTextItems = (): DatasourceDataResponseItem[] => [
				{
					ari: { data: 'ari/blah' },
					description: {
						data: {
							type: 'adf',
							text: JSON.stringify({ type: 'doc', version: 1, content: [] }),
						},
					},
				},
			];

			const getRichTextColumns = (): DatasourceResponseSchemaProperty[] => [
				{
					key: 'description',
					title: 'Description',
					type: 'richtext',
				},
			];

			it('should apply vertical-align top to richtext table cells', () => {
				const items = getRichTextItems();
				const itemIds = setupItemIds(items);
				const columns = getRichTextColumns();

				const { queryByTestId } = setup({
					items,
					itemIds,
					columns,
					visibleColumnKeys: ['description'],
					hasNextPage: false,
				});

				const tableCell = queryByTestId('sometable--cell-0');
				expect(tableCell).toHaveStyle({ verticalAlign: 'top' });
			});
		});

		describe('header dropdown', () => {
			it('should have an item with "wrap text" title', async () => {
				const items = getComplexItems();
				const itemIds = setupItemIds(items);

				const { getByTestId } = setup({
					items,
					itemIds,
					columns: getComplexColumns(),
					visibleColumnKeys: ['id', 'someOtherKey'],
				});

				expect(
					screen.queryByTestId('someOtherKey-column-dropdown-item-toggle-wrapping'),
				).toBeNull();

				getByTestId('someOtherKey-column-dropdown').click();
				expect(
					(await screen.findByTestId('someOtherKey-column-dropdown-item-toggle-wrapping'))
						.textContent,
				).toBe('Wrap text');
			});

			it('should call onWrappedColumnChange when "Wrap text" is clicked', async () => {
				const items = getComplexItems();
				const itemIds = setupItemIds(items);

				const { onWrappedColumnChange, findByTestId } = setup({
					items,
					itemIds,
					columns: getComplexColumns(),
					visibleColumnKeys: ['id', 'someOtherKey'],
				});

				const someOtherKeyColumn = await findByTestId('someOtherKey-column-dropdown');
				fireEvent.click(someOtherKeyColumn);

				const toggleWrappingButton = await findByTestId(
					'someOtherKey-column-dropdown-item-toggle-wrapping',
				);
				fireEvent.click(toggleWrappingButton);

				expect(onWrappedColumnChange).toHaveBeenCalledWith('someOtherKey', true);
			});

			it('should not have header dropdown when onWrappedColumnChange is not provided', () => {
				const items = getComplexItems();
				const itemIds = setupItemIds(items);

				const { queryByTestId } = setup({
					onWrappedColumnChange: undefined,
					items,
					itemIds,
					columns: getComplexColumns(),
					visibleColumnKeys: ['id', 'someOtherKey'],
				});

				expect(queryByTestId('someOtherKey-column-dropdown')).toBeNull();
			});

			it('should have readonly title when onWrappedColumnChange is not provided', () => {
				const items = getComplexItems();
				const itemIds = setupItemIds(items);

				const { getByTestId } = setup({
					onWrappedColumnChange: undefined,
					items,
					itemIds,
					columns: getComplexColumns(),
					visibleColumnKeys: ['id', 'someOtherKey'],
				});

				expect(getByTestId('someOtherKey-column-heading').textContent).toBe('Some Other key');
			});

			it('should display Unwrap Text item when column is wrapped', async () => {
				const items = getComplexItems();
				const itemIds = setupItemIds(items);

				const { getByTestId } = setup({
					wrappedColumnKeys: ['someOtherKey'],
					items,
					itemIds,
					columns: getComplexColumns(),
					visibleColumnKeys: ['id', 'someOtherKey'],
				});

				getByTestId('someOtherKey-column-dropdown').click();
				expect(
					(await screen.findByTestId('someOtherKey-column-dropdown-item-toggle-wrapping'))
						.textContent,
				).toBe('Unwrap text');
			});

			it('should fire ui.button.clicked.wrap event on "Wrap text" is clicked', () => {
				const { onAnalyticsEvent, getByTestId, getByText } = setup({
					items: getComplexItems(),
					columns: getComplexColumns(),
					visibleColumnKeys: ['id', 'someOtherKey'],
				});

				fireEvent.click(getByTestId('someOtherKey-column-dropdown'));
				fireEvent.click(getByText('Wrap text'));

				expect(onAnalyticsEvent).toBeFiredWithAnalyticEventOnce(
					{
						payload: {
							eventType: 'ui',
							action: 'clicked',
							actionSubject: 'button',
							actionSubjectId: 'wrap',
						},
					},
					'media',
				);
			});

			it('should call onWrappedColumnChange when "Unwrap text" is clicked', async () => {
				const items = getComplexItems();
				const itemIds = setupItemIds(items);

				const { onWrappedColumnChange, findByTestId } = setup({
					wrappedColumnKeys: ['someOtherKey'],
					items,
					itemIds,
					columns: getComplexColumns(),
					visibleColumnKeys: ['id', 'someOtherKey'],
				});
				const someOtherKeyColumn = await findByTestId('someOtherKey-column-dropdown');
				fireEvent.click(someOtherKeyColumn);

				const toggleWrappingButton = await findByTestId(
					'someOtherKey-column-dropdown-item-toggle-wrapping',
				);
				fireEvent.click(toggleWrappingButton);

				expect(onWrappedColumnChange).toHaveBeenCalledWith('someOtherKey', false);
			});

			it('should fire ui.button.clicked.unwrap event on "Unwrap text" is clicked', () => {
				const { onAnalyticsEvent, getByTestId, getByText } = setup({
					wrappedColumnKeys: ['someOtherKey'],
					items: getComplexItems(),
					columns: getComplexColumns(),
					visibleColumnKeys: ['id', 'someOtherKey'],
				});

				fireEvent.click(getByTestId('someOtherKey-column-dropdown'));
				fireEvent.click(getByText('Unwrap text'));

				expect(onAnalyticsEvent).toBeFiredWithAnalyticEventOnce(
					{
						payload: {
							eventType: 'ui',
							action: 'clicked',
							actionSubject: 'button',
							actionSubjectId: 'unwrap',
						},
					},
					'media',
				);
			});
		});

		it('should sort columns in correct order for column picker', () => {
			const columns = getExampleColumns();
			const visibleColumnKeys = ['created', 'priority', 'key'];
			const orderedColumns = getOrderedColumns(columns, visibleColumnKeys);
			const expectedOrderedColumns = [
				{
					key: 'created',
					title: 'Date of Creation for each issue',
					type: 'date',
				},
				{ key: 'priority', title: 'Priority', type: 'icon' },
				{ key: 'key', title: 'Key', type: 'link' },
				{ key: 'assignee', title: 'Assignee', type: 'user' },
				{ key: 'description', title: 'Description', type: 'richtext' },
				{ key: 'labels', title: 'Labels', type: 'tag', isList: true },
				{ key: 'status', title: 'Status for each issue', type: 'status' },
				{ key: 'summary', title: 'Summary', type: 'link' },
				{ key: 'type', type: 'icon', title: 'Type' },
			];
			expect(orderedColumns).toEqual(expectedOrderedColumns);
		});
	});

	describe('toggling inline editable cell', () => {
		const execute = jest.fn().mockResolvedValue({});
		mockUseExecuteAtomicAction.mockReturnValue({ execute });

		it('shows editable cell on click when field is editable', async () => {
			const items = getComplexItems();
			const columns = getComplexColumns();
			const itemIds = store.actions.onAddItems(items, 'jira', 'work-item');
			actionStore.storeState.setState({
				actionsByIntegration: {
					jira: {
						someKey: {
							actionKey: 'atlassian:work-item:update:someKey',
							type: 'string',
						},
					},
				},
				permissions: {
					'ari/blah': {
						someKey: { isEditable: true },
					},
				},
			});

			const visibleColumnKeys = ['id', 'someKey', 'someOtherKey'];

			setup({
				itemIds,
				items,
				columns,
				visibleColumnKeys,
			});

			const rowColumnTestIds = (await screen.findAllByTestId(/sometable--cell-.+/)).map((el) =>
				el.getAttribute('data-testid'),
			);

			expect(rowColumnTestIds).toEqual([
				'sometable--cell-0',
				'sometable--cell-1',
				'sometable--cell-2',
			]);

			const cell = screen.getByText('someData');
			fireEvent.click(cell);

			expect(screen.getByTestId('inline-edit-text')).toBeInTheDocument();
		});

		it('does not show editable cell on click when field is NOT editable', async () => {
			mockUseExecuteAtomicAction.mockReturnValue({});

			const items = getComplexItems();
			const columns = getComplexColumns();
			const itemIds = store.actions.onAddItems(items, 'jira', 'work-item');
			actionStore.storeState.setState({
				actionsByIntegration: {
					jira: {
						someKey: {
							actionKey: 'atlassian:work-item:update:someKey',
							type: 'string',
						},
					},
				},
				permissions: {
					'ari/blah': {
						someKey: { isEditable: false },
					},
				},
			});

			const visibleColumnKeys = ['id', 'someKey', 'someOtherKey'];

			setup({
				itemIds,
				items,
				columns,
				visibleColumnKeys,
			});

			const rowColumnTestIds = (await screen.findAllByTestId(/sometable--cell-.+/)).map((el) =>
				el.getAttribute('data-testid'),
			);

			expect(rowColumnTestIds).toEqual([
				'sometable--cell-0',
				'sometable--cell-1',
				'sometable--cell-2',
			]);

			const cell = screen.getByText('someData');
			fireEvent.click(cell);

			expect(screen.queryByTestId('inline-edit-text')).not.toBeInTheDocument();
		});

		it('does not show editable cell on click when there are no actions available', async () => {
			mockUseExecuteAtomicAction.mockReturnValue({});

			const items = getComplexItems();
			const columns = getComplexColumns();
			const itemIds = store.actions.onAddItems(items, 'jira', 'work-item');
			actionStore.storeState.setState({
				actionsByIntegration: {},
				permissions: {},
			});

			const visibleColumnKeys = ['id', 'someKey', 'someOtherKey'];

			setup({
				itemIds,
				items,
				columns,
				visibleColumnKeys,
			});

			const rowColumnTestIds = (await screen.findAllByTestId(/sometable--cell-.+/)).map((el) =>
				el.getAttribute('data-testid'),
			);

			expect(rowColumnTestIds).toEqual([
				'sometable--cell-0',
				'sometable--cell-1',
				'sometable--cell-2',
			]);

			const cell = screen.getByText('someData');
			fireEvent.click(cell);

			expect(screen.queryByTestId('inline-edit-text')).not.toBeInTheDocument();
		});

		describe('with 2 way sync for status on', () => {
			const items: DatasourceDataResponseItem[] = [
				{
					status: {
						data: { text: 'Done' },
					},
					ari: { data: 'ari/blah' },
				},
				{
					status: {
						data: { text: 'To Do' },
					},
					ari: { data: 'ari/id2' },
				},
				{
					status: {
						data: { text: 'In Progress' },
					},
					ari: { data: 'ari/id3' },
				},
			];

			const columns: DatasourceResponseSchemaProperty[] = [
				{
					key: 'status',
					title: 'Status',
					type: 'status',
				},
			];

			const execute = jest.fn().mockResolvedValue({});

			it('does NOT show editable dropdown cell on click when field is missing fetchActions', async () => {
				const itemIds = store.actions.onAddItems(items, 'jira', 'work-item');
				actionStore.storeState.setState({
					actionsByIntegration: {
						jira: {
							status: {
								actionKey: 'atlassian:work-item:update:status',
								type: 'string',
							},
						},
					},
					permissions: {
						'ari/blah': {
							someKey: { isEditable: true },
						},
					},
				});

				const executeFetch = jest.fn().mockResolvedValue({
					operationStatus: ActionOperationStatus.SUCCESS,
					errors: [],
					entities: [
						{
							id: '11',
							text: 'Backlog',
							style: {
								appearance: 'default',
							},
							transitionId: '711',
						},
					],
				});
				mockUseExecuteAtomicAction.mockReturnValue({ execute, executeFetch });

				const { openInlineEdit } = setup({
					items,
					columns,
					itemIds,
				});

				await openInlineEdit({ currentCellText: 'Done', dropdownOptionText: 'In Progress' });
				await waitFor(() => {
					expect(screen.queryByTestId('inline-edit-status')).not.toBeInTheDocument();
				});
			});

			it('shows editable dropdown cell on click when field has fetchActions', async () => {
				const itemIds = store.actions.onAddItems(items, 'jira', 'work-item');
				actionStore.storeState.setState({
					actionsByIntegration: {
						jira: {
							status: {
								actionKey: 'atlassian:work-item:update:status',
								type: 'string',
							},
						},
					},
					permissions: {
						'ari/blah': {
							someKey: { isEditable: true },
						},
					},
				});

				const executeFetch = jest.fn().mockResolvedValue({
					operationStatus: ActionOperationStatus.SUCCESS,
					errors: [],
					entities: [
						{
							id: '11',
							text: 'Backlog',
							style: {
								appearance: 'default',
							},
							transitionId: '711',
						},
					],
				});
				mockUseExecuteAtomicAction.mockReturnValue({ execute, executeFetch });

				const { openInlineEdit } = setup({
					items,
					columns,
					itemIds,
				});

				await openInlineEdit({ currentCellText: 'Done', dropdownOptionText: 'In Progress' });

				expect(executeFetch).toHaveBeenNthCalledWith(1, {});
			});

			it('fires executeFetch only once when updating cell with item picked from dropdown', async () => {
				const itemIds = store.actions.onAddItems(items, 'jira', 'work-item');
				actionStore.storeState.setState({
					actionsByIntegration: {
						jira: {
							status: {
								actionKey: 'atlassian:work-item:update:status',
								type: 'string',
							},
						},
					},
					permissions: {
						'ari/blah': {
							someKey: { isEditable: true },
						},
					},
				});

				const executeFetch = jest.fn().mockResolvedValue({
					operationStatus: ActionOperationStatus.SUCCESS,
					errors: [],
					entities: [
						{
							id: '11',
							text: 'Backlog',
							style: {
								appearance: 'default',
							},
							transitionId: '711',
						},
					],
				});
				mockUseExecuteAtomicAction.mockReturnValue({ execute, executeFetch });

				const { openInlineEdit } = setup({
					items,
					columns,
					itemIds,
				});

				await openInlineEdit({ currentCellText: 'Done', dropdownOptionText: 'Done' });

				fireEvent.click(await screen.findByText('Backlog'));
				expect(executeFetch).toHaveBeenCalledTimes(1);
			});

			it('should shows error flag when `executeFetch` fails', async () => {
				const itemIds = store.actions.onAddItems(items, 'jira', 'work-item');
				actionStore.storeState.setState({
					actionsByIntegration: {
						jira: {
							status: {
								actionKey: 'atlassian:work-item:update:status',
								type: 'string',
							},
						},
					},
					permissions: {
						'ari/blah': {
							status: { isEditable: true },
						},
					},
				});

				const executeFetch = jest.fn().mockResolvedValue({
					operationStatus: ActionOperationStatus.FAILURE,
					errors: [],
				});
				mockUseExecuteAtomicAction.mockReturnValue({ execute, executeFetch });

				const { openInlineEdit } = setup({
					items,
					columns,
					itemIds,
				});

				await openInlineEdit({ currentCellText: 'Done', dropdownOptionText: 'No options' });

				const flag = await screen.findByRole('alert');
				expect(flag).toBeInTheDocument();
			});
		});

		describe('with 2 way sync for assignee on', () => {
			const items: DatasourceDataResponseItem[] = [
				{
					ari: { data: 'ari/id1' },
					assignee: {
						data: [],
					},
				},
				{
					ari: { data: 'ari/id2' },
					assignee: {
						data: {
							atlassianUserId: '1',
							displayName: 'John Doe',
							avatarSource: 'source',
						},
					},
				},
				{
					assignee: {
						data: [],
					},
					ari: { data: 'ari/id3' },
				},
			];

			const columns: DatasourceResponseSchemaProperty[] = [
				{
					key: 'assignee',
					title: 'Assignee',
					type: 'user',
				},
			];

			const execute = jest.fn().mockResolvedValue({});

			it('shows empty Avatar on hover for user cell conditionally', async () => {
				const itemIds = store.actions.onAddItems(items, 'jira', 'work-item');
				actionStore.storeState.setState({
					actionsByIntegration: {
						jira: {
							assignee: {
								actionKey: 'atlassian:work-item:update:assignee',
								type: 'string',
							},
						},
					},
					permissions: {
						'ari/id1': {
							assignee: { isEditable: true },
						},
						'ari/id2': {
							assignee: { isEditable: true },
						},
					},
				});

				const executeFetch = jest.fn().mockResolvedValue({
					operationStatus: ActionOperationStatus.SUCCESS,
					errors: [],
				});
				mockUseExecuteAtomicAction.mockReturnValue({ execute, executeFetch });

				setup({
					items,
					columns,
					itemIds,
					visibleColumnKeys: ['assignee'],
				});

				const cell1 = within(screen.getByTestId('sometable--row-ari/id1')).getByTestId(
					'link-datasource-render-type--user',
				);

				const cell2 = within(screen.getByTestId('sometable--row-ari/id2')).getByTestId(
					'link-datasource-render-type--user',
				);

				act(() => {
					fireEvent.mouseOver(cell1);
				});

				expect(cell1).toHaveTextContent('Unassigned');
				expect(cell2).not.toHaveTextContent('Unassigned');
			});

			it('should NOT show empty Avatar on hover for user cell when is not editable', async () => {
				const itemIds = store.actions.onAddItems(items, 'jira', 'work-item');
				actionStore.storeState.setState({
					actionsByIntegration: {
						jira: {
							assignee: {
								actionKey: 'atlassian:work-item:update:assignee',
								type: 'string',
							},
						},
					},
					permissions: {
						'ari/id1': {
							assignee: { isEditable: false },
						},
					},
				});

				mockUseExecuteAtomicAction.mockReturnValue({});

				setup({
					items,
					columns,
					itemIds,
					visibleColumnKeys: ['assignee'],
				});

				const cell1 = within(screen.getByTestId('sometable--row-ari/id1')).getByTestId(
					'inline-edit-read-view',
				);

				act(() => {
					fireEvent.mouseOver(cell1);
				});

				expect(within(cell1).queryByText('Unassigned')).not.toBeInTheDocument();
			});
		});
	});

	describe('UFO metrics', () => {
		beforeEach(() => {
			jest.clearAllMocks();
		});

		describe('TableRendered', () => {
			it('should not mark Ufo experience as successful when data is loading', async () => {
				jest.useRealTimers();
				setup({
					status: 'loading',
				});

				expect(mockTableRenderUfoSuccess).not.toHaveBeenCalled();
			});
		});

		describe('TableRendered', () => {
			it('should mark Ufo experience as successful when data is loaded', async () => {
				const items: DatasourceDataResponseItem[] = [
					{ id: { data: 'id1' } },
					{
						id: {
							data: 'id2',
						},
					},
					{
						id: {
							data: 'id3',
						},
					},
				];

				const columns: DatasourceResponseSchemaProperty[] = [
					{
						key: 'id',
						title: 'ID',
						type: 'string',
					},
				];

				setup({
					items,
					columns,
				});

				expect(mockTableRenderUfoSuccess).toHaveBeenCalled();
			});
		});

		describe('ColumnPickerRendered', () => {
			it('should mark Ufo experience as started when column picker is opened', async () => {
				const items: DatasourceDataResponseItem[] = [
					{ id: { data: 'id1' } },
					{
						id: {
							data: 'id2',
						},
					},
					{
						id: {
							data: 'id3',
						},
					},
				];

				const columns: DatasourceResponseSchemaProperty[] = [
					{
						key: 'id',
						title: 'ID',
						type: 'string',
					},
				];

				const { openColumnPicker } = setup({
					items,
					columns,
				});

				await openColumnPicker();

				expect(mockColumnPickerUfoStart).toHaveBeenCalledTimes(1);
				expect(mockColumnPickerUfoAddMetadata).toHaveBeenCalledTimes(1);
			});
		});

		describe('InlineEditRendered', () => {
			describe('with 2 way sync for priority on', () => {
				const item1: Icon = { label: 'Blocker', text: 'Blocker', id: '6', source: 'source' };

				const items: DatasourceDataResponseItem[] = [
					{
						priority: {
							data: item1,
						},
						ari: { data: 'ari/id' },
					},
					{
						priority: {
							data: { label: 'Major', text: 'Major', id: '5', source: 'source' },
						},
						ari: { data: 'ari/id2' },
					},
					{
						priority: {
							data: { label: 'High', text: 'High', id: '4', source: 'source' },
						},
						ari: { data: 'ari/id3' },
					},
				];

				const columns: DatasourceResponseSchemaProperty[] = [
					{
						key: 'priority',
						title: 'Priority',
						type: 'icon',
					},
				];

				const execute = jest.fn().mockResolvedValue({});

				it('should mark Ufo experience as started when inline edit of icon (priority) is opened', async () => {
					const itemIds = store.actions.onAddItems(items, 'jira', 'work-item');
					actionStore.storeState.setState({
						actionsByIntegration: {
							jira: {
								priority: {
									actionKey: 'atlassian:work-item:update:priority',
									type: 'string',
								},
							},
						},
						permissions: {
							'ari/id': {
								priority: { isEditable: true },
							},
						},
					});

					const executeFetch = jest.fn().mockResolvedValue({});
					mockUseExecuteAtomicAction.mockReturnValue({ execute, executeFetch });

					const { openInlineEdit } = setup({
						items,
						columns,
						itemIds,
					});

					await openInlineEdit({
						currentCellText: 'Blocker',
						dropdownOptionText: 'Major',
					});

					expect(mockInlineEditUfoStart).toHaveBeenCalledTimes(1);

					await waitFor(() => {
						expect(mockInlineEditUfoSuccess).toHaveBeenCalledTimes(1);
					});
					expect(mockInlineEditUfoFailure).toHaveBeenCalledTimes(0);
				});

				it('should mark Ufo experience as failure when executeFetch fails', async () => {
					const itemIds = store.actions.onAddItems(items, 'jira', 'work-item');
					actionStore.storeState.setState({
						actionsByIntegration: {
							jira: {
								priority: {
									actionKey: 'atlassian:work-item:update:priority',
									type: 'string',
								},
							},
						},
						permissions: {
							'ari/id': {
								priority: { isEditable: true },
							},
						},
					});

					const executeFetch = jest.fn().mockResolvedValue({
						operationStatus: ActionOperationStatus.FAILURE,
						errors: [],
					});
					mockUseExecuteAtomicAction.mockReturnValue({ execute, executeFetch });

					const { openInlineEdit, findByText } = setup({
						items,
						columns,
						itemIds,
					});

					await openInlineEdit({
						currentCellText: 'Blocker',
						dropdownOptionText: 'Major',
					});

					expect(mockInlineEditUfoStart).toHaveBeenCalledTimes(1);
					await waitFor(() => {
						expect(mockInlineEditUfoFailure).toHaveBeenCalledTimes(1);
					});

					// Check the error flag also displays!
					expect(await findByText('We’re having trouble fetching options')).toBeInTheDocument();
				});

				it('does not allow allows selecting option if it does not have an id', async () => {
					const itemIds = store.actions.onAddItems(items, 'jira', 'work-item');
					actionStore.storeState.setState({
						actionsByIntegration: {
							jira: {
								priority: {
									actionKey: 'atlassian:work-item:update:priority',
									type: 'string',
								},
							},
						},
						permissions: {
							'ari/id': {
								priority: { isEditable: true },
							},
						},
					});

					const executeFetch = jest.fn().mockResolvedValue({
						operationStatus: ActionOperationStatus.SUCCESS,
						errors: [],
						entities: [
							{
								source:
									'https://jcoppinger-jwm.jira-dev.com/images/icons/priorities/highest_new.svg',
								label: 'PriorityWithoutId',
								text: 'PriorityWithoutId',
							},
							{
								source:
									'https://jcoppinger-jwm.jira-dev.com/images/icons/priorities/highest_new.svg',
								label: 'PriorityWithId',
								text: 'PriorityWithId',
								id: '1',
							},
						],
					});
					mockUseExecuteAtomicAction.mockReturnValue({ execute, executeFetch });

					const { findByText } = setup({
						items,
						columns,
						itemIds,
					});

					const priorityCell = await findByText('Blocker');

					// open dropdown
					await act(async () => {
						fireEvent.click(priorityCell);
					});

					expect(await findByText('PriorityWithId')).toBeInTheDocument();
					expect(screen.queryByText('PriorityWithoutId')).not.toBeInTheDocument();
				});
			});

			describe('with 2 way sync for status on', () => {
				const items: DatasourceDataResponseItem[] = [
					{
						status: {
							data: { text: 'Done' },
						},
						ari: { data: 'ari/blah' },
					},
					{
						status: {
							data: { text: 'To Do' },
						},
						ari: { data: 'ari/id2' },
					},
					{
						status: {
							data: { text: 'In Progress' },
						},
						ari: { data: 'ari/id3' },
					},
				];

				const columns: DatasourceResponseSchemaProperty[] = [
					{
						key: 'status',
						title: 'Status',
						type: 'status',
					},
				];

				const execute = jest.fn().mockResolvedValue({});

				it('should mark Ufo experience as started when inline edit is opened', async () => {
					const itemIds = store.actions.onAddItems(items, 'jira', 'work-item');
					actionStore.storeState.setState({
						actionsByIntegration: {
							jira: {
								status: {
									actionKey: 'atlassian:work-item:update:status',
									type: 'string',
								},
							},
						},
						permissions: {
							'ari/blah': {
								status: { isEditable: true },
							},
						},
					});

					const executeFetch = jest.fn().mockResolvedValue({});
					mockUseExecuteAtomicAction.mockReturnValue({ execute, executeFetch });

					const { openInlineEdit } = setup({
						items,
						columns,
						itemIds,
					});

					await openInlineEdit({ currentCellText: 'Done', dropdownOptionText: 'No options' });

					expect(mockInlineEditUfoStart).toHaveBeenCalledTimes(1);
				});

				it('should mark Ufo experience as successful when options have loaded', async () => {
					const itemIds = store.actions.onAddItems(items, 'jira', 'work-item');
					actionStore.storeState.setState({
						actionsByIntegration: {
							jira: {
								status: {
									actionKey: 'atlassian:work-item:update:status',
									type: 'string',
								},
							},
						},
						permissions: {
							'ari/blah': {
								status: { isEditable: true },
							},
						},
					});

					const executeFetch = jest.fn().mockResolvedValue({
						operationStatus: ActionOperationStatus.SUCCESS,
						errors: [],
						entities: [
							{
								id: '11',
								text: 'Backlog',
								style: {
									appearance: 'default',
								},
								transitionId: '711',
							},
						],
					});
					mockUseExecuteAtomicAction.mockReturnValue({ execute, executeFetch });

					const { openInlineEdit } = setup({
						items,
						columns,
						itemIds,
					});

					await openInlineEdit({ currentCellText: 'Done', dropdownOptionText: 'Backlog' });

					expect(mockInlineEditUfoStart).toHaveBeenCalledTimes(1);
					await waitFor(() => {
						expect(mockInlineEditUfoSuccess).toHaveBeenCalledTimes(1);
					});
				});

				it('should mark Ufo experience as failure when executeFetch fails', async () => {
					const itemIds = store.actions.onAddItems(items, 'jira', 'work-item');
					actionStore.storeState.setState({
						actionsByIntegration: {
							jira: {
								status: {
									actionKey: 'atlassian:work-item:update:status',
									type: 'string',
								},
							},
						},
						permissions: {
							'ari/blah': {
								status: { isEditable: true },
							},
						},
					});

					const executeFetch = jest.fn().mockResolvedValue({
						operationStatus: ActionOperationStatus.FAILURE,
						errors: [],
					});
					mockUseExecuteAtomicAction.mockReturnValue({ execute, executeFetch });

					const { openInlineEdit } = setup({
						items,
						columns,
						itemIds,
					});

					await openInlineEdit({ currentCellText: 'Done', dropdownOptionText: 'No options' });

					expect(mockInlineEditUfoStart).toHaveBeenCalledTimes(1);
					await waitFor(() => {
						expect(mockInlineEditUfoFailure).toHaveBeenCalledTimes(1);
					});
				});
			});
		});
	});
});
