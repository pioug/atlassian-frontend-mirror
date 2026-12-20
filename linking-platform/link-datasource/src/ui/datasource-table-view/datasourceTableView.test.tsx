import React from 'react';

import { fireEvent, render, waitFor } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { defaultRegistry } from 'react-sweet-state';

import AnalyticsListener from '@atlaskit/analytics-next/AnalyticsListener';
import { SmartCardProvider } from '@atlaskit/link-provider/smart-card-provider';
import { useSmartCardContext } from '@atlaskit/link-provider/use-smart-card-context';
import '@atlaskit/link-test-helpers/jest/to-be-fired-with-analytic-event-once';
import { asMock } from '@atlaskit/link-test-helpers/jest/as-mock';
import type {
	DatasourceDataResponseItem,
	DatasourceTableStatusType,
} from '@atlaskit/linking-types/datasource';
import { Text } from '@atlaskit/primitives/compiled/text';
import type { ConcurrentExperience } from '@atlaskit/ufo/concurrent-experience';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { EVENT_CHANNEL } from '../../analytics/constants';
import type { DatasourceRenderSuccessAttributesType } from '../../analytics/generated/analytics.types';
import { DatasourceExperienceIdProvider } from '../../contexts/datasource-experience-id/datasource-experience-id-provider';
import {
	type DatasourceTableState,
	useDatasourceTableState,
} from '../../hooks/useDatasourceTableState';
import { Store } from '../../state';
import { ASSETS_LIST_OF_LINKS_DATASOURCE_ID } from '../assets-modal';
import * as assetsReferenceGate from '../assets-modal/is-assets-reference-attribute-feature-enabled';
import { LoadingError } from '../common/error-state/loading-error';
import * as issueLikeModule from '../issue-like-table/issue-like-data-table-view';
import { type IssueLikeDataTableViewProps } from '../issue-like-table/types';
import { useIsOnScreen } from '../issue-like-table/useIsOnScreen';
import { JIRA_LIST_OF_LINKS_DATASOURCE_ID } from '../jira-issues-modal';
import { DatasourceTableView } from './datasourceTableView';
import { type DatasourceTableViewProps } from './types';

jest.mock('../../hooks/useDatasourceTableState');
jest.mock('../issue-like-table/useIsOnScreen');
jest.mock('@atlaskit/link-provider/use-smart-card-context', () => ({
	...jest.requireActual('@atlaskit/link-provider/use-smart-card-context'),
	useSmartCardContext: jest.fn(),
}));

const mockTableRenderUfoStart = jest.fn();
const mockTableRenderUfoSuccess = jest.fn();
const mockTableRenderUfoFailure = jest.fn();
const mockTableRenderUfoAddMetadata = jest.fn();

const mockColumnPickerRenderUfoFailure = jest.fn();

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
						start: mockTableRenderUfoStart,
						success: mockTableRenderUfoSuccess,
						failure: mockTableRenderUfoFailure,
						addMetadata: mockTableRenderUfoAddMetadata,
					};
				}
				if (experienceId === 'column-picker-rendered') {
					return {
						failure: mockColumnPickerRenderUfoFailure,
					};
				}
			}),
		})),
}));

jest.mock('@atlaskit/outbound-auth-flow-client/auth', () => ({
	...jest.requireActual('@atlaskit/outbound-auth-flow-client/auth'),
	__esModule: true,
	auth: (url: string) => {
		if (url === 'test.success.url') {
			return Promise.resolve();
		}

		return Promise.reject();
	},
}));

const testRefreshButtonLabel = 'Test refresh button';
jest.mock('../common/error-state/loading-error', () => ({
	...jest.requireActual('../common/error-state/loading-error'),
	LoadingError: jest.fn(({ onRefresh, url }) => (
		<div>
			<div>Unable to load items</div>
			<button onClick={onRefresh}>{testRefreshButtonLabel}</button>
			<div>URL is: {url}</div>
		</div>
	)),
}));

jest.mock('../common/error-state/no-results', () => ({
	...jest.requireActual('../common/error-state/no-results'),
	NoResults: jest.fn(({ onRefresh }) => (
		<div>
			<div>We couldn't find anything matching your search</div>
			{onRefresh && <button onClick={onRefresh}>{testRefreshButtonLabel}</button>}
		</div>
	)),
}));

const onAnalyticFireEvent = jest.fn();

const defaultMockResponseItems: DatasourceDataResponseItem[] = [
	{
		myColumn: {
			data: 'some-value',
		},
		id: {
			data: 'some-id1',
		},
		ari: {
			data: 'some-id1',
		},
	},
];

const setup = (
	stateOverride: Partial<DatasourceTableState> & {
		onVisibleColumnKeysChange?: ((visibleColumnKeys: string[]) => void) | null;
		responseItems?: DatasourceDataResponseItem[];
		visibleColumnKeys?: string[] | null;
	} = {},
	propsOverride: Partial<DatasourceTableViewProps> = {},
) => {
	const { visibleColumnKeys, onVisibleColumnKeysChange, responseItems } = stateOverride;

	const mockReset = jest.fn();
	const mockResponseItems = responseItems || defaultMockResponseItems;

	asMock(useDatasourceTableState).mockReturnValue({
		reset: mockReset,
		status: 'resolved',
		onNextPage: jest.fn(),
		loadDatasourceDetails: jest.fn(),
		hasNextPage: false,
		responseItemIds: mockResponseItems.map((item) => item.ari?.data),
		responseItems: mockResponseItems,
		totalCount: mockResponseItems.length,
		columns: [
			{ key: 'myColumn', title: 'My Column', type: 'string' },
			{ key: 'id', title: 'Id' },
		],
		defaultVisibleColumnKeys: ['myColumn'],
		extensionKey: 'jira-object-provider',
		destinationObjectTypes: ['issue'],
		...(stateOverride || {}),
	} as DatasourceTableState);

	const renderResult = render(
		<DatasourceTableView
			datasourceId={'some-datasource-id'}
			parameters={{
				cloudId: 'some-cloud-id',
				jql: 'some-jql-query',
			}}
			visibleColumnKeys={
				visibleColumnKeys === null
					? undefined
					: visibleColumnKeys || ['visible-column-1', 'visible-column-2']
			}
			onVisibleColumnKeysChange={
				onVisibleColumnKeysChange === null ? undefined : onVisibleColumnKeysChange || jest.fn()
			}
			{...propsOverride}
		/>,
		{
			wrapper: ({ children }) => (
				<AnalyticsListener channel={EVENT_CHANNEL} onEvent={onAnalyticFireEvent}>
					<DatasourceExperienceIdProvider>
						<SmartCardProvider>
							<IntlProvider locale="en">{children}</IntlProvider>
						</SmartCardProvider>
					</DatasourceExperienceIdProvider>
				</AnalyticsListener>
			),
		},
	);

	return { mockReset, ...renderResult };
};

