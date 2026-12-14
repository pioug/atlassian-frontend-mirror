import React from 'react';

import { act, render, renderHook, type RenderHookOptions, waitFor } from '@testing-library/react';
import { defaultRegistry } from 'react-sweet-state';

import AnalyticsListener from '@atlaskit/analytics-next/AnalyticsListener';
import {
	DEFAULT_GET_DATASOURCE_DATA_PAGE_SIZE,
	useDatasourceClientExtension,
} from '@atlaskit/link-client-extension/use-data-source-client-extension';
import { mockActionsDiscoveryResponse } from '@atlaskit/link-client-extension/use-data-source-client-extension/mockActionsDiscoveryResponse';
import { mockDatasourceDataResponse } from '@atlaskit/link-client-extension/use-data-source-client-extension/mockDatasourceDataResponse';
import { mockDatasourceDataResponseWithSchema } from '@atlaskit/link-client-extension/use-data-source-client-extension/mockDatasourceDataResponseWithSchema';
import { mockDatasourceDetailsResponse } from '@atlaskit/link-client-extension/use-data-source-client-extension/mockDatasourceDetailsResponse';
import CardClient from '@atlaskit/link-provider/client';
import { SmartCardProvider } from '@atlaskit/link-provider/smart-card-provider';
import { useSmartCardContext } from '@atlaskit/link-provider/use-smart-card-context';
import { asMock } from '@atlaskit/link-test-helpers/jest/as-mock';
import '@atlaskit/link-test-helpers/jest/to-be-fired-with-analytic-event-once';
import { flushPromises } from '@atlaskit/link-test-helpers/promise/flush-promises';
import { ManualPromise } from '@atlaskit/link-test-helpers/promise/manual-promise';
import { captureException } from '@atlaskit/linking-common/sentry';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { EVENT_CHANNEL } from '../../analytics/constants';
import { Store } from '../../state';
import { ASSETS_LIST_OF_LINKS_DATASOURCE_ID } from '../../ui/assets-modal';
import {
	type DatasourceTableStateProps,
	INCREASED_DATASOURCE_DATA_PAGE_SIZE,
	useDatasourceTableState,
} from '../useDatasourceTableState';

const mockDatasourceId: string = '12e74246-a3f1-46c1-9fd9-8d952aa9f12f';
const mockParameterValue: string = 'project=EDM';
const mockCloudId = 'DUMMY-158c8204-ff3b-47c2-adbb-a0906ccc722b';
const onAnalyticFireEvent = jest.fn();

const wrapper: RenderHookOptions<{}>['wrapper'] = ({ children }) => (
	<AnalyticsListener channel={EVENT_CHANNEL} onEvent={onAnalyticFireEvent}>
		<SmartCardProvider client={new CardClient()}>{children}</SmartCardProvider>
	</AnalyticsListener>
);

jest.mock('@atlaskit/link-client-extension/use-data-source-client-extension', () => ({
	...jest.requireActual('@atlaskit/link-client-extension/use-data-source-client-extension'),
	useDatasourceClientExtension: jest.fn(),
}));

jest.mock('@atlaskit/link-provider/use-smart-card-context', () => ({
	...jest.requireActual('@atlaskit/link-provider/use-smart-card-context'),
	useSmartCardContext: jest.fn(),
}));

jest.mock('@atlaskit/linking-common/sentry', () => {
	const originalModule = jest.requireActual('@atlaskit/linking-common/sentry');
	return {
		...originalModule,
		captureException: jest.fn(),
	};
});