const setupAssetsTable = (
	stateOverride: Partial<DatasourceTableState> & {
		onVisibleColumnKeysChange?: ((visibleColumnKeys: string[]) => void) | null;
		responseItems?: DatasourceDataResponseItem[];
		visibleColumnKeys?: string[] | null;
	} = {},
	propsOverride: Partial<DatasourceTableViewProps> = {},
) => {
	const { visibleColumnKeys, onVisibleColumnKeysChange, responseItems } = stateOverride;

	const mockReset = jest.fn();
	const mockResponseItems = responseItems || defaultMockResponseItems;

	asMock(useDatasourceTableState).mockReturnValue({
		reset: mockReset,
		status: 'resolved',
		onNextPage: jest.fn(),
		loadDatasourceDetails: jest.fn(),
		hasNextPage: false,
		responseItemIds: mockResponseItems.map((item) => item.ari?.data),
		responseItems: mockResponseItems,
		totalCount: responseItems?.length || 2,
		columns: [
			{ key: 'myColumn', title: 'My Column', type: 'string' },
			{ key: 'id', title: 'Id' },
		],
		defaultVisibleColumnKeys: ['myColumn'],
		extensionKey: 'jsm-cmdb-gateway',
		destinationObjectTypes: ['assets'],
		...(stateOverride || {}),
	} as DatasourceTableState);

	const renderResult = render(
		<AnalyticsListener channel={EVENT_CHANNEL} onEvent={onAnalyticFireEvent}>
			<IntlProvider locale="en">
				<DatasourceTableView
					datasourceId={ASSETS_LIST_OF_LINKS_DATASOURCE_ID}
					parameters={{
						workspaceId: 'workspaceId',
						aql: 'name like a',
						schemaId: '2',
					}}
					visibleColumnKeys={
						visibleColumnKeys === null
							? undefined
							: visibleColumnKeys || ['visible-column-1', 'visible-column-2']
					}
					onVisibleColumnKeysChange={
						onVisibleColumnKeysChange === null ? undefined : onVisibleColumnKeysChange || jest.fn()
					}
					{...propsOverride}
				/>
			</IntlProvider>
		</AnalyticsListener>,
		{
			wrapper: ({ children }) => <SmartCardProvider>{children}</SmartCardProvider>,
		},
	);

	return { mockReset, ...renderResult };
};

describe('DatasourceTableView', () => {
	const store = defaultRegistry.getStore(Store, 'datasource');

	beforeEach(() => {
		store.storeState.resetState();
		jest.clearAllMocks();
		// Default to "normal" (non-PDF) render mode for most tests.
		// PDF render mode (shouldControlDataExport: true) should be opt-in per test.
		asMock(useSmartCardContext).mockReturnValue({
			value: {
				shouldControlDataExport: false,
			},
		} as any);
	});

	it('should call IssueLikeDataTableView with right props', () => {
		store.actions.onAddItems(defaultMockResponseItems, 'jira', 'work-item');

		// Not exactly "correct" way of testing with React Testing Library,
		// But in this case 4 props we want to check are just passed through and
		// the only way to test them would be to test how they affect UI
		// which is already tested in IssueLikeDataTableView unit tests
		const IssueLikeDataTableViewConstructorSpy = jest.spyOn(
			issueLikeModule,
			'IssueLikeDataTableView',
		);
		const mockOnColumnResize = jest.fn();
		const mockOnWrappedColumnChange = jest.fn();
		const { getByTestId } = setup(
			{
				visibleColumnKeys: ['myColumn'],
				responseItems: defaultMockResponseItems,
			},
			{
				columnCustomSizes: { myColumn: 67 },
				wrappedColumnKeys: ['myColumn'],
				onColumnResize: mockOnColumnResize,
				onWrappedColumnChange: mockOnWrappedColumnChange,
			},
		);

		expect(getByTestId('myColumn-column-heading')).toHaveTextContent('My Column');
		expect(getByTestId('datasource-table-view--row-some-id1')).toHaveTextContent('some-value');

		expect(IssueLikeDataTableViewConstructorSpy).toHaveBeenCalled();
		// @ts-expect-error - TS2532 - Value may be undefined.
		const issueLikeDataTableViewProps = IssueLikeDataTableViewConstructorSpy.mock
			.calls[0][0] as IssueLikeDataTableViewProps;

		expect(issueLikeDataTableViewProps).toEqual(
			expect.objectContaining({
				columnCustomSizes: { myColumn: 67 },
				wrappedColumnKeys: ['myColumn'],
				onColumnResize: mockOnColumnResize,
				onWrappedColumnChange: mockOnWrappedColumnChange,
			}),
		);
		expect(issueLikeDataTableViewProps.onWrappedColumnsChange).toBeUndefined();
	});

	it('should pass onWrappedColumnsChange through', () => {
		store.actions.onAddItems(defaultMockResponseItems, 'jira', 'work-item');

		const IssueLikeDataTableViewConstructorSpy = jest.spyOn(
			issueLikeModule,
			'IssueLikeDataTableView',
		);
		const mockOnWrappedColumnsChange = jest.fn();
		setup(
			{
				visibleColumnKeys: ['myColumn'],
				responseItems: defaultMockResponseItems,
			},
			{
				onWrappedColumnsChange: mockOnWrappedColumnsChange,
			},
		);

		// @ts-expect-error - TS2532 - Value may be undefined.
		const issueLikeDataTableViewProps = IssueLikeDataTableViewConstructorSpy.mock
			.calls[0][0] as IssueLikeDataTableViewProps;

		expect(issueLikeDataTableViewProps.onWrappedColumnsChange).toBe(mockOnWrappedColumnsChange);
	});

	it('should call useDatasourceTableState with the correct arguments', () => {
		setup();

		expect(useDatasourceTableState).toHaveBeenCalledWith({
			datasourceId: 'some-datasource-id',
			parameters: {
				cloudId: 'some-cloud-id',
				jql: 'some-jql-query',
			},
			fieldKeys: ['visible-column-1', 'visible-column-2'],
		});
	});

	it('should call onVisibleColumnKeysChange with defaultVisibleColumnKeys if no visibleColumnKeys are received from props', () => {
		const onVisibleColumnKeysChange = jest.fn();
		const { getByTestId } = setup({
			onVisibleColumnKeysChange,
			visibleColumnKeys: null,
		});

		expect(getByTestId('myColumn-column-heading')).toHaveTextContent('My Column');
		expect(onVisibleColumnKeysChange).toHaveBeenCalledWith(['myColumn']);
	});

	it('should NOT call onVisibleColumnKeysChange with defaultVisibleColumnKeys if visibleColumnKeys are received from props', () => {
		const onVisibleColumnKeysChange = jest.fn();
		setup({
			visibleColumnKeys: ['myColumn'],
			onVisibleColumnKeysChange,
		});

		expect(onVisibleColumnKeysChange).not.toHaveBeenCalled();
	});

	it('should NOT call onVisibleColumnKeysChange with defaultVisibleColumnKeys if no defaultVisibleColumnKeys are returned from hook', () => {
		const onVisibleColumnKeysChange = jest.fn();
		setup({
			defaultVisibleColumnKeys: [],
			onVisibleColumnKeysChange,
		});

		expect(onVisibleColumnKeysChange).not.toHaveBeenCalled();
	});

	it('should wait for data AND columns before rendering table', () => {
		const { queryByTestId } = setup({
			columns: [],
			status: 'loading',
			visibleColumnKeys: ['myColumn'],
		});

		expect(queryByTestId('datasource-table-view')).toBe(null);
		expect(queryByTestId('datasource-table-view-skeleton')).toBeInTheDocument();
	});

	describe('scrollable container height', () => {
		it('should render IssueLikeDataTableView with the supplied height', () => {
			store.actions.onAddItems(defaultMockResponseItems, 'jira', 'work-item');
			const IssueLikeDataTableViewConstructorSpy = jest.spyOn(
				issueLikeModule,
				'IssueLikeDataTableView',
			);
			const { getByTestId } = setup(
				{
					visibleColumnKeys: ['myColumn'],
					responseItems: defaultMockResponseItems,
				},
				{
					scrollableContainerHeight: 500,
				},
			);

			expect(getComputedStyle(getByTestId('issue-like-table-container')).maxHeight).toEqual(
				'500px',
			);

			expect(IssueLikeDataTableViewConstructorSpy).toHaveBeenCalled();
			// @ts-expect-error - TS2532 - Value may be undefined.
			const issueLikeDataTableViewProps = IssueLikeDataTableViewConstructorSpy.mock
				.calls[0][0] as IssueLikeDataTableViewProps;

			expect(issueLikeDataTableViewProps).toEqual(
				expect.objectContaining({
					scrollableContainerHeight: 500,
				}),
			);
		});

		it('should render IssueLikeDataTableView with the default height when scrollableContainerHeight is not specified', () => {
			store.actions.onAddItems(defaultMockResponseItems, 'jira', 'work-item');
			const IssueLikeDataTableViewConstructorSpy = jest.spyOn(
				issueLikeModule,
				'IssueLikeDataTableView',
			);
			const { getByTestId } = setup({
				visibleColumnKeys: ['myColumn'],
				responseItems: defaultMockResponseItems,
			});

			expect(getComputedStyle(getByTestId('issue-like-table-container')).maxHeight).toEqual(
				'590px',
			);

			expect(IssueLikeDataTableViewConstructorSpy).toHaveBeenCalled();
			// @ts-expect-error - TS2532 - Value may be undefined.
			const issueLikeDataTableViewProps = IssueLikeDataTableViewConstructorSpy.mock
				.calls[0][0] as IssueLikeDataTableViewProps;

			expect(issueLikeDataTableViewProps).toEqual(
				expect.objectContaining({
					scrollableContainerHeight: 590,
				}),
			);
		});
	});

	it('passes sorting callback to IssueLikeDataTableView for read-only Jira table', () => {
		const issueLikeDataTableViewConstructorSpy = jest.spyOn(
			issueLikeModule,
			'IssueLikeDataTableView',
		);

		setup(
			{
				onVisibleColumnKeysChange: null,
				visibleColumnKeys: ['myColumn'],
				responseItems: defaultMockResponseItems,
			},
			{
				datasourceId: JIRA_LIST_OF_LINKS_DATASOURCE_ID,
			},
		);

		expect(issueLikeDataTableViewConstructorSpy).toHaveBeenCalled();
		// @ts-expect-error - TS2532 - Value may be undefined.
		const issueLikeDataTableViewProps = issueLikeDataTableViewConstructorSpy.mock
			.calls[0][0] as IssueLikeDataTableViewProps;

		expect(issueLikeDataTableViewProps).toEqual(
			expect.objectContaining({
				onColumnSort: expect.any(Function),
				sortState: undefined,
			}),
		);
	});

	it('updates datasource parameters when sorting a jira column', async () => {
		const { getByTestId } = setup(
			{
				onVisibleColumnKeysChange: null,
				visibleColumnKeys: ['myColumn'],
				responseItems: defaultMockResponseItems,
			},
			{
				datasourceId: JIRA_LIST_OF_LINKS_DATASOURCE_ID,
				parameters: {
					cloudId: 'some-cloud-id',
					jql: 'project = TEST',
				},
			},
		);

		getByTestId('myColumn-column-sort-button').click();

		await waitFor(() => {
			expect(useDatasourceTableState).toHaveBeenLastCalledWith({
				datasourceId: JIRA_LIST_OF_LINKS_DATASOURCE_ID,
				parameters: {
					cloudId: 'some-cloud-id',
					jql: 'project = TEST ORDER BY myColumn ASC',
				},
				fieldKeys: ['myColumn'],
			});
		});
	});

	it('restores original parameters after cycling ASC -> DESC -> default', async () => {
		const { getByTestId } = setup(
			{
				onVisibleColumnKeysChange: null,
				visibleColumnKeys: ['myColumn'],
				responseItems: defaultMockResponseItems,
			},
			{
				datasourceId: JIRA_LIST_OF_LINKS_DATASOURCE_ID,
				parameters: {
					cloudId: 'some-cloud-id',
					jql: 'project = TEST ORDER BY priority ASC',
				},
			},
		);

		const sortButton = getByTestId('myColumn-column-sort-button');
		sortButton.click();
		sortButton.click();
		sortButton.click();

		await waitFor(() => {
			expect(useDatasourceTableState).toHaveBeenLastCalledWith({
				datasourceId: JIRA_LIST_OF_LINKS_DATASOURCE_ID,
				parameters: {
					cloudId: 'some-cloud-id',
					jql: 'project = TEST ORDER BY priority ASC',
				},
				fieldKeys: ['myColumn'],
			});
		});
	});

	it('should render IssueLikeDataTableView without a height limit for PDF rendering', () => {
		store.actions.onAddItems(defaultMockResponseItems, 'jira', 'work-item');
		asMock(useSmartCardContext).mockReturnValue({
			value: {
				shouldControlDataExport: true,
			},
		} as any);
		const IssueLikeDataTableViewConstructorSpy = jest.spyOn(
			issueLikeModule,
			'IssueLikeDataTableView',
		);
		setup(
			{
				visibleColumnKeys: ['myColumn'],
				responseItems: defaultMockResponseItems,
			},
			{
				scrollableContainerHeight: 500,
			},
		);

		expect(IssueLikeDataTableViewConstructorSpy).toHaveBeenCalled();
		// @ts-expect-error - TS2532 - Value may be undefined.
		const issueLikeDataTableViewProps = IssueLikeDataTableViewConstructorSpy.mock
			.calls[0][0] as IssueLikeDataTableViewProps;

		expect(issueLikeDataTableViewProps).toEqual(
			expect.objectContaining({
				scrollableContainerHeight: undefined,
			}),
		);
	});

	it('should render table footer', () => {
		const { getByTestId } = setup();

		expect(getByTestId('table-footer')).toBeInTheDocument();
	});

	it('should render the powered by JSM Assets link with Assets DatasourceId', async () => {
		const { queryByTestId } = setupAssetsTable();
		const assetsLink = queryByTestId('powered-by-jsm-assets-link');

		expect(assetsLink).toBeInTheDocument();
	});

	it('should fire ui.link.clicked.poweredBy when Assets link is clicked', async () => {
		const { findByTestId } = setupAssetsTable();
		const assetsLink = await findByTestId('powered-by-jsm-assets-link');
		expect(assetsLink).toBeInTheDocument();

		await assetsLink.click();
		await waitFor(() => {
			expect(onAnalyticFireEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					payload: expect.objectContaining({
						action: 'clicked',
						actionSubject: 'link',
						actionSubjectId: 'poweredBy',
						eventType: 'ui',
						attributes: {
							componentHierarchy: 'datasourceTable',
							extensionKey: 'jsm-cmdb-gateway',
						},
					}),
				}),
				EVENT_CHANNEL,
			);
		});
	});

	it('should not render the powered by JSM Assets link on footer if datasource is not Assets', async () => {
		const { queryByTestId } = setup();
		const assetsLink = queryByTestId('powered-by-jsm-assets-link');

		expect(assetsLink).not.toBeInTheDocument();
	});

	it('should not call reset() on initial load (only when parameters change)', () => {
		const { mockReset } = setup();
		expect(mockReset).not.toHaveBeenCalled();
	});

	it('should call reset() when parameters change', () => {
		const { rerender, mockReset } = setup();

		const newParameters = {
			cloudId: 'new-cloud-id',
			jql: 'some-jql-query',
		};

		rerender(
			<DatasourceTableView
				datasourceId={'some-datasource-id'}
				parameters={newParameters}
				visibleColumnKeys={['visible-column-1', 'visible-column-2']}
				onVisibleColumnKeysChange={jest.fn()}
			/>,
		);

		expect(mockReset).toHaveBeenCalledTimes(1);
	});

	it('should call reset() when refresh button is preset', () => {
		const { getByRole, mockReset } = setup();

		asMock(mockReset).mockReset();

		getByRole('button', { name: 'Refresh' }).click();

		expect(mockReset).toHaveBeenCalledTimes(1);
		expect(mockReset).toHaveBeenCalledWith({
			shouldForceRequest: true,
			shouldResetColumns: false,
		});
	});

	it('should call reset() with shouldResetColumns to be true when Assets Table', () => {
		const { getByRole, mockReset } = setupAssetsTable();
		asMock(mockReset).mockReset();
		getByRole('button', { name: 'Refresh' }).click();
		expect(mockReset).toHaveBeenCalledTimes(1);
		expect(mockReset).toHaveBeenCalledWith({
			shouldForceRequest: true,
			shouldResetColumns: true,
		});
	});

	it('should not show duplicate response items when a new column is added', () => {
		const { rerender, getByTestId } = setup({
			visibleColumnKeys: ['title'],
			responseItems: [
				{
					title: {
						data: 'title1',
					},
					id: {
						data: 'id1',
					},
					date: {
						data: 'date1',
					},
				},
			],
		});

		// check there is 1 response item
		expect(getByTestId('item-count').textContent).toEqual('1 item');

		// rerender the component with the new column added
		rerender(
			<DatasourceTableView
				datasourceId={'some-datasource-id'}
				parameters={{
					cloudId: 'some-cloud-id',
					jql: 'some-jql-query',
				}}
				visibleColumnKeys={['title', 'id']}
				onVisibleColumnKeysChange={jest.fn()}
			/>,
		);

		// ensure hook is called with the new column
		expect(useDatasourceTableState).toHaveBeenCalledWith({
			datasourceId: 'some-datasource-id',
			parameters: {
				cloudId: 'some-cloud-id',
				jql: 'some-jql-query',
			},
			fieldKeys: ['title', 'id'],
		});

		// check there is still only 1 response item
		expect(getByTestId('item-count').textContent).toEqual('1 item');
	});

	it.each([
		['should', true, true],
		['should not', true, false],
		['should not', false, true],
		['should not', false, false],
	])(
		`%p call onNextPage when hasNextPage is %p and isLastItemVisible is %p`,
		(outcome, hasNextPage, isLastItemVisible) => {
			asMock(useIsOnScreen).mockReturnValue(isLastItemVisible);
			const onNextPage = jest.fn();

			setup({ hasNextPage, onNextPage });

			if (outcome === 'should') {
				expect(onNextPage).toHaveBeenCalled();
			} else {
				expect(onNextPage).not.toHaveBeenCalled();
			}
		},
	);

	describe('resolved results with unavailable columns', () => {
		it('shows column recovery instructions without refresh', () => {
			const { queryByTestId } = setup({ columns: [] });

			expect(asMock(LoadingError).mock.calls[0][0]).toEqual(
				expect.objectContaining({
					errorType: 'missing-columns',
					unavailableColumnKeys: ['visible-column-1', 'visible-column-2'],
				}),
			);
			expect(queryByTestId('datasource-table-view-skeleton')).not.toBeInTheDocument();
			expect(asMock(LoadingError).mock.calls[0][0].onRefresh).toBeUndefined();
		});

		it.each<DatasourceTableStatusType>(['empty', 'loading'])(
			'keeps loading while status is %s',
			(status) => {
				const { getByTestId, queryByText } = setup({ columns: [], status });
				expect(getByTestId('datasource-table-view-skeleton')).toBeInTheDocument();
				expect(queryByText('Unable to load items')).not.toBeInTheDocument();
			},
		);
	});

	describe('when an error on /data request occurs', () => {
		it('should show an error message on request failure', () => {
			const url = 'https://www.atlassian.com/test-url';
			const { getByRole, getByText, mockReset } = setup(
				{
					status: 'rejected',
				},
				{ url },
			);

			expect(getByText(`URL is: ${url}`)).toBeInTheDocument();

			expect(getByText('Unable to load items')).toBeInTheDocument();

			getByRole('button', { name: testRefreshButtonLabel }).click();
			expect(mockReset).toHaveBeenCalledTimes(1);
			expect(mockReset).toHaveBeenCalledWith({ shouldForceRequest: true });
		});

		it('should show an no results message on 403 response', () => {
			const { getByText } = setup({ status: 'forbidden' });

			expect(getByText("We couldn't find anything matching your search")).toBeInTheDocument();
		});
	});

	describe('when the request resolves with no items', () => {
		const setupWithNoItems = () =>
			setup({
				status: 'resolved',
				visibleColumnKeys: ['myColumn'],
				responseItems: [],
				totalCount: 0,
			});

		it('should keep the table headers and footer and show the no results view in place of the rows', () => {
			const { getByText, getByTestId } = setupWithNoItems();

			expect(getByText("We couldn't find anything matching your search")).toBeInTheDocument();
			expect(getByTestId('datasource-table-view--head')).toBeInTheDocument();
			expect(getByTestId('datasource-table-view--no-results-row')).toBeInTheDocument();
			expect(getByTestId('table-footer')).toBeInTheDocument();
		});

		it('should show a zero item count in the footer', () => {
			const { getByTestId } = setupWithNoItems();

			expect(getByTestId('item-count').textContent).toEqual('0 items');
		});

		it('should replace the whole table with the no results view when there are no columns', () => {
			const { getByText, queryByTestId } = setup({
				status: 'resolved',
				visibleColumnKeys: ['myColumn'],
				responseItems: [],
				totalCount: 0,
				columns: [],
			});

			expect(getByText("We couldn't find anything matching your search")).toBeInTheDocument();
			expect(queryByTestId('datasource-table-view--head')).not.toBeInTheDocument();
		});
	});

	describe('host empty-state rendering', () => {
		it('replaces the whole empty table and reports completion', () => {
			const onRequestSettled = jest.fn();
			const { queryByTestId, getByText } = setup(
				{ responseItems: [], totalCount: 0 },
				{
					onRequestSettled,
					renderEmptyState: () => <Text as="p">Refine this search</Text>,
				},
			);
			expect(getByText('Refine this search')).toBeInTheDocument();
			expect(queryByTestId('datasource-table-view')).not.toBeInTheDocument();
			expect(queryByTestId('datasource-table-view--no-results-row')).not.toBeInTheDocument();
			expect(onRequestSettled).toHaveBeenCalledWith({
				status: 'resolved',
				itemAris: [],
				itemCount: 0,
				totalCount: 0,
			});
		});

		it('renders the host empty state without a completion callback', () => {
			const { getByText } = setup(
				{ responseItems: [], totalCount: 0 },
				{ renderEmptyState: () => <Text as="p">No matching items</Text> },
			);
			expect(getByText('No matching items')).toBeInTheDocument();
		});

		it('keeps access failures distinct from an empty result', () => {
			const renderEmptyState = jest.fn();
			setup({ status: 'unauthorized', responseItems: [] }, { renderEmptyState });
			expect(renderEmptyState).not.toHaveBeenCalled();
		});
	});

	describe('onRequestSettled', () => {
		const rerenderWithState = (
			rerender: (ui: React.ReactElement) => void,
			stateOverride: Partial<DatasourceTableState>,
			onRequestSettled: DatasourceTableViewProps['onRequestSettled'],
		) => {
			asMock(useDatasourceTableState).mockReturnValue({
				// @ts-expect-error - TS2532 - Value may be undefined.
				...asMock(useDatasourceTableState).mock.results[0].value,
				...stateOverride,
			});
			rerender(
				<DatasourceTableView
					datasourceId={'some-datasource-id'}
					parameters={{
						cloudId: 'some-cloud-id',
						jql: 'some-jql-query',
					}}
					visibleColumnKeys={['visible-column-1', 'visible-column-2']}
					onRequestSettled={onRequestSettled}
				/>,
			);
		};

		it('should report a resolved request with its item count', () => {
			const onRequestSettled = jest.fn();
			setup({}, { onRequestSettled });

			expect(onRequestSettled).toHaveBeenCalledTimes(1);
			expect(onRequestSettled).toHaveBeenCalledWith({
				status: 'resolved',
				itemAris: ['some-id1'],
				itemCount: 1,
				totalCount: 1,
			});
		});

		it('should report zero items when the request resolves with no results and the table keeps its columns', () => {
			const onRequestSettled = jest.fn();
			setup({ responseItems: [], totalCount: 0 }, { onRequestSettled });

			expect(onRequestSettled).toHaveBeenCalledTimes(1);
			expect(onRequestSettled).toHaveBeenCalledWith({
				status: 'resolved',
				itemAris: [],
				itemCount: 0,
				totalCount: 0,
			});
		});

		it('should report zero items when the request resolves with no results and no columns', () => {
			const onRequestSettled = jest.fn();
			setup({ responseItems: [], totalCount: 0, columns: [] }, { onRequestSettled });

			expect(onRequestSettled).toHaveBeenCalledTimes(1);
			expect(onRequestSettled).toHaveBeenCalledWith({
				status: 'resolved',
				itemAris: [],
				itemCount: 0,
				totalCount: 0,
			});
		});

		it.each(['rejected', 'unauthorized', 'forbidden'] as const)(
			'should report a %s request',
			(status) => {
				const onRequestSettled = jest.fn();
				setup({ status, responseItems: [], totalCount: undefined }, { onRequestSettled });

				expect(onRequestSettled).toHaveBeenCalledTimes(1);
				expect(onRequestSettled).toHaveBeenCalledWith({
					status,
					itemAris: [],
					itemCount: 0,
					totalCount: undefined,
				});
			},
		);

		it.each(['empty', 'loading'] as const)(
			'should not report while the request is %s',
			(status) => {
				const onRequestSettled = jest.fn();
				setup({ status }, { onRequestSettled });

				expect(onRequestSettled).not.toHaveBeenCalled();
			},
		);

		it('should report once the in-flight request resolves', () => {
			const onRequestSettled = jest.fn();
			const { rerender } = setup({ status: 'loading' }, { onRequestSettled });

			rerenderWithState(rerender, { status: 'resolved' }, onRequestSettled);

			expect(onRequestSettled).toHaveBeenCalledTimes(1);
			expect(onRequestSettled).toHaveBeenCalledWith({
				status: 'resolved',
				itemAris: ['some-id1'],
				itemCount: 1,
				totalCount: 1,
			});
		});

		it('should not report the same outcome again when the host re-renders with a new callback', () => {
			const onRequestSettled = jest.fn();
			const { rerender } = setup({}, { onRequestSettled });

			const nextOnRequestSettled = jest.fn();
			rerenderWithState(rerender, {}, nextOnRequestSettled);

			expect(onRequestSettled).toHaveBeenCalledTimes(1);
			expect(nextOnRequestSettled).not.toHaveBeenCalled();
		});

		it('should report again when a later request settles, even with the same outcome', () => {
			const onRequestSettled = jest.fn();
			const { rerender } = setup({}, { onRequestSettled });

			rerenderWithState(rerender, { status: 'loading' }, onRequestSettled);
			rerenderWithState(rerender, { status: 'resolved' }, onRequestSettled);

			expect(onRequestSettled).toHaveBeenCalledTimes(2);
		});

		it('should not require the callback', () => {
			const { getByTestId } = setup({ responseItems: [], totalCount: 0 });

			expect(getByTestId('datasource-table-view--no-results-row')).toBeInTheDocument();
		});
	});

	describe('when the request status is unauthorized', () => {
		it('should display the access error ui', () => {
			const { getByTestId } = setup({ status: 'unauthorized' });
			expect(getByTestId('datasource--access-required')).toBeInTheDocument();
		});

		it('should display the access error ui with auth connection info when auth details is available', () => {
			const { getByTestId, getByRole } = setup({
				status: 'unauthorized',
				providerName: 'Amplitude',
				authDetails: [
					{
						key: 'amplitude',
						displayName: 'Atlassian Links - Amplitude',
						url: 'https://id.atlassian.com/login',
					},
				],
			});

			const authUI = getByTestId('datasource--access-required-with-auth');
			expect(authUI).toBeInTheDocument();
			expect(getByRole('button')).toHaveTextContent('Connect');
			expect(getByRole('heading')).toHaveTextContent('Connect your Amplitude account');
			expect(getByRole('link')).toHaveTextContent('Learn more about Smart Links.');
			expect(authUI).toHaveTextContent(
				`Connect your Amplitude account to collaborate on work across Atlassian apps.`,
			);
		});

		it('should display default access error ui text when providerName is undefined', () => {
			const { getByTestId, getByRole } = setup({
				status: 'unauthorized',
				authDetails: [
					{
						key: 'amplitude',
						displayName: 'Atlassian Links - Amplitude',
						url: 'https://id.atlassian.com/login',
					},
				],
			});
			expect(getByRole('heading')).toHaveTextContent('Connect your account');
			expect(getByTestId('datasource--access-required-with-auth')).toHaveTextContent(
				'Connect your account to collaborate on work across Atlassian apps.',
			);
		});

		it('should call reset when auth completes successfully', async () => {
			const { getByRole, mockReset } = setup({
				status: 'unauthorized',
				authDetails: [
					{
						key: 'amplitude',
						displayName: 'Atlassian Links - Amplitude',
						url: 'test.success.url',
					},
				],
			});

			const authConnectButton = getByRole('button');
			fireEvent.click(authConnectButton);

			await waitFor(() => expect(mockReset).toHaveBeenCalled());
		});

		it('should call reset when auth fails', async () => {
			const { getByRole, mockReset } = setup({
				status: 'unauthorized',
				authDetails: [
					{
						key: 'amplitude',
						displayName: 'Atlassian Links - Amplitude',
						url: 'test.fail.url',
					},
				],
			});

			const authConnectButton = getByRole('button');
			fireEvent.click(authConnectButton);

			await waitFor(() => expect(mockReset).toHaveBeenCalled());
		});
	});

	it('should display count text correctly when single row is present', () => {
		const { getByTestId } = setup({
			visibleColumnKeys: ['title'],
			responseItems: [
				{
					title: {
						data: 'title1',
					},
				},
			],
		});

		expect(getByTestId('item-count').textContent).toEqual('1 item');
	});

	it('should display count text correctly when multiple rows are present', () => {
		const { getByTestId } = setup({
			visibleColumnKeys: ['title'],
			responseItems: [
				{
					title: {
						data: 'title1',
					},
				},
				{
					title: {
						data: 'title1',
					},
				},
			],
		});

		expect(getByTestId('item-count').textContent).toEqual('2 items');
	});

	it('should capture and report a11y violations', async () => {
		const { container } = setup();

		await expect(container).toBeAccessible();
	});
});