describe('useDatasourceTableState', () => {
	let getDatasourceDetails: jest.Mock = jest.fn();
	let getDatasourceData: jest.Mock = jest.fn();
	let getDatasourceActionsAndPermissions: jest.Mock = jest.fn();
	const store = defaultRegistry.getStore(Store);

	const setup = (fields?: string[], initialProps?: Partial<DatasourceTableStateProps>) => {
		asMock(useDatasourceClientExtension).mockReturnValue({
			getDatasourceDetails,
			getDatasourceData,
			getDatasourceActionsAndPermissions,
		});

		const { result, rerender } = renderHook(
			({ fieldKeys, parameters, datasourceId }: Partial<DatasourceTableStateProps> = {}) =>
				useDatasourceTableState({
					datasourceId: datasourceId || mockDatasourceId,
					parameters: parameters || {
						cloudId: mockCloudId,
						jql: mockParameterValue,
					},
					fieldKeys: fieldKeys || fields,
				}),
			{ wrapper, initialProps },
		);

		return {
			result,
			rerender,
		};
	};

	beforeEach(() => {
		jest.resetModules();
		store.storeState.resetState();
		getDatasourceDetails = jest.fn().mockResolvedValue(mockDatasourceDetailsResponse);
		getDatasourceData = jest.fn().mockResolvedValue(mockDatasourceDataResponse);
		getDatasourceActionsAndPermissions = jest.fn().mockResolvedValue(mockActionsDiscoveryResponse);
		// Default to non-PDF render; individual tests can override this.
		asMock(useSmartCardContext).mockReturnValue({
			value: {
				shouldControlDataExport: false,
			},
		} as any);
	});

	afterEach(() => {
		jest.clearAllMocks();
	});

	describe('without parameters', () => {
		const emptyParamsSetup = () => {
			asMock(useDatasourceClientExtension).mockReturnValue({
				getDatasourceDetails,
				getDatasourceData,
				getDatasourceActionsAndPermissions,
			});

			const { result } = renderHook(
				() => useDatasourceTableState({ datasourceId: mockDatasourceId }),
				{ wrapper },
			);

			return { result };
		};

		it('should return initial state', () => {
			const { result } = emptyParamsSetup();
			expect({
				...result.current,
			}).toEqual({
				status: 'empty',
				onNextPage: expect.any(Function),
				loadDatasourceDetails: expect.any(Function),
				responseItemIds: [],
				responseItems: [],
				reset: expect.any(Function),
				hasNextPage: true,
				columns: [],
				defaultVisibleColumnKeys: [],
				destinationObjectTypes: [],
				authDetails: [],
				extensionKey: undefined,
			});
		});

		it('should not call getDatasourceData', async () => {
			emptyParamsSetup();
			await flushPromises();
			expect(getDatasourceData).not.toHaveBeenCalled();
		});
	});

	describe('on mount', () => {
		it('should return initial state', async () => {
			const { result } = setup();
			expect({
				...result.current,
			}).toEqual({
				status: 'loading',
				providerName: undefined,
				onNextPage: expect.any(Function),
				loadDatasourceDetails: expect.any(Function),
				responseItemIds: [],
				responseItems: [],
				reset: expect.any(Function),
				hasNextPage: true,
				columns: [],
				defaultVisibleColumnKeys: [],
				totalCount: undefined,
				destinationObjectTypes: [],
				authDetails: [],
				extensionKey: undefined,
			});
		});

		it('calls #getDatasourceData and conditionally saves the entity data into the store', async () => {
			setup(['name', 'abcd', 'city']);
			expect(store.storeState.getState().items).toEqual({});

			await waitFor(() => {
				expect(getDatasourceData).toHaveBeenCalledWith(
					mockDatasourceId,
					{
						parameters: {
							cloudId: mockCloudId,
							jql: mockParameterValue,
						},
						pageSize: 20,
						pageCursor: undefined,
						fields: ['name', 'abcd', 'city'],
						includeSchema: true,
					},
					false,
				);
				const entries = Object.entries(store.storeState.getState().items);

				expect(entries).toHaveLength(4);
				entries.forEach(([ari, item]) => {
					const ariRegex = new RegExp(
						'ari:cloud:jira:3ac63b37-9bca-435e-9840-eff6f8739dba:issue/[0-9]+',
					);
					expect(ari).toEqual(expect.stringMatching(ariRegex));
					expect(item).toMatchObject({
						data: {
							ari: {
								data: expect.any(String),
							},
							id: { data: expect.any(String) },
							description: { data: expect.any(String) },
							createdAt: { data: expect.any(String) },
							assigned: {
								data: { displayName: expect.any(String) },
							},
							status: {
								data: {
									text: expect.any(String),
								},
							},
						},
						integrationKey: 'jira',
					});
				});
			});
		});

		it('should populate columns and defaultVisibleColumnKeys after getDatasourceData call with response items', async () => {
			asMock(getDatasourceData).mockResolvedValue(mockDatasourceDataResponseWithSchema);
			const { result } = setup();

			await waitFor(() => {
				const expectedProperties = mockDatasourceDataResponseWithSchema?.data.schema?.properties;
				const expectedDefaultProperties = expectedProperties?.map((prop) => prop.key);

				expect(result.current.columns).toEqual(expectedProperties);
				expect(result.current.defaultVisibleColumnKeys).toEqual(expectedDefaultProperties);
			});
		});

		it('should update columns on subsequent getDatasourceData call with new response schema', async () => {
			const expectedProperties = [
				{
					key: 'id',
					title: 'id',
					type: 'string',
				},
				{
					key: 'issue',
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
			];
			asMock(getDatasourceData).mockResolvedValueOnce({
				...mockDatasourceDataResponseWithSchema,
				data: {
					...mockDatasourceDataResponseWithSchema.data,
					schema: {
						properties: expectedProperties.slice(-1),
					},
				},
			});

			const { result } = setup();

			asMock(getDatasourceData).mockResolvedValueOnce({
				...mockDatasourceDataResponseWithSchema,
				data: {
					...mockDatasourceDataResponseWithSchema.data,
					schema: {
						properties: expectedProperties,
					},
				},
			});

			await act(async () => {
				result.current.onNextPage();
			});

			const expectedDefaultProperties = expectedProperties.map((prop) => prop.key);

			expect(result.current.columns).toEqual(expectedProperties);
			expect(result.current.defaultVisibleColumnKeys).toEqual(expectedDefaultProperties);
		});

		it('should populate extensionKey with the value received in meta after getDatasourceData call', async () => {
			asMock(getDatasourceData).mockResolvedValue(mockDatasourceDataResponseWithSchema);
			const { result } = setup();

			await waitFor(() => {
				const expectedExtensionKey = mockDatasourceDataResponseWithSchema.meta.extensionKey;
				expect(result.current.extensionKey).toEqual(expectedExtensionKey);
			});
		});

		it('should populate providerName with the value received in meta after getDatasourceData call', async () => {
			asMock(getDatasourceData).mockResolvedValue(mockDatasourceDataResponseWithSchema);
			const { result } = setup();

			await waitFor(() => {
				const expectedProviderName = mockDatasourceDataResponseWithSchema.meta.providerName;
				expect(result.current.providerName).toEqual(expectedProviderName);
			});
		});

		it('should populate destinationObjectTypes with the value received in meta after getDatasourceData call', async () => {
			asMock(getDatasourceData).mockResolvedValue(mockDatasourceDataResponseWithSchema);
			const { result } = setup();

			await waitFor(() => {
				const expectedDestinationObjectTypes =
					mockDatasourceDataResponseWithSchema.meta.destinationObjectTypes;
				expect(result.current.destinationObjectTypes).toEqual(expectedDestinationObjectTypes);
			});
		});

		describe('when getDatasourceData responds with a schema but no items', () => {
			const setupWithNoItems = () => {
				asMock(getDatasourceData).mockResolvedValue({
					...mockDatasourceDataResponseWithSchema,
					data: { ...mockDatasourceDataResponseWithSchema.data, items: [] },
				});
				return setup();
			};

			it('should populate columns so the table can keep its headers', async () => {
				const expectedProperties = mockDatasourceDataResponseWithSchema.data.schema?.properties;
				const { result } = setupWithNoItems();

				await waitFor(() => {
					expect(result.current.columns).toEqual(expectedProperties);
					expect(result.current.defaultVisibleColumnKeys).toEqual(
						expectedProperties?.map((property) => property.key),
					);
				});
			});
		});

		it('should change status to "resolved" when getDatasourceData call is complete', async () => {
			const { result } = setup();

			await waitFor(() => {
				expect(result.current.status).toBe('resolved');
			});
		});

		it('should change status to "rejected" on request error', async () => {
			asMock(getDatasourceData).mockRejectedValueOnce(new Error('error'));
			const { result } = setup();

			await waitFor(() => {
				expect(result.current.status).toBe('rejected');
			});
		});

		it('should change status to "unauthorized" on request auth error', async () => {
			asMock(getDatasourceData).mockResolvedValueOnce({
				...mockDatasourceDataResponse,
				meta: { ...mockDatasourceDataResponse.meta, access: 'unauthorized' },
			});
			const { result } = setup();

			await waitFor(() => {
				expect(result.current.status).toBe('unauthorized');
			});
		});

		it('should change status to "forbidden" on request auth error', async () => {
			asMock(getDatasourceData).mockResolvedValueOnce({
				...mockDatasourceDataResponse,
				meta: { ...mockDatasourceDataResponse.meta, access: 'forbidden' },
			});
			const { result } = setup();

			await waitFor(() => {
				expect(result.current.status).toBe('forbidden');
			});
		});

		it.each([
			['unauthorized', 401],
			['forbidden', 403],
			['rejected', 500],
		])(
			'should change status to "%s" on request error %s response',
			async (status: string, errorStatusCode: number) => {
				// Needed to create instanceof
				const errorResponse: Response = Object.create(Response.prototype);
				asMock(getDatasourceData).mockRejectedValueOnce(
					Object.assign(errorResponse, { status: errorStatusCode }),
				);
				const { result } = setup();

				await waitFor(() => {
					expect(result.current.status).toBe(status);
				});
			},
		);

		it('should populate responseItems with data coming from getDatasourceData', async () => {
			const { result } = setup();

			await waitFor(() => {
				expect(result.current.responseItems).toEqual(mockDatasourceDataResponse.data.items);
				expect(result.current.totalCount).toEqual(1234);
			});
		});

		it('should populate hasNextPage', async () => {
			const { result } = setup();

			await waitFor(() => {
				expect(result.current.hasNextPage).toBe(true);
			});
		});

		it('should not fire analytics event "ui.nextItem.loaded" on initial load', async () => {
			setup();

			await waitFor(() => {
				expect(onAnalyticFireEvent).not.toHaveBeenCalledWith();
			});
		});

		it('should use increased page size when feature flag is on and shouldControlDataExport is true', async () => {
			asMock(useSmartCardContext).mockReturnValue({
				value: {
					shouldControlDataExport: true,
				},
			} as any);

			setup();

			await waitFor(() => {
				expect(getDatasourceData).toHaveBeenCalledWith(
					mockDatasourceId,
					expect.objectContaining({
						pageSize: INCREASED_DATASOURCE_DATA_PAGE_SIZE,
					}),
					false,
				);
			});
		});

		it('should use default page size when feature flag is on but shouldControlDataExport is false', async () => {
			asMock(useSmartCardContext).mockReturnValue({
				value: {
					shouldControlDataExport: false,
				},
			} as any);

			setup();

			await waitFor(() => {
				expect(getDatasourceData).toHaveBeenCalledWith(
					mockDatasourceId,
					expect.objectContaining({
						pageSize: DEFAULT_GET_DATASOURCE_DATA_PAGE_SIZE,
					}),
					false,
				);
			});
		});

		describe('assets datasource page size', () => {
			const renderAssetsHook = (datasourceId: string) => {
				asMock(useDatasourceClientExtension).mockReturnValue({
					getDatasourceDetails,
					getDatasourceData,
					getDatasourceActionsAndPermissions,
				});
				renderHook(
					() =>
						useDatasourceTableState({
							datasourceId,
							parameters: { cloudId: mockCloudId, aql: 'objectSchema = "test"' },
						}),
					{ wrapper },
				);
			};

			it('should request 100 items for assets when astral_assets_default_page_size_100 is on', async () => {
				passGate('astral_assets_default_page_size_100');
				renderAssetsHook(ASSETS_LIST_OF_LINKS_DATASOURCE_ID);

				await waitFor(() => {
					expect(getDatasourceData).toHaveBeenCalledWith(
						ASSETS_LIST_OF_LINKS_DATASOURCE_ID,
						expect.objectContaining({ pageSize: INCREASED_DATASOURCE_DATA_PAGE_SIZE }),
						false,
					);
				});
			});

			it('should request the default page size for assets when astral_assets_default_page_size_100 is off', async () => {
				failGate('astral_assets_default_page_size_100');
				renderAssetsHook(ASSETS_LIST_OF_LINKS_DATASOURCE_ID);

				await waitFor(() => {
					expect(getDatasourceData).toHaveBeenCalledWith(
						ASSETS_LIST_OF_LINKS_DATASOURCE_ID,
						expect.objectContaining({ pageSize: DEFAULT_GET_DATASOURCE_DATA_PAGE_SIZE }),
						false,
					);
				});
			});

			it('should keep the default page size for non-assets datasources when astral_assets_default_page_size_100 is on', async () => {
				passGate('astral_assets_default_page_size_100');
				renderAssetsHook(mockDatasourceId);

				await waitFor(() => {
					expect(getDatasourceData).toHaveBeenCalledWith(
						mockDatasourceId,
						expect.objectContaining({ pageSize: DEFAULT_GET_DATASOURCE_DATA_PAGE_SIZE }),
						false,
					);
				});
			});
		});
	});

	describe('#onNextPage()', () => {
		describe('when called after mount', () => {
			it('should call getDatasourceData with pageCursor from previous call', async () => {
				const { result } = setup();

				act(() => {
					result.current.onNextPage();
				});

				await waitFor(() => {
					expect(getDatasourceData).toHaveBeenCalledWith(
						mockDatasourceId,
						{
							parameters: {
								cloudId: mockCloudId,
								jql: mockParameterValue,
							},
							pageSize: 20,
							pageCursor: undefined,
							fields: [],
							includeSchema: true,
						},
						false,
					);
				});

				act(() => {
					result.current.onNextPage();
				});

				await waitFor(() => {
					expect(getDatasourceData).toHaveBeenCalledWith(
						mockDatasourceId,
						{
							parameters: {
								cloudId: mockCloudId,
								jql: mockParameterValue,
							},
							pageSize: 20,
							pageCursor: mockDatasourceDataResponse.data.nextPageCursor,
							fields: [],
							includeSchema: true,
						},
						false,
					);
				});
			});

			describe('duplicate-row deduplication', () => {
				it('should omit duplicate ARIs while preserving items without an ARI from one response', async () => {
					const itemWithoutAri = {
						id: { data: 'EDM-17' },
						description: { data: 'Be a cool guy' },
					};
					const datasourceResponse = {
						...mockDatasourceDataResponse,
						data: {
							...mockDatasourceDataResponse.data,
							items: [
								mockDatasourceDataResponse.data.items[0],
								mockDatasourceDataResponse.data.items[0],
								itemWithoutAri,
							],
						},
					};
					asMock(getDatasourceData).mockResolvedValue(datasourceResponse);

					const { result } = setup();

					await waitFor(() => {
						expect(getDatasourceData).toHaveBeenCalledTimes(1);
						expect(result.current.responseItems).toStrictEqual([
							mockDatasourceDataResponse.data.items[0],
							itemWithoutAri,
						]);
						expect(result.current.responseItemIds).toHaveLength(2);
					});
				});
			});

			describe('duplicate-row deduplication', () => {
				it('should retain unique ARIs across pages', async () => {
					const [itemA, itemB, itemC] = mockDatasourceDataResponse.data.items;
					const firstPageResponse = {
						...mockDatasourceDataResponse,
						data: {
							...mockDatasourceDataResponse.data,
							items: [itemA, itemB],
							nextPageCursor: 'page-2',
						},
					};
					const secondPageResponse = {
						...mockDatasourceDataResponse,
						data: {
							...mockDatasourceDataResponse.data,
							items: [itemB, itemC],
							nextPageCursor: undefined,
						},
					};
					asMock(getDatasourceData)
						.mockResolvedValueOnce(firstPageResponse)
						.mockResolvedValueOnce(secondPageResponse);

					const { result } = setup();

					await waitFor(() => {
						expect(result.current.responseItems).toStrictEqual([itemA, itemB]);
					});

					act(() => {
						result.current.onNextPage();
					});

					await waitFor(() => {
						expect(getDatasourceData).toHaveBeenCalledTimes(2);
						expect(result.current.responseItems).toStrictEqual([itemA, itemB, itemC]);
						expect(result.current.responseItemIds).toHaveLength(3);
					});
				});
			});

			it('should not call getDatasourceData when requesting already retrieved column', async () => {
				asMock(getDatasourceData).mockResolvedValue(mockDatasourceDataResponseWithSchema);
				const { rerender } = setup();

				rerender({
					fieldKeys: ['issue'],
				});

				await waitFor(() => {
					expect(getDatasourceData).toHaveBeenCalledTimes(1);
				});
			});

			it('should call getDatasourceData a second time when requesting a new column without existing data', async () => {
				asMock(getDatasourceData).mockResolvedValue(mockDatasourceDataResponseWithSchema);
				const { rerender } = setup();

				rerender({
					fieldKeys: ['issued'],
				});

				await waitFor(() => {
					expect(getDatasourceData).toHaveBeenCalledTimes(2);
				});
			});

			it('should not call getDatasourceData a second time when requesting a new column with existing data', async () => {
				asMock(getDatasourceData).mockResolvedValue(mockDatasourceDataResponseWithSchema);
				const { rerender } = setup();

				rerender({
					fieldKeys: ['due'],
				});

				await waitFor(() => {
					expect(getDatasourceData).toHaveBeenCalledTimes(1);
				});
			});

			it('should overwrite exiting columns when requesting first page info', async () => {
				asMock(getDatasourceData).mockResolvedValue(mockDatasourceDataResponseWithSchema);
				const { result } = setup();

				await waitFor(() => {
					const expectedProperties = mockDatasourceDataResponseWithSchema?.data.schema?.properties;
					expect(result.current.columns).toEqual(expectedProperties);
				});

				act(() => {
					result.current.onNextPage({
						shouldRequestFirstPage: true,
					});
				});

				await waitFor(() => {
					const expectedProperties = mockDatasourceDataResponseWithSchema?.data.schema?.properties;
					expect(result.current.columns).toEqual(expectedProperties);
				});
			});

			it('retains picker columns across selection and pagination, including newly returned flat fields', async () => {
				passGate('astral_assets_macro_table_ui_uplift');
				passGate('platform_lp_sllv_assets_reference_attribute_headers');
				passGate('astral_assets_macro_attribute_tooltips');
				const { result, rerender } = setup(['type']);
				await waitFor(() => expect(result.current.status).toBe('resolved'));
				await act(async () => result.current.loadDatasourceDetails());
				const existing = result.current.columns;
				expect(existing.length).toBeGreaterThan(0);
				const child = {
					key: 'nested',
					parentKey: 'type',
					title: 'Type.Name',
					childTitle: 'Name',
					type: 'string',
					referencePaths: [
						{
							objectType: { id: '1', name: 'Laptops' },
							linkedObjectType: { id: '2', name: 'People' },
						},
					],
				};
				const flat = {
					key: 'newField',
					title: 'New field',
					type: 'string',
					sourceObjectTypes: [{ id: '3', name: 'Servers' }],
				};
				const fields = ['type', 'nested', 'newField', 'missing'];
				const availableKey = existing.find(({ key }) => key !== 'type')!.key;
				const item: Record<string, { data: string }> = {};
				for (const key of [...fields, availableKey]) {
					item[key] = { data: 'value' };
				}
				getDatasourceData.mockResolvedValue({
					...mockDatasourceDataResponse,
					data: {
						...mockDatasourceDataResponse.data,
						nextPageCursor: 'second-page',
						items: [item],
						schema: {
							properties: [child, flat, { key: 'type', title: 'Type from data', type: 'string' }],
						},
					},
				});
				rerender({
					datasourceId: ASSETS_LIST_OF_LINKS_DATASOURCE_ID,
					fieldKeys: fields,
				});
				await waitFor(() => expect(result.current.columns).toEqual([...existing, child, flat]));
				expect(getDatasourceData).toHaveBeenLastCalledWith(
					ASSETS_LIST_OF_LINKS_DATASOURCE_ID,
					expect.objectContaining({ fields, includeSchema: true }),
					false,
				);
				await act(async () => result.current.onNextPage());
				expect(getDatasourceData).toHaveBeenLastCalledWith(
					ASSETS_LIST_OF_LINKS_DATASOURCE_ID,
					expect.objectContaining({ pageCursor: 'second-page', includeSchema: false }),
					false,
				);
				expect(result.current.columns).toEqual([...existing, child, flat]);
				getDatasourceData.mockClear();
				rerender({
					datasourceId: ASSETS_LIST_OF_LINKS_DATASOURCE_ID,
					fieldKeys: [...fields, availableKey],
				});
				expect(getDatasourceData).not.toHaveBeenCalled();
				const pickerMetadata = {
					sourceObjectTypes: [{ id: '1', name: 'Laptops' }],
					assetsAttributeType: 'boolean',
				};
				getDatasourceDetails.mockResolvedValueOnce({
					meta: { access: 'granted' },
					data: {
						schema: {
							properties: [{ ...child, ...pickerMetadata }],
						},
					},
				});
				await act(async () => result.current.loadDatasourceDetails());
				getDatasourceData.mockResolvedValueOnce({
					...mockDatasourceDataResponse,
					data: {
						...mockDatasourceDataResponse.data,
						schema: { properties: [{ ...child, displayTitle: 'Old name' }] },
					},
				});
				rerender({
					datasourceId: ASSETS_LIST_OF_LINKS_DATASOURCE_ID,
					fieldKeys: [...fields, 'another'],
				});
				await waitFor(() =>
					expect(result.current.columns.find(({ key }) => key === child.key)).toEqual({
						...child,
						...pickerMetadata,
						displayTitle: 'Old name',
					}),
				);
				getDatasourceDetails.mockResolvedValueOnce({
					meta: { access: 'granted' },
					data: { schema: { properties: [child] } },
				});
				await act(async () => result.current.loadDatasourceDetails());
				getDatasourceData.mockResolvedValueOnce({
					...mockDatasourceDataResponse,
					data: {
						...mockDatasourceDataResponse.data,
						schema: { properties: [{ ...child, ...pickerMetadata }] },
					},
				});
				rerender({
					datasourceId: ASSETS_LIST_OF_LINKS_DATASOURCE_ID,
					fieldKeys: [...fields, 'another', 'final'],
				});
				await waitFor(() =>
					expect(result.current.columns.find(({ key }) => key === child.key)).toEqual(child),
				);
			});

			it('uses the existing Assets data request when the tooltip gate is off', async () => {
				passGate('astral_assets_macro_table_ui_uplift');
				passGate('platform_lp_sllv_assets_reference_attribute_headers');
				failGate('astral_assets_macro_attribute_tooltips');
				const { result, rerender } = setup(['type']);
				await waitFor(() => expect(result.current.status).toBe('resolved'));
				await act(async () => result.current.loadDatasourceDetails());
				rerender({
					datasourceId: ASSETS_LIST_OF_LINKS_DATASOURCE_ID,
					fieldKeys: ['type', 'nested'],
				});
				await waitFor(() =>
					expect(getDatasourceData).toHaveBeenLastCalledWith(
						ASSETS_LIST_OF_LINKS_DATASOURCE_ID,
						expect.objectContaining({ fields: ['type', 'nested'], includeSchema: false }),
						false,
					),
				);
			});

			it('should not request schema when fullschema is present', async () => {
				asMock(getDatasourceData).mockResolvedValue(mockDatasourceDataResponseWithSchema);
				const requestedFields = ['type', 'summary'];
				const { result, rerender } = setup(requestedFields);

				await waitFor(() => {
					expect(result.current.columns.map((column) => column.key)).toEqual(requestedFields);
				});

				rerender({
					fieldKeys: ['assignee'],
				});

				await waitFor(() => {
					expect(getDatasourceData).toHaveBeenCalledTimes(2);

					expect(getDatasourceData).toHaveBeenNthCalledWith(
						1,
						mockDatasourceId,
						{
							parameters: expect.any(Object),
							pageSize: DEFAULT_GET_DATASOURCE_DATA_PAGE_SIZE,
							pageCursor: undefined,
							fields: ['type', 'summary'],
							includeSchema: true,
						},
						false,
					);

					expect(getDatasourceData).toHaveBeenNthCalledWith(
						2,
						mockDatasourceId,
						{
							parameters: expect.any(Object),
							pageSize: DEFAULT_GET_DATASOURCE_DATA_PAGE_SIZE,
							pageCursor: undefined,
							fields: ['assignee'],
							includeSchema: false,
						},
						false,
					);
				});
			});

			it('should use fullschema when fullschema is present', async () => {
				asMock(getDatasourceData).mockResolvedValue(mockDatasourceDataResponseWithSchema);
				const requestedFields = ['type', 'summary'];
				const { result, rerender } = setup(requestedFields);

				await waitFor(() => {
					expect(result.current.columns.map((column) => column.key)).toEqual(requestedFields);
				});

				rerender({
					fieldKeys: ['assignee'],
				});

				await waitFor(() => {
					expect(getDatasourceData).toHaveBeenCalledTimes(2);
					expect(getDatasourceData).toHaveBeenNthCalledWith(
						2,
						mockDatasourceId,
						{
							parameters: expect.any(Object),
							pageSize: DEFAULT_GET_DATASOURCE_DATA_PAGE_SIZE,
							pageCursor: undefined,
							fields: ['assignee'],
							includeSchema: false,
						},
						false,
					);
					expect(result.current.columns.map((column) => column.key)).toEqual(['assignee']);
				});
			});

			it('should use fieldKeys when fieldKeys are requested', async () => {
				const response = JSON.parse(JSON.stringify(mockDatasourceDataResponseWithSchema));
				if (response.data.schema) {
					response.data.schema.defaultProperties = ['issue', 'type', 'summary'];
				}
				asMock(getDatasourceData).mockResolvedValue(response);

				const { result } = setup();

				await waitFor(() => {
					expect(result.current.columns.map((column) => column.key)).toEqual([
						'issue',
						'type',
						'summary',
					]);
				});
			});

			it('should fire analytics event "ui.nextItem.loaded" when next page is loaded', async () => {
				const { result } = setup();

				// Wait for initial data load to complete
				await waitFor(() => {
					expect(result.current.status).toBe('resolved');
				});

				await act(async () => {
					result.current.onNextPage();
				});

				await waitFor(() => {
					expect(onAnalyticFireEvent).toBeFiredWithAnalyticEventOnce(
						{
							payload: {
								action: 'loaded',
								actionSubject: 'nextItem',
								eventType: 'track',
								attributes: {
									extensionKey: 'jira-object-provider',
									destinationObjectTypes: ['issue'],
									// The next page returns the same items as the first page, so rows with
									// duplicate ARIs are deduplicated and only the first page's items remain.
									loadedItemCount: 4,
								},
							},
						},
						EVENT_CHANNEL,
					);
				});
			});

			it('should not call fire analytics event "ui.nextItem.loaded" when adding new column not found in data', async () => {
				asMock(getDatasourceData).mockResolvedValue(mockDatasourceDataResponseWithSchema);
				const { rerender } = setup();

				rerender({
					fieldKeys: ['issued'],
				});

				await waitFor(() => {
					// reset() happens before onNextPage() so isUserLoadingNextPage is false and event is not fired
					expect(onAnalyticFireEvent).not.toBeFiredWithAnalyticEventOnce({
						payload: {
							action: 'loaded',
							actionSubject: 'nextItem',
							eventType: 'track',
						},
					});
				});
			});

			it('should not fire analytics event "ui.nextItem.loaded" when adding old column with data', async () => {
				asMock(getDatasourceData).mockResolvedValue(mockDatasourceDataResponseWithSchema);
				const { rerender } = setup();

				rerender({
					fieldKeys: ['issue'],
				});

				await waitFor(() => {
					expect(onAnalyticFireEvent).not.toBeFiredWithAnalyticEventOnce({
						payload: {
							action: 'loaded',
							actionSubject: 'nextItem',
							eventType: 'track',
						},
					});
				});
			});

			it('should update authDetails when the data request is unauthorized', async () => {
				asMock(getDatasourceData).mockResolvedValue({
					...mockDatasourceDataResponseWithSchema,
					meta: {
						access: 'unauthorized',
						providerName: 'Amplitude',
						auth: [
							{
								key: 'amplitude',
								displayName: 'Atlassian Links - Amplitude',
								url: 'https://id.atlassian.com/login',
							},
						],
					},
				});

				const { result } = setup();

				await waitFor(() => {
					expect(result.current.authDetails).toEqual([
						{
							key: 'amplitude',
							displayName: 'Atlassian Links - Amplitude',
							url: 'https://id.atlassian.com/login',
						},
					]);
				});
			});

			it('should update providerName when the data request is unauthorized', async () => {
				asMock(getDatasourceData).mockResolvedValue({
					...mockDatasourceDataResponseWithSchema,
					meta: {
						access: 'unauthorized',
						providerName: 'Amplitude',
						auth: [
							{
								key: 'amplitude',
								displayName: 'Atlassian Links - Amplitude',
								url: 'https://id.atlassian.com/login',
							},
						],
					},
				});

				const { result } = setup();

				await waitFor(() => {
					expect(result.current.providerName).toEqual('Amplitude');
				});
			});

			it('should not update providerName if the data request fails', async () => {
				asMock(getDatasourceData).mockRejectedValue(new Error('error'));

				const { result } = setup();

				await waitFor(() => {
					expect(result.current.providerName).toBeUndefined();
				});
			});
		});

		describe('when called for the last time', () => {
			it('should populate hasNextPage', async () => {
				getDatasourceData = jest.fn().mockResolvedValue({
					...mockDatasourceDataResponse,
					data: {
						...mockDatasourceDataResponse.data,
						nextPageCursor: undefined,
					},
				});
				const { result } = setup();

				act(() => {
					result.current.onNextPage();
				});

				await waitFor(() => {
					expect(result.current.hasNextPage).toBe(false);
				});
			});
		});
	});

	describe('#loadDatasourceDetails', () => {
		it.each([
			[false, false],
			[false, true],
			[true, false],
			[true, true],
		])(
			'updates only enabled Assets metadata (references: %s, tooltips: %s)',
			async (references, tooltips) => {
				if (references) {
					passGate('astral_assets_macro_table_ui_uplift');
				}
				(references ? passGate : failGate)('platform_lp_sllv_assets_reference_attribute_headers');
				(tooltips ? passGate : failGate)('astral_assets_macro_attribute_tooltips');
				const reference = { key: 'os', title: 'OS', type: 'objectReference' };
				const tooltipFields = {
					sourceObjectTypes: [{ id: '1', name: 'Laptop' }],
					assetsAttributeType: 'Object',
				};
				const referenceFields = {
					nestedPropertiesAvailable: true,
					referencedObjectTypes: [{ id: '2', name: 'Operating system' }],
				};
				getDatasourceData.mockResolvedValueOnce({
					...mockDatasourceDataResponse,
					data: { ...mockDatasourceDataResponse.data, schema: { properties: [reference] } },
				});
				const { result } = setup(['os'], {
					datasourceId: ASSETS_LIST_OF_LINKS_DATASOURCE_ID,
					parameters: { schemaId: '1', aql: 'objectType = Laptop' },
				});
				await waitFor(() => expect(result.current.status).toBe('resolved'));
				getDatasourceDetails.mockResolvedValueOnce({
					meta: { access: 'granted' },
					data: {
						schema: { properties: [{ ...reference, ...tooltipFields, ...referenceFields }] },
					},
				});
				await act(async () => result.current.loadDatasourceDetails());
				expect(result.current.columns).toEqual([
					{ ...reference, ...(tooltips && tooltipFields), ...(references && referenceFields) },
				]);
			},
		);

		it.each(['cached', 'pending'])(
			'clears %s details when refreshing all columns for the same query',
			async (state) => {
				passGate('astral_assets_macro_table_ui_uplift');
				passGate('platform_lp_sllv_assets_reference_attribute_headers');
				passGate('astral_assets_macro_attribute_tooltips');
				const serial = { key: 'serial', title: 'Serial', type: 'string' };
				getDatasourceData.mockResolvedValueOnce({
					...mockDatasourceDataResponse,
					data: { ...mockDatasourceDataResponse.data, schema: { properties: [serial] } },
				});
				const { result } = setup(['serial'], {
					datasourceId: ASSETS_LIST_OF_LINKS_DATASOURCE_ID,
					parameters: { schemaId: '1', aql: 'objectType = Laptop' },
				});
				await waitFor(() => expect(result.current.status).toBe('resolved'));

				const details = new ManualPromise({
					meta: { access: 'granted' },
					data: { schema: { properties: [serial] } },
				});
				getDatasourceDetails.mockReturnValueOnce(details);
				const pending = result.current.loadDatasourceDetails();
				const finishDetails = () =>
					act(async () => {
						await details.resolve();
						await pending;
					});
				if (state === 'cached') {
					await finishDetails();
				}

				getDatasourceData.mockResolvedValueOnce({
					...mockDatasourceDataResponse,
					data: { ...mockDatasourceDataResponse.data, schema: { properties: [] } },
				});
				act(() => result.current.reset({ shouldResetColumns: true, shouldForceRequest: true }));
				await waitFor(() => expect(result.current.status).toBe('resolved'));
				if (state === 'pending') {
					await finishDetails();
				}
				expect(result.current.columns).toEqual([]);
			},
		);

		it.each(['details', 'data'])(
			'retains only the active query picker fields when %s arrives first',
			async (first) => {
				passGate('astral_assets_macro_table_ui_uplift');
				passGate('platform_lp_sllv_assets_reference_attribute_headers');
				passGate('astral_assets_macro_attribute_tooltips');
				const datasourceId = ASSETS_LIST_OF_LINKS_DATASOURCE_ID;
				const parameters = { schemaId: '1', aql: 'objectType = Desktop' };
				const label = { key: 'label', title: 'Label', type: 'string' };
				const serial = { key: 'serial', title: 'Serial', type: 'string' };
				const retired = { key: 'retired', title: 'Retired', type: 'boolean' };
				const labelDetails = { ...label, sourceObjectTypes: [{ id: '5', name: 'Server' }] };
				const data = {
					...mockDatasourceDataResponse,
					data: { ...mockDatasourceDataResponse.data, schema: { properties: [label] } },
				};
				getDatasourceData.mockResolvedValueOnce(data);
				const { result, rerender } = setup(['label'], { datasourceId, parameters });
				await waitFor(() => expect(result.current.status).toBe('resolved'));
				getDatasourceDetails.mockResolvedValueOnce({
					meta: { access: 'granted' },
					data: { schema: { properties: [retired] } },
				});
				await act(async () => result.current.loadDatasourceDetails());

				const nextData = new ManualPromise(data);
				const nextDetails = new ManualPromise({
					meta: { access: 'granted' },
					data: { schema: { properties: [labelDetails, serial] } },
				});
				getDatasourceData.mockReturnValueOnce(nextData);
				getDatasourceDetails.mockReturnValueOnce(nextDetails);
				rerender({ datasourceId, parameters: { ...parameters, aql: 'objectType = Server' } });
				act(() => result.current.reset({ shouldResetColumns: false }));
				void result.current.loadDatasourceDetails();
				const responses = first === 'details' ? [nextDetails, nextData] : [nextData, nextDetails];
				for (const response of responses) {
					await act(async () => {
						await response.resolve();
					});
					if (first === 'data' && response === nextData) {
						expect(result.current.columns).toEqual([label]);
					}
				}

				expect(result.current.columns).toEqual([labelDetails, serial]);
				expect(result.current.defaultVisibleColumnKeys).toEqual(['label']);
			},
		);

		it('accepts details requested by a child effect when the query changes', async () => {
			passGate('astral_assets_macro_table_ui_uplift');
			passGate('platform_lp_sllv_assets_reference_attribute_headers');
			passGate('astral_assets_macro_attribute_tooltips');
			asMock(useDatasourceClientExtension).mockReturnValue({
				getDatasourceDetails,
				getDatasourceData,
			});
			getDatasourceDetails.mockResolvedValue({
				meta: { access: 'granted' },
				data: {
					schema: { properties: [{ key: 'server', title: 'Server field', type: 'string' }] },
				},
			});

			function Picker({ load }: { load: () => Promise<void> }) {
				const initialLoad = React.useRef(load);
				React.useEffect(() => {
					void initialLoad.current();
				}, []);
				return null;
			}

			function Table({ aql }: { aql: string }) {
				const { columns, loadDatasourceDetails } = useDatasourceTableState({
					datasourceId: ASSETS_LIST_OF_LINKS_DATASOURCE_ID,
					parameters: { aql },
				});
				return (
					<>
						{aql === 'Server' && <Picker load={loadDatasourceDetails} />}
						{columns.map(({ title }) => title).join(', ')}
					</>
				);
			}

			const view = render(<Table aql="Desktop" />, { wrapper });
			view.rerender(<Table aql="Server" />);
			expect(await view.findByText(/Server field/)).toBeInTheDocument();
			await expect(view.container).toBeAccessible();
		});

		it.each([
			['success', 'same query'],
			['failure', 'same query'],
			['success', 'new query'],
			['failure', 'new query'],
			['success', 'new query without a request'],
			['failure', 'new query without a request'],
		])('ignores stale details %s after %s', async (outcome, nextQuery) => {
			passGate('astral_assets_macro_table_ui_uplift');
			passGate('platform_lp_sllv_assets_reference_attribute_headers');
			passGate('astral_assets_macro_attribute_tooltips');
			const { result, rerender } = setup();
			rerender({
				datasourceId: ASSETS_LIST_OF_LINKS_DATASOURCE_ID,
				parameters: { aql: 'Desktop' },
			});
			await waitFor(() => expect(result.current.status).toBe('resolved'));
			let resolveOld!: (response: unknown) => void;
			let rejectOld!: (error: Error) => void;
			getDatasourceDetails.mockImplementationOnce(
				() =>
					new Promise((resolve, reject) => {
						resolveOld = resolve;
						rejectOld = reject;
					}),
			);
			const pending = result.current.loadDatasourceDetails();
			if (nextQuery !== 'same query') {
				rerender({
					datasourceId: ASSETS_LIST_OF_LINKS_DATASOURCE_ID,
					parameters: { aql: 'Server' },
				});
			}
			if (nextQuery !== 'new query without a request') {
				await act(async () => result.current.loadDatasourceDetails());
			}
			const currentColumns = result.current.columns;
			const currentStatus = result.current.status;
			await act(async () => {
				if (outcome === 'success') {
					resolveOld({
						meta: { access: 'granted' },
						data: { schema: { properties: [{ key: 'old', title: 'Old', type: 'string' }] } },
					});
				} else {
					rejectOld(new Error('Old query failed'));
				}
				await pending;
			});
			expect(result.current.columns).toBe(currentColumns);
			expect(result.current.status).toBe(currentStatus);
		});

		it.each(['success', 'error'] as const)(
			'ignores a late %s from the previous Assets query when nested references are enabled',
			async (outcome) => {
				passGate('astral_assets_macro_table_ui_uplift');
				passGate('platform_lp_sllv_assets_reference_attribute_headers');
				const fieldKey = 'liaison';
				const query = (aql: string) => ({
					datasourceId: ASSETS_LIST_OF_LINKS_DATASOURCE_ID,
					fieldKeys: [fieldKey],
					parameters: { workspaceId: '1', schemaId: '41', version: '2', aql },
				});
				const details = (name: string) => ({
					...mockDatasourceDetailsResponse,
					data: {
						schema: {
							properties: [
								{
									key: fieldKey,
									title: 'Liaison',
									type: 'objectReference',
									nestedPropertiesAvailable: true,
									referencedObjectTypes: [{ id: name, name }],
								},
							],
						},
					},
				});
				let finishPrevious!: () => void;
				const previous = new Promise<void>((resolve) => {
					finishPrevious = resolve;
				});
				getDatasourceDetails
					.mockImplementationOnce(async () => {
						await previous;
						if (outcome === 'error') {
							throw new Error('The previous query failed');
						}
						return details('People');
					})
					.mockResolvedValueOnce(details('Trainer'));
				const { result, rerender } = setup();
				rerender(query('objectType = A'));
				await waitFor(() => expect(result.current.status).toBe('resolved'));
				const pending = result.current.loadDatasourceDetails();
				rerender(query('objectType = B'));
				act(() => result.current.reset({ shouldForceRequest: true, shouldResetColumns: false }));
				await waitFor(() => expect(result.current.status).toBe('resolved'));
				await act(async () => result.current.loadDatasourceDetails());
				await act(async () => {
					finishPrevious();
					await pending;
				});
				expect(
					result.current.columns.find(({ key }) => key === fieldKey)?.referencedObjectTypes,
				).toEqual([{ id: 'Trainer', name: 'Trainer' }]);
				expect(result.current.status).toBe('resolved');
			},
		);

		it('should update only if new columns are available', async () => {
			asMock(getDatasourceDetails).mockResolvedValue({
				...mockDatasourceDetailsResponse,
				data: {
					schema: {
						properties: [
							{
								key: 'newcol',
								title: 'New Column',
								type: 'string',
							},
						],
					},
				},
			});
			asMock(getDatasourceData).mockResolvedValue(mockDatasourceDataResponseWithSchema);
			const { result } = setup();
			await waitFor(() => {
				expect(result.current.status).toBe('resolved');
			});

			act(() => {
				result.current.loadDatasourceDetails();
			});

			await waitFor(() => {
				expect(result.current.columns).toEqual([
					...(mockDatasourceDataResponseWithSchema?.data.schema?.properties || []),
					{
						key: 'newcol',
						title: 'New Column',
						type: 'string',
					},
				]);
			});
		});

		it('should not update when no new columns are available', async () => {
			asMock(getDatasourceData).mockResolvedValue(mockDatasourceDataResponseWithSchema);
			const { result } = setup();

			act(() => {
				result.current.loadDatasourceDetails();
			});

			await waitFor(() => {
				expect(result.current.columns).toEqual(
					mockDatasourceDataResponseWithSchema?.data.schema?.properties,
				);
			});
		});

		it('should update status to unauthorized on auth errors', async () => {
			asMock(getDatasourceData).mockResolvedValue({
				...mockDatasourceDataResponseWithSchema,
				meta: {
					...mockDatasourceDataResponseWithSchema.meta,
					access: 'unauthorized',
				},
			});
			const { result } = setup();

			act(() => {
				result.current.loadDatasourceDetails();
			});

			await waitFor(() => {
				expect(result.current.status).toEqual('unauthorized');
			});
		});

		it('should always return extensionKey on auth errors', async () => {
			asMock(getDatasourceData).mockResolvedValue({
				...mockDatasourceDataResponseWithSchema,
				meta: {
					...mockDatasourceDataResponseWithSchema.meta,
					access: 'unauthorized',
				},
			});
			const { result } = setup();

			act(() => {
				result.current.loadDatasourceDetails();
			});

			await waitFor(() => {
				expect(result.current.extensionKey).toEqual('jira-object-provider');
			});
		});

		it('should update authDetails when the details request is unauthorized', async () => {
			asMock(getDatasourceData).mockResolvedValue(mockDatasourceDataResponseWithSchema);

			asMock(getDatasourceDetails).mockResolvedValue({
				...mockDatasourceDetailsResponse,
				meta: {
					access: 'unauthorized',
					providerName: 'Amplitude',
					auth: [
						{
							key: 'amplitude',
							displayName: 'Atlassian Links - Amplitude',
							url: 'https://id.atlassian.com/login',
						},
					],
				},
			});
			const { result } = setup();

			act(() => {
				result.current.loadDatasourceDetails();
			});

			await waitFor(() => {
				expect(result.current.authDetails).toEqual([
					{
						key: 'amplitude',
						displayName: 'Atlassian Links - Amplitude',
						url: 'https://id.atlassian.com/login',
					},
				]);
			});
		});

		it.each([
			['unauthorized', 401],
			['forbidden', 403],
			['rejected', 500],
		])(
			'should update status to "%s" on request error %s response',
			async (status: string, errorStatusCode: number) => {
				// Needed to create instanceof
				const errorResponse: Response = Object.create(Response.prototype);
				asMock(getDatasourceData).mockRejectedValueOnce(
					Object.assign(errorResponse, { status: errorStatusCode }),
				);
				const { result } = setup();

				act(() => {
					result.current.loadDatasourceDetails();
				});

				await waitFor(() => {
					expect(result.current.status).toEqual(status);
				});
			},
		);
	});

	describe('#reset()', () => {
		const customSetup = async () => {
			const { result, rerender } = setup();

			rerender({
				parameters: {},
			});

			await waitFor(() => {
				expect(result.current.status).toBe('resolved');
			});

			return { result, rerender };
		};

		it("should set status to 'empty' when reset() called", async () => {
			const { result } = await customSetup();

			act(() => {
				result.current.reset();
			});

			await waitFor(() => {
				expect(result.current.status).toBe('empty');
			});
		});

		it('should set response items to empty array [] when reset() called', async () => {
			const { result } = await customSetup();

			await waitFor(() => {
				expect(result.current.responseItems).toEqual(mockDatasourceDataResponse.data.items);
			});

			act(() => {
				result.current.reset();
			});

			await waitFor(() => {
				expect(result.current.responseItems).toEqual([]);
			});
		});

		describe('duplicate-row deduplication', () => {
			it('should allow ARIs to be loaded again after reset', async () => {
				const { result } = setup();

				await waitFor(() => {
					expect(result.current.responseItems).toEqual(mockDatasourceDataResponse.data.items);
				});

				act(() => {
					result.current.reset();
				});

				await waitFor(() => {
					expect(getDatasourceData).toHaveBeenCalledTimes(2);
					expect(result.current.responseItems).toEqual(mockDatasourceDataResponse.data.items);
				});
			});
		});

		it('should set hasNextPage to true when reset() called', async () => {
			getDatasourceData = jest.fn().mockResolvedValue({
				meta: mockDatasourceDataResponse.meta,
				data: {
					...mockDatasourceDataResponse.data,
					nextPageCursor: undefined,
				},
			});

			const { result, rerender } = setup();

			await waitFor(() => {
				expect(result.current.hasNextPage).toBe(false);
			});

			rerender({
				parameters: {},
			});

			act(() => {
				result.current.reset();
			});

			await waitFor(() => {
				expect(result.current.hasNextPage).toBe(true);
			});
		});

		it('should set totalCount to undefined when reset() called', async () => {
			const { result } = await customSetup();

			await waitFor(() => {
				expect(result.current.totalCount).toEqual(1234);
			});

			act(() => {
				result.current.reset();
			});

			await waitFor(() => {
				expect(result.current.totalCount).toBe(undefined);
			});
		});

		it('should call onNextPage after reset() called', async () => {
			const { result } = setup();

			await waitFor(() => {
				expect(getDatasourceData).toHaveBeenCalledTimes(1);
				// Check third, shouldForceRequest argument to be false by default
				expect(asMock(getDatasourceData).mock.calls[0][2]).toBe(false);
			});

			asMock(getDatasourceData).mockReset();

			act(() => {
				result.current.reset();
			});

			await waitFor(() => {
				expect(getDatasourceData).toHaveBeenCalledTimes(1);
				// Check third, shouldForceRequest argument to be still false by default
				expect(asMock(getDatasourceData).mock.calls[0][2]).toBe(false);
			});
		});

		it('should use provided shouldForceRequest value when next time data requested', async () => {
			const { result } = setup();

			asMock(getDatasourceData).mockReset();
			act(() => {
				result.current.reset({ shouldForceRequest: true });
			});
			await waitFor(() => {
				expect(getDatasourceData).toHaveBeenCalledTimes(1);
				// Check third, shouldForceRequest argument to be true this time only;
				expect(asMock(getDatasourceData).mock.calls[0][2]).toBe(true);
			});

			asMock(getDatasourceData).mockReset();
			act(() => {
				result.current.reset();
			});

			await waitFor(() => {
				// Check third, shouldForceRequest argument to be back to false by default
				expect(asMock(getDatasourceData).mock.calls[0][2]).toBe(false);
			});
		});

		it('should set nextCursor to undefined when reset() called', async () => {
			const { result, rerender } = setup();

			act(() => {
				result.current.onNextPage();
			});

			await waitFor(() => {
				expect(getDatasourceData.mock.calls).toEqual(
					expect.arrayContaining([
						[mockDatasourceId, expect.objectContaining({ pageCursor: undefined }), false],
					]),
				);
			});

			rerender({
				parameters: {},
			});

			act(() => {
				result.current.reset();
			});

			act(() => {
				result.current.onNextPage();
			});

			await waitFor(() => {
				expect(getDatasourceData).toHaveBeenLastCalledWith(
					mockDatasourceId,
					expect.objectContaining({
						pageCursor: undefined,
					}),
					false,
				);
			});
		});

		it('should not fire analytics event "ui.nextItem.loaded" when reset() is called', async () => {
			const { result } = setup();

			asMock(getDatasourceData).mockReset();
			asMock(getDatasourceData).mockResolvedValue(mockDatasourceDataResponseWithSchema);

			act(() => {
				result.current.reset();
			});

			await waitFor(() => {
				expect(result.current.status).toBe('resolved');
				expect(onAnalyticFireEvent).not.toHaveBeenCalledWith({
					action: 'loaded',
					actionSubject: 'nextItem',
					eventType: 'track',
				});
			});
		});

		it('should reset authDetails when reset() is called', async () => {
			asMock(getDatasourceData).mockResolvedValue({
				...mockDatasourceDataResponseWithSchema,
				meta: {
					access: 'unauthorized',
					providerName: 'Amplitude',
					auth: [
						{
							key: 'amplitude',
							displayName: 'Atlassian Links - Amplitude',
							url: 'https://id.atlassian.com/login',
						},
					],
				},
			});

			const { result } = setup();

			await waitFor(() => {
				expect(result.current.authDetails).toEqual([
					{
						key: 'amplitude',
						displayName: 'Atlassian Links - Amplitude',
						url: 'https://id.atlassian.com/login',
					},
				]);
			});

			asMock(getDatasourceData).mockReset();

			act(() => {
				result.current.reset();
			});

			await waitFor(() => {
				expect(result.current.authDetails).toEqual([]);
			});
		});
	});

	describe('error logging', () => {
		beforeEach(() => {
			asMock(getDatasourceData).mockReset();
			asMock(getDatasourceDetails).mockReset();
			asMock(captureException).mockReset();
		});

		describe('when getDatasourceData fails with an `Error`', () => {
			it('should log to Splunk and log to Sentry', async () => {
				const mockError = new Error('Mock error');
				asMock(getDatasourceData).mockRejectedValueOnce(new Error('Mock error'));

				setup();

				await waitFor(() => {
					expect(onAnalyticFireEvent).toBeFiredWithAnalyticEventOnce(
						{
							payload: {
								action: 'operationFailed',
								actionSubject: 'datasource',
								eventType: 'operational',
								attributes: {
									errorLocation: 'onNextPage',
									status: null,
									traceId: null,
									reason: 'internal',
								},
							},
						},
						EVENT_CHANNEL,
					);
					expect(captureException).toHaveBeenCalledWith(mockError, 'link-datasource', {
						datasourceId: mockDatasourceId,
					});
				});
			});
		});

		it('when getDatasourceData fails with a `Response`, it should log to Splunk and log to Sentry conditionally based on FF', async () => {
			asMock(getDatasourceData).mockRejectedValueOnce(
				new Response('', {
					status: 500,
					headers: { 'x-trace-id': 'mocktraceid' },
				}),
			);

			setup();

			await waitFor(() => {
				expect(onAnalyticFireEvent).toBeFiredWithAnalyticEventOnce(
					{
						payload: {
							action: 'operationFailed',
							actionSubject: 'datasource',
							eventType: 'operational',
							attributes: {
								errorLocation: 'onNextPage',
								status: 500,
								traceId: 'mocktraceid',
								reason: 'response',
							},
						},
					},
					EVENT_CHANNEL,
				);
				expect(captureException).toHaveBeenCalledTimes(0);
			});
		});

		describe('when `getDatasourceDetails` fails with an `Error`', () => {
			it('should log to Splunk and log to Sentry', async () => {
				const mockError = new Error('Mock error');
				asMock(getDatasourceData).mockResolvedValueOnce({
					...mockDatasourceDataResponseWithSchema,
				});
				asMock(getDatasourceDetails).mockRejectedValueOnce(new Error('Mock error'));

				const { result } = setup();
				act(() => {
					result.current.loadDatasourceDetails();
				});

				await waitFor(() => {
					expect(onAnalyticFireEvent).toBeFiredWithAnalyticEventOnce(
						{
							payload: {
								action: 'operationFailed',
								actionSubject: 'datasource',
								eventType: 'operational',
								attributes: {
									errorLocation: 'loadDatasourceDetails',
									status: null,
									traceId: null,
									reason: 'internal',
								},
							},
						},
						EVENT_CHANNEL,
					);
					expect(captureException).toHaveBeenCalledWith(mockError, 'link-datasource', {
						datasourceId: mockDatasourceId,
					});
				});
			});
		});

		it('when `getDatasourceDetails` fails with a `Response`, it should log to Splunk only', async () => {
			asMock(getDatasourceData).mockResolvedValueOnce({
				...mockDatasourceDataResponseWithSchema,
			});
			asMock(getDatasourceDetails).mockRejectedValueOnce(
				new Response('', {
					status: 500,
					headers: { 'x-trace-id': 'mocktraceid' },
				}),
			);

			const { result } = setup();
			act(() => {
				result.current.loadDatasourceDetails();
			});

			await waitFor(() => {
				expect(onAnalyticFireEvent).toBeFiredWithAnalyticEventOnce(
					{
						payload: {
							action: 'operationFailed',
							actionSubject: 'datasource',
							eventType: 'operational',
							attributes: {
								errorLocation: 'loadDatasourceDetails',
								status: 500,
								traceId: 'mocktraceid',
								reason: 'response',
							},
						},
					},
					EVENT_CHANNEL,
				);
				expect(captureException).toHaveBeenCalledTimes(0);
			});
		});

		it('should not log an operational event or a sentry event when getDatasourceData succeeds', async () => {
			asMock(getDatasourceData).mockResolvedValueOnce({
				...mockDatasourceDataResponseWithSchema,
			});
			setup();

			await waitFor(() => {
				// One event is fired for success of action discovery
				expect(onAnalyticFireEvent).toHaveBeenCalledTimes(1);
				expect(onAnalyticFireEvent).toBeFiredWithAnalyticEventOnce({
					payload: {
						action: 'success',
						actionSubject: 'actionDiscovery',
						eventType: 'operational',
					},
				});
				expect(captureException).toHaveBeenCalledTimes(0);
			});
		});

		it('should not log an operational event or a sentry event when getDatasourceDetails succeeds', async () => {
			asMock(getDatasourceData).mockResolvedValueOnce({
				...mockDatasourceDataResponseWithSchema,
			});
			asMock(getDatasourceDetails).mockResolvedValueOnce({
				...mockDatasourceDetailsResponse,
				data: {
					schema: {
						properties: [
							{
								key: 'newcol',
								title: 'New Column',
								type: 'string',
							},
						],
					},
				},
			});
			const { result } = setup();
			act(() => {
				result.current.loadDatasourceDetails();
			});
			await waitFor(() => {
				// One event is fired for success of action discovery
				expect(onAnalyticFireEvent).toHaveBeenCalledTimes(1);
				expect(onAnalyticFireEvent).toBeFiredWithAnalyticEventOnce({
					payload: {
						action: 'success',
						actionSubject: 'actionDiscovery',
						eventType: 'operational',
					},
				});
				expect(captureException).toHaveBeenCalledTimes(0);
			});
		});
	});
});