describe('Analytics: DatasourceTableView', () => {
	beforeEach(() => {
		jest.clearAllMocks();
	});

	it('should fire "ui.error.shown" with reason as "access" when the user unauthorised', () => {
		setup({
			status: 'unauthorized',
		});

		expect(onAnalyticFireEvent).toBeFiredWithAnalyticEventOnce(
			{
				payload: {
					action: 'shown',
					actionSubject: 'error',
					attributes: {
						reason: 'access',
					},
					eventType: 'ui',
				},
			},
			EVENT_CHANNEL,
		);
	});

	it('should fire "ui.button.clicked.sync" event when refresh button is clicked', async () => {
		const { getByRole } = setup();

		getByRole('button', { name: 'Refresh' }).click();
		expect(onAnalyticFireEvent).toBeFiredWithAnalyticEventOnce(
			{
				payload: {
					eventType: 'ui',
					actionSubject: 'button',
					action: 'clicked',
					actionSubjectId: 'sync',
					attributes: {
						extensionKey: 'jira-object-provider',
						destinationObjectTypes: ['issue'],
					},
				},
				context: [
					{
						component: 'datasourceTable',
					},
				],
			},
			EVENT_CHANNEL,
		);
	});

	describe('"ui.datasource.renderSuccess" event', () => {
		const getEventPayload = (
			overrideAttributes: Partial<DatasourceRenderSuccessAttributesType> = {},
		) => ({
			payload: {
				action: 'renderSuccess',
				actionSubject: 'datasource',
				attributes: {
					extensionKey: 'jira-object-provider',
					destinationObjectTypes: ['issue'],
					displayedColumnCount: 2,
					display: 'table',
					...overrideAttributes,
				},
				eventType: 'ui',
			},
			context: [
				{
					component: 'datasourceTable',
				},
			],
		});

		it('should fire "ui.datasource.renderSuccess" event with display = "table" when the data is present and status is resolved', () => {
			setup();

			expect(onAnalyticFireEvent).toBeFiredWithAnalyticEventOnce(
				getEventPayload({ totalItemCount: 1 }),
				EVENT_CHANNEL,
			);
		});

		it.each(['unauthorized', 'empty', 'rejected'])(
			'should not fire "ui.datasource.renderSuccess" event with display = "table" when the status is %s',
			(status) => {
				setup({ status: status as DatasourceTableStatusType });

				expect(onAnalyticFireEvent).not.toBeFiredWithAnalyticEventOnce(
					getEventPayload(),
					EVENT_CHANNEL,
				);
			},
		);

		it.each([
			{
				columns: [],
			},
			{
				responseItems: [],
			},
			{
				totalCount: 0,
			},
		])(
			'should not fire "ui.datasource.renderSuccess" event with display = "table" when status is resolved, but %s',
			(override) => {
				setup({ status: 'resolved', ...override });

				expect(onAnalyticFireEvent).not.toBeFiredWithAnalyticEventOnce(
					getEventPayload(),
					EVENT_CHANNEL,
				);
			},
		);
	});

	it('should Fire "operational.provider.authSuccess" on sucessful auth flow', async () => {
		const { getByRole } = setup({
			status: 'unauthorized',
			authDetails: [
				{
					key: 'Jira',
					displayName: 'Atlassian Links - Jira',
					url: 'test.success.url',
				},
			],
		});

		const authConnectButton = getByRole('button');
		fireEvent.click(authConnectButton);

		await waitFor(() => {
			expect(onAnalyticFireEvent).toBeFiredWithAnalyticEventOnce(
				{
					payload: {
						action: 'authSuccess',
						actionSubject: 'provider',
						attributes: {
							extensionKey: 'jira-object-provider',
							experience: 'datasource',
						},
						eventType: 'operational',
					},
				},
				EVENT_CHANNEL,
			);
		});
	});

	it('should Fire "operational.provider.authFailure" on auth failure', async () => {
		const { getByRole } = setup({
			status: 'unauthorized',
			authDetails: [
				{
					key: 'Jira',
					displayName: 'Atlassian Links - Jira',
					url: 'test.fail.url',
				},
			],
		});

		const authConnectButton = getByRole('button');
		fireEvent.click(authConnectButton);

		await waitFor(() => {
			expect(onAnalyticFireEvent).toBeFiredWithAnalyticEventOnce(
				{
					payload: {
						action: 'authFailure',
						actionSubject: 'provider',
						attributes: {
							reason: null,
							extensionKey: 'jira-object-provider',
							experience: 'datasource',
						},
						eventType: 'operational',
					},
				},
				EVENT_CHANNEL,
			);
		});
	});
});

describe('UFO metrics: DatasourceTableView', () => {
	beforeEach(() => {
		jest.clearAllMocks();
	});

	describe('TableRendered', () => {
		it('should start ufo experience when DatasourceTableView is initialised', async () => {
			setup({
				status: 'loading',
			});

			expect(mockTableRenderUfoStart).toHaveBeenCalledTimes(1);

			expect(mockTableRenderUfoSuccess).not.toHaveBeenCalled();
			expect(mockTableRenderUfoFailure).not.toHaveBeenCalled();
		});

		it('should add extensionKey metadata to ufo experience when DatasourceTableView is initialised', async () => {
			setup({
				status: 'loading',
			});

			expect(mockTableRenderUfoAddMetadata).toHaveBeenCalledTimes(1);
			expect(mockTableRenderUfoAddMetadata).toHaveBeenCalledWith({
				extensionKey: 'jira-object-provider',
			});
		});

		it('should mark as a successful experience when DatasourceTableView results are resolved', async () => {
			setup({
				responseItems: [
					{
						id: {
							data: 'some-id1',
						},
					},
					{
						id: {
							data: 'some-id2',
						},
					},
				],
			});

			expect(mockTableRenderUfoSuccess).toHaveBeenCalledTimes(1);

			expect(mockTableRenderUfoFailure).not.toHaveBeenCalled();
		});

		it('should start experience when DatasourceTableView gets re-rendered', async () => {
			const { rerender } = setup({
				status: 'loading',
			});

			const newParameters = {
				cloudId: 'new-cloud-id',
				jql: 'some-jql-query',
			};

			rerender(
				<DatasourceTableView
					datasourceId={'some-datasource-id'}
					parameters={newParameters}
					visibleColumnKeys={['visible-column-1', 'visible-column-2', 'visible-column-3']}
				/>,
			);

			expect(mockTableRenderUfoStart).toHaveBeenCalledTimes(2);
		});

		it('should not start experience when DatasourceTableView gets re-rendered but hook status is resolved', async () => {
			const { rerender } = setup({
				status: 'loading',
			});

			const newParameters = {
				cloudId: 'new-cloud-id',
				jql: 'some-jql-query',
			};

			setup();

			rerender(
				<DatasourceTableView
					datasourceId={'some-datasource-id'}
					parameters={newParameters}
					visibleColumnKeys={['visible-column-1']}
				/>,
			);

			expect(mockTableRenderUfoStart).toHaveBeenCalledTimes(1);
		});

		it('should mark as a failed experience when DatasourceTableView request fails', async () => {
			setup({
				status: 'rejected',
			});

			expect(mockTableRenderUfoFailure).toHaveBeenCalled();
			expect(mockTableRenderUfoFailure).toHaveBeenCalledTimes(1);

			expect(mockTableRenderUfoSuccess).not.toHaveBeenCalled();
		});

		it('should mark as a failed experience when DatasourceTableView data request returns unauthorised response', async () => {
			setup({
				status: 'unauthorized',
			});

			expect(mockTableRenderUfoSuccess).toHaveBeenCalled();
			expect(mockTableRenderUfoSuccess).toHaveBeenCalledTimes(1);

			expect(mockTableRenderUfoFailure).not.toHaveBeenCalled();
		});

		it('should mark the experience successful when results and columns are empty', () => {
			setup({
				responseItems: [],
				columns: [],
			});

			expect(mockTableRenderUfoSuccess).toHaveBeenCalledTimes(1);
			expect(mockTableRenderUfoFailure).not.toHaveBeenCalled();
		});

		it('should mark the experience successful from the empty-results hook and rendered table', () => {
			const { getByTestId } = setup({
				responseItems: [],
			});

			expect(getByTestId('datasource-table-view--no-results-row')).toBeInTheDocument();
			// Both the empty-results hook and the retained table report successful rendering.
			expect(mockTableRenderUfoSuccess).toHaveBeenCalledTimes(2);
			expect(mockTableRenderUfoFailure).not.toHaveBeenCalled();
		});
	});

	describe('ColumnPickerRendered', () => {
		it('should not mark as a failed experience when status is resolved', async () => {
			setup();

			expect(mockColumnPickerRenderUfoFailure).not.toHaveBeenCalled();
		});

		it('should mark as a failed experience when status is rejected', async () => {
			setup({
				status: 'rejected',
			});

			expect(mockColumnPickerRenderUfoFailure).toHaveBeenCalledTimes(1);
		});
	});
	it.each([
		{
			saved: ['myColumn', 'trainer::name', 'id'],
			requested: ['myColumn', 'id'],
			shown: ['myColumn', 'id'],
			edited: ['trainer::name', 'id', 'newColumn'],
		},
		{
			saved: ['123::456'],
			requested: [],
			shown: ['myColumn'],
			edited: ['123::456', 'id', 'newColumn'],
		},
	])(
		'suppresses hidden Assets columns without overwriting $saved',
		({ saved, requested, shown, edited }) => {
			failGate('platform_lp_sllv_assets_reference_attribute_headers');
			const onChange = jest.fn();
			const table = jest.spyOn(issueLikeModule, 'IssueLikeDataTableView');
			setupAssetsTable({
				visibleColumnKeys: saved,
				onVisibleColumnKeysChange: onChange,
				defaultVisibleColumnKeys: ['myColumn', 'unexpected::default'],
				columns: [
					{ key: 'myColumn', title: 'My Column', type: 'string' },
					{ key: 'trainer::name', title: 'Nested name', type: 'string' },
					{ key: 'id', title: 'ID', type: 'string' },
				],
			});
			expect(useDatasourceTableState).toHaveBeenCalledWith(
				expect.objectContaining({ fieldKeys: requested }),
			);
			// @ts-expect-error - TS2532 - Value may be undefined.
			const props = table.mock.calls[0][0];
			expect(props.visibleColumnKeys).toEqual(shown);
			expect(props.columns.map(({ key }) => key)).toEqual(['myColumn', 'id']);
			expect(props.onLoadNestedDatasourceDetails).toBeUndefined();
			expect(onChange).not.toHaveBeenCalled();

			props.onVisibleColumnKeysChange?.(['id', 'newColumn']);
			expect(onChange).toHaveBeenCalledWith(edited);
		},
	);

	it.each([
		{ gate: false, keys: ['myColumn'] },
		{ gate: true, keys: ['myColumn', 'trainer::name'] },
	])(
		'forwards formatting callbacks unchanged for explicit columns $keys with gate $gate',
		({ gate, keys }) => {
			const referenceGate = jest
				.spyOn(assetsReferenceGate, 'isAssetsReferenceAttributeFeatureEnabled')
				.mockReturnValue(gate);
			const table = jest.spyOn(issueLikeModule, 'IssueLikeDataTableView');
			const callbacks = {
				onColumnResize: jest.fn(),
				onWrappedColumnChange: jest.fn(),
				onWrappedColumnsChange: jest.fn(),
			};
			setupAssetsTable({ visibleColumnKeys: keys }, callbacks);
			// @ts-expect-error - TS2532 - Value may be undefined.
			const props = table.mock.calls[0][0];
			expect(props.onColumnResize).toBe(callbacks.onColumnResize);
			expect(props.onWrappedColumnChange).toBe(callbacks.onWrappedColumnChange);
			expect(props.onWrappedColumnsChange).toBe(callbacks.onWrappedColumnsChange);
			referenceGate.mockRestore();
		},
	);

	it.each([
		{ preference: undefined, keys: ['myColumn'], enabled: false },
		{ preference: undefined, keys: ['myColumn', 'trainer::name'], enabled: true },
		{ preference: true, keys: ['myColumn'], enabled: true },
		{ preference: false, keys: ['myColumn', 'trainer::name'], enabled: false },
	])(
		'uses the per-macro nesting setting $preference with saved columns $keys',
		({ preference, keys, enabled }) => {
			passGate('platform_lp_sllv_assets_reference_attribute_headers');
			passGate('astral_assets_macro_table_ui_uplift');
			const table = jest.spyOn(issueLikeModule, 'IssueLikeDataTableView');
			setupAssetsTable({ visibleColumnKeys: keys }, { nestedSelectionEnabled: preference });
			// @ts-expect-error - TS2532 - Value may be undefined.
			const props = table.mock.calls[0][0];
			expect(Boolean(props.onLoadNestedDatasourceDetails)).toBe(enabled);
			expect(props.showDirectAttributeDetails).toBe(!enabled);
			expect(useDatasourceTableState).toHaveBeenCalledWith(
				expect.objectContaining({ fieldKeys: enabled ? keys : ['myColumn'] }),
			);
		},
	);

	it.each([true, false])(
		'restores the direct picker and requests for saved nesting %s after uplift rollback',
		(enabled) => {
			passGate('platform_lp_sllv_assets_reference_attribute_headers');
			const keys = ['myColumn', 'trainer::name'];
			const table = jest.spyOn(issueLikeModule, 'IssueLikeDataTableView');
			const macro = () =>
				setupAssetsTable({ visibleColumnKeys: keys }, { nestedSelectionEnabled: enabled });
			macro().unmount();
			expect(table.mock.lastCall?.[0].onLoadNestedDatasourceDetails).toBeUndefined();
			expect(useDatasourceTableState).toHaveBeenLastCalledWith(
				expect.objectContaining({ fieldKeys: ['myColumn'] }),
			);

			passGate('astral_assets_macro_table_ui_uplift');
			macro();
			expect(Boolean(table.mock.lastCall?.[0].onLoadNestedDatasourceDetails)).toBe(enabled);
			expect(useDatasourceTableState).toHaveBeenLastCalledWith(
				expect.objectContaining({ fieldKeys: enabled ? keys : ['myColumn'] }),
			);
		},
	);

	it('keeps Jira on the flat picker with the same nesting preference and gates as Assets', () => {
		const referenceGate = jest
			.spyOn(assetsReferenceGate, 'isAssetsReferenceAttributeFeatureEnabled')
			.mockReturnValue(true);
		passGate('astral_assets_macro_table_ui_coloumn_reorder');
		const table = jest.spyOn(issueLikeModule, 'IssueLikeDataTableView');
		setup(
			{ visibleColumnKeys: ['myColumn'] },
			{ datasourceId: JIRA_LIST_OF_LINKS_DATASOURCE_ID, nestedSelectionEnabled: true },
		);
		// @ts-expect-error - TS2532 - Value may be undefined.
		const props = table.mock.calls[0][0];
		expect(props.onLoadNestedDatasourceDetails).toBeUndefined();
		expect(props.renderColumnHeader).toBeUndefined();
		expect(props.shouldIncludeColumnInPicker).toBeUndefined();
		expect(props.showDirectAttributeDetails).toBe(false);
		expect(props.isColumnReorderEnabled).toBe(false);
		expect(referenceGate).not.toHaveBeenCalled();

		setupAssetsTable({}, { nestedSelectionEnabled: true });
		expect(table.mock.lastCall?.[0].onLoadNestedDatasourceDetails).toEqual(expect.any(Function));

		referenceGate.mockRestore();
		table.mockRestore();
	});
});
