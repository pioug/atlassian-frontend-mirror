import React from 'react';

import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import fetchMock from 'fetch-mock/cjs/client';
import { IntlProvider } from 'react-intl';
import { defaultRegistry } from 'react-sweet-state';

import { mockActionsDiscoveryEmptyResponse } from '@atlaskit/link-client-extension/use-data-source-client-extension/mockActionsDiscoveryEmptyResponse';
import { SmartCardProvider } from '@atlaskit/link-provider/smart-card-provider';
import { ORS_ACTIONS_DISCOVERY_ENDPOINT } from '@atlaskit/link-test-helpers/datasource';
import { MockIntersectionObserverFactory } from '@atlaskit/link-test-helpers/intersection-observer';
import type {
	DatasourceDataResponseItem,
	DatasourceDataSchema,
} from '@atlaskit/linking-types/datasource';
import type { AtomicActionInterface } from '@atlaskit/linking-types/datasource-actions';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import * as localeMessages from '../../common/utils/locale/fetch-messages-for-locale';
import { DatasourceExperienceIdProvider } from '../../contexts/datasource-experience-id/datasource-experience-id-provider';
import { ActionsStore } from '../../state/actions';
import { ASSETS_LIST_OF_LINKS_DATASOURCE_ID } from '../assets-modal';
import * as tooltipGate from '../assets-modal/is-assets-attribute-tooltip-enabled';
import * as referenceGate from '../assets-modal/is-assets-reference-attribute-feature-enabled';
import { loadingErrorMessages, missingColumnsMessages } from '../common/error-state/messages';
import {
	mockActionKey,
	mockActionsDiscoveryEndpoint,
	mockFetchDatasourceDataEndpoint,
} from './__tests__/_utils';
import { DatasourceTableView } from './datasourceTableView';
import type { DatasourceTableViewProps } from './types';

jest.mock('@atlaskit/link-client-extension/use-data-source-client-extension', () => {
	const originalModule = jest.requireActual(
		'@atlaskit/link-client-extension/use-data-source-client-extension',
	);
	return {
		...jest.requireActual('@atlaskit/link-client-extension/use-data-source-client-extension'),
		useDatasourceClientExtension: jest.fn(() => {
			const result = originalModule.useDatasourceClientExtension();

			/**
			 * The below overrides force new requests for all datasource + actions discovery requests
			 */
			return {
				...result,
				getDatasourceData: (datasourceId: any, data: any, force: any) =>
					result.getDatasourceData(datasourceId, data, true),
				getDatasourceActionsAndPermissions: (data: any, force: any) =>
					result.getDatasourceActionsAndPermissions(data, true),
			};
		}),
	};
});

describe('2-way sync', () => {
	const actionsStore = defaultRegistry.getStore(ActionsStore);

	type ItemWithPermissionMock = {
		ari: string;
		fieldKey: string;
		fieldValue: string;
		isEditable: boolean;
	};

	const mockFetchDatasourceData = (mockItems: ItemWithPermissionMock[], hasNextPage = false) => {
		const items = mockItems.map((item) => {
			const dataItem: DatasourceDataResponseItem = { ari: { data: item.ari } };
			dataItem[item.fieldKey] = { data: item.fieldValue };
			return dataItem;
		});

		const schema: DatasourceDataSchema = {
			properties: Array.from(new Set(items.flatMap((item) => Object.keys(item)))).map((key) => ({
				key,
				type: 'string',
				title: key,
			})),
		};

		mockFetchDatasourceDataEndpoint({
			meta: {
				product: 'acme',
				destinationObjectTypes: ['issue'],
				objectTypesEntity: 'work-item',
			},
			data: {
				items,
				schema,
				nextPageCursor: hasNextPage ? 'next-cursor' : undefined,
			},
		});
	};

	const mockActionsDiscovery = (mockItems: ItemWithPermissionMock[], integrationKey: string) => {
		const actions: AtomicActionInterface[] = Array.from(
			new Set(mockItems.map((item) => item.fieldKey)),
		).map((fieldKey) => ({
			integrationKey: integrationKey,
			actionKey: mockActionKey(fieldKey),
			fieldKey,
			type: 'string',
		}));
		const permissions = mockItems
			.filter((item) => item.isEditable)
			.map((item) => ({
				ari: item.ari,
				isEditable: item.isEditable,
				fieldKey: item.fieldKey,
			}));

		mockActionsDiscoveryEndpoint({
			actions,
			permissions: {
				data: permissions,
			},
		});
	};

	const mockOnePageOfItemsWithPermissions = ({
		items,
		integrationKey,
		hasNextPage = false,
	}: {
		hasNextPage?: boolean;
		integrationKey: string;
		items: ItemWithPermissionMock[];
	}) => {
		mockFetchDatasourceData(items, hasNextPage);
		mockActionsDiscovery(items, integrationKey);
	};

	const renderTable = (props: Partial<DatasourceTableViewProps> = {}, locale = 'en') => {
		return render(
			<DatasourceTableView
				datasourceId="datasource"
				parameters={{
					cloudId: 'some-cloud-id',
					jql: 'some-jql-query',
				}}
				visibleColumnKeys={['summary']}
				{...props}
			/>,
			{
				wrapper: ({ children }) => (
					<DatasourceExperienceIdProvider>
						<SmartCardProvider>
							<IntlProvider locale={locale}>{children}</IntlProvider>
						</SmartCardProvider>
					</DatasourceExperienceIdProvider>
				),
			},
		);
	};

	it.each([false, true])(
		'reopens a saved nested Asset field using its root schema (parent selected: %s)',
		async (parentSelected) => {
			passGate('astral_assets_macro_table_ui_uplift');
			passGate('platform_lp_sllv_assets_reference_attribute_headers');
			passGate('astral_assets_macro_table_ui_coloumn_reorder');
			const reference = {
				key: 'operating system:1',
				title: 'Operating system',
				type: 'objectReference',
			} as const;
			const child = {
				key: 'operating system:1::version:0:0',
				title: 'Operating system.Version',
				childTitle: 'Version',
				parentKey: reference.key,
				type: 'string',
			} as const;
			const serial = { key: 'serial:0:0', title: 'Serial', type: 'string' } as const;
			const properties = parentSelected ? [reference, child, serial] : [child, serial];
			const fields = properties.map(({ key }) => key);
			mockFetchDatasourceDataEndpoint({
				meta: {
					access: 'granted',
					product: 'assets',
					extensionKey: 'assets-object-provider',
					destinationObjectTypes: ['assets'],
					auth: [],
				},
				data: {
					schema: { properties, defaultProperties: [serial.key] },
					items: [{ [child.key]: { data: '14.2' }, [serial.key]: { data: 'LT-001' } }],
					totalCount: 1,
				},
			});
			const details = /\/gateway\/api\/object-resolver\/datasource\/[^/]+\/fetch\/details/;
			fetchMock.post(details, (_url: string, options: Request | RequestInit) => {
				const request = JSON.parse(String(options.body));
				return {
					meta: { access: 'granted', auth: [] },
					data: {
						schema: {
							properties: request.parameters.parentFieldKey
								? [child]
								: [{ ...reference, nestedPropertiesAvailable: true }, serial],
							defaultProperties: [serial.key],
						},
					},
				};
			});
			const onChange = jest.fn();
			renderTable({
				datasourceId: ASSETS_LIST_OF_LINKS_DATASOURCE_ID,
				visibleColumnKeys: fields,
				parameters: {
					aql: 'objectType = Laptop',
					schemaId: '41',
					workspaceId: String(parentSelected),
					version: '2',
				},
				onVisibleColumnKeysChange: onChange,
			});
			await screen.findByText('14.2');
			expect(fetchMock.called(details)).toBe(false);
			fireEvent.click(screen.getByTestId('column-picker-trigger-button'));
			const group = await screen.findByRole('option', { name: 'Operating system' });
			expect(group).toHaveAttribute('aria-selected', String(parentSelected));
			expect(
				screen
					.getAllByTestId('column-picker-drag-handle')
					.some((handle) => handle.parentElement?.contains(group)),
			).toBe(true);
			fireEvent.click(await screen.findByTestId('reference-expander-' + reference.key));
			expect(await screen.findByRole('option', { name: 'Version' })).toHaveAttribute(
				'aria-selected',
				'true',
			);
			expect(screen.getAllByRole('option', { name: 'Operating system' })).toHaveLength(1);
			expect(onChange).not.toHaveBeenCalled();
		},
	);

	describe.each([false, true])('with table uplift %s', (uplift) => {
		it.each([
			[false, false, false],
			[false, false, true],
			[false, true, false],
			[false, true, true],
			[true, false, false],
			[true, false, true],
			[true, true, false],
			[true, true, true],
		])('honors nesting=%s, tooltips=%s and reorder=%s', async (nesting, tooltips, reorder) => {
			(uplift ? passGate : failGate)('astral_assets_macro_table_ui_uplift');
			(nesting ? passGate : failGate)('platform_lp_sllv_assets_reference_attribute_headers');
			(tooltips ? passGate : failGate)('astral_assets_macro_attribute_tooltips');
			(reorder ? passGate : failGate)('astral_assets_macro_table_ui_coloumn_reorder');

			const serial = { key: 'serial:0:0', title: 'Serial', type: 'string' } as const;
			const os = { key: 'os:1', title: 'Operating system', type: 'objectReference' } as const;
			const meta = {
				access: 'granted' as const,
				auth: [],
				product: 'assets',
				extensionKey: 'assets-object-provider',
				destinationObjectTypes: ['assets'],
			};
			mockFetchDatasourceDataEndpoint({
				meta,
				data: {
					schema: { properties: [serial, os], defaultProperties: [serial.key] },
					items: [
						{
							[serial.key]: { data: 'LT-001' },
							[os.key]: { data: { url: 'https://example.com/os', text: 'Linux' } },
						},
					],
					totalCount: 1,
				},
			});
			fetchMock.post(/\/fetch\/details$/, {
				meta,
				data: {
					schema: {
						properties: [
							{
								...serial,
								sourceObjectTypes: [{ id: '1', name: 'Laptop' }],
								assetsAttributeType: 'text',
							},
							{ ...os, nestedPropertiesAvailable: true },
						],
						defaultProperties: [serial.key],
					},
				},
			});

			renderTable({
				datasourceId: ASSETS_LIST_OF_LINKS_DATASOURCE_ID,
				parameters: {
					workspaceId: 'workspace',
					schemaId: '41',
					aql: 'objectType = Laptop',
					version: '2',
				},
				visibleColumnKeys: [serial.key, os.key],
				nestedSelectionEnabled: true,
				onVisibleColumnKeysChange: jest.fn(),
			});
			await screen.findByText('LT-001');
			expect(Boolean(screen.queryByTestId('link-datasource-render-type--object-reference'))).toBe(
				uplift,
			);
			fireEvent.click(screen.getByTestId('column-picker-trigger-button'));
			const menu = within(await screen.findByTestId('column-picker-popup--menu'));
			await menu.findByText('Operating system');
			expect(Boolean(menu.queryByTestId('reference-expander-' + os.key))).toBe(nesting && uplift);
			expect(Boolean(menu.queryByText('Details for Serial'))).toBe(tooltips);
			expect(menu.queryAllByTestId('column-picker-drag-handle').length > 0).toBe(reorder);
		});
	});

	const ari = 'ari:cloud:platform::site/123';
	const alternateAri = 'ari:cloud:platform::site/456';

	beforeEach(() => {
		actionsStore.storeState.resetState();
		fetchMock.reset();
	});

	it.each(['tooltips', 'nesting'] as const)(
		'shows %s after its gate is enabled on a macro whose picker was already opened',
		async (feature) => {
			const tooltip = jest
				.spyOn(tooltipGate, 'isAssetsAttributeTooltipEnabled')
				.mockReturnValue(false);
			const nesting = jest
				.spyOn(referenceGate, 'isAssetsReferenceAttributeFeatureEnabled')
				.mockReturnValue(false);
			const serial = { key: 'serial:0:0', title: 'Serial', type: 'string' } as const;
			const os = { key: 'os:1', title: 'Operating system', type: 'objectReference' } as const;
			const meta = { access: 'granted' as const, auth: [] };
			mockFetchDatasourceDataEndpoint({
				meta,
				data: {
					schema: { properties: [serial, os], defaultProperties: [serial.key] },
					items: [{ [serial.key]: { data: 'LT-001' } }],
					totalCount: 1,
				},
			});
			fetchMock.post(/\/fetch\/details$/, {
				meta,
				data: {
					schema: {
						properties: [
							{
								...serial,
								sourceObjectTypes: [{ id: '1', name: 'Laptop' }],
								assetsAttributeType: 'text',
							},
							{ ...os, nestedPropertiesAvailable: true },
						],
					},
				},
			});
			const props = {
				datasourceId: ASSETS_LIST_OF_LINKS_DATASOURCE_ID,
				parameters: {
					aql: 'objectType = Laptop',
					schemaId: '41',
					workspaceId: feature,
					version: '2',
				},
				visibleColumnKeys: [os.key, serial.key],
				nestedSelectionEnabled: true,
				onVisibleColumnKeysChange: jest.fn(),
			};
			try {
				const { rerender } = renderTable(props);
				await screen.findByText('LT-001');
				fireEvent.click(screen.getByTestId('column-picker-trigger-button'));
				await screen.findByRole('option', { name: 'Serial' });
				expect(screen.queryByText('Details for Serial')).toBeNull();
				expect(screen.queryByTestId('reference-expander-' + os.key)).toBeNull();
				fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Escape' });

				const featureGate = feature === 'nesting' ? nesting : tooltip;
				featureGate.mockReturnValue(true);
				rerender(<DatasourceTableView {...props} />);
				fireEvent.click(screen.getByTestId('column-picker-trigger-button'));
				if (feature === 'nesting') {
					expect(await screen.findByTestId('reference-expander-' + os.key)).toBeVisible();
					expect(screen.queryByText('Details for Serial')).toBeNull();
				} else {
					fireEvent.mouseEnter(await screen.findByText('Details for Serial'));
					const popup = await screen.findByRole('tooltip');
					expect(popup).toHaveTextContent('Laptop');
					expect(popup).toHaveTextContent('Text');
					expect(screen.queryByTestId('reference-expander-' + os.key)).toBeNull();
				}
				expect(props.onVisibleColumnKeysChange).not.toHaveBeenCalled();
			} finally {
				nesting.mockRestore();
				tooltip.mockRestore();
			}
		},
	);

	it('requests restored Assets columns and their schema together when attribute tooltips are off', async () => {
		const parentGate = jest
			.spyOn(referenceGate, 'isAssetsReferenceAttributeFeatureEnabled')
			.mockReturnValue(false);
		const attributeTooltip = jest
			.spyOn(tooltipGate, 'isAssetsAttributeTooltipEnabled')
			.mockReturnValue(false);
		const endpoint = `/gateway/api/object-resolver/datasource/${ASSETS_LIST_OF_LINKS_DATASOURCE_ID}/fetch/data`;
		const requests: { fields: string[]; includeSchema: boolean }[] = [];
		fetchMock.post(endpoint, (_url: string, { body }: RequestInit) => {
			const request = JSON.parse(String(body));
			requests.push(request);
			const fields: string[] = request.fields;
			const item: DatasourceDataResponseItem = {};
			for (const key of fields) {
				item[key] = { data: `value ${key}` };
			}
			return {
				meta: { access: 'granted', visibility: 'restricted' },
				data: {
					totalCount: 1,
					items: [item],
					schema: request.includeSchema
						? { properties: fields.map((key) => ({ key, title: key, type: 'string' })) }
						: undefined,
				},
			};
		});
		const props = {
			datasourceId: ASSETS_LIST_OF_LINKS_DATASOURCE_ID,
			parameters: { aql: 'objectType = Laptop' },
			visibleColumnKeys: ['Label', 'OS::Version'],
		};
		const { rerender } = renderTable(props);
		await screen.findByRole('cell', { name: 'value Label' });
		expect(requests).toHaveLength(1);
		parentGate.mockReturnValue(true);
		rerender(<DatasourceTableView {...props} />);
		await screen.findByRole('cell', { name: 'value OS::Version' });
		expect(requests.slice(1)).toEqual([
			expect.objectContaining({ fields: props.visibleColumnKeys, includeSchema: true }),
		]);
		parentGate.mockReturnValue(false);
		rerender(<DatasourceTableView {...props} />);
		await screen.findByRole('cell', { name: 'value Label' });
		expect(screen.queryByRole('cell', { name: 'value OS::Version' })).not.toBeInTheDocument();
		expect(requests.slice(2)).toEqual([
			expect.objectContaining({ fields: ['Label'], includeSchema: true }),
		]);
		parentGate.mockRestore();
		attributeTooltip.mockRestore();
	});

	it('replaces a successful response with no columns with recovery instructions and no refresh action', async () => {
		mockFetchDatasourceDataEndpoint({
			meta: {},
			data: {
				items: [{ ari: { data: ari }, id: { data: 'TEST-1' } }],
				schema: { properties: [] },
				totalCount: 1,
			},
		});
		renderTable({ visibleColumnKeys: ['unavailable-column'] });

		await screen.findByText("We can't display these columns");
		expect(screen.getByTestId('datasource--loading-error')).toHaveTextContent(
			"These columns aren't available: unavailable-column. Edit this table to select different columns.",
		);
		expect(screen.queryByTestId('datasource-table-view-skeleton')).not.toBeInTheDocument();
		expect(screen.queryByRole('button', { name: 'Refresh' })).not.toBeInTheDocument();
	});

	it('loads translated messages for the unavailable-columns error', async () => {
		const loader = jest.spyOn(localeMessages, 'fetchMessagesForLocale').mockResolvedValue({
			[missingColumnsMessages.missingColumnsTitle.id]: 'Colonnes indisponibles',
			[missingColumnsMessages.missingColumnsDescriptionWithNames.id]:
				'Colonnes indisponibles : {columns}. Modifiez les colonnes du tableau.',
		});
		try {
			mockFetchDatasourceDataEndpoint({
				meta: {},
				data: {
					items: [{ ari: { data: ari }, id: { data: 'TEST-1' } }],
					schema: { properties: [] },
					totalCount: 1,
				},
			});
			renderTable({ visibleColumnKeys: ['column-one', 'column-two'] }, 'fr');

			await screen.findByText('Colonnes indisponibles');
			expect(loader).toHaveBeenCalledWith('fr');
			expect(screen.getByTestId('datasource--loading-error')).toHaveTextContent(
				'Colonnes indisponibles : column-one et column-two. Modifiez les colonnes du tableau.',
			);
		} finally {
			loader.mockRestore();
		}
	});

	it('loads translated messages and preserves refresh for network errors', async () => {
		const loader = jest.spyOn(localeMessages, 'fetchMessagesForLocale').mockResolvedValue({
			[loadingErrorMessages.unableToLoadResults.id]: 'Chargement impossible',
			[loadingErrorMessages.checkConnection.id]: 'Vérifiez votre connexion.',
			[loadingErrorMessages.refresh.id]: 'Actualiser',
		});
		try {
			fetchMock.post('/gateway/api/object-resolver/datasource/datasource/fetch/data', 500);
			renderTable({}, 'fr');

			await screen.findByText('Chargement impossible');
			expect(screen.getByText('Vérifiez votre connexion.')).toBeInTheDocument();
			expect(screen.getByRole('button', { name: 'Actualiser' })).toBeEnabled();
			expect(loader).toHaveBeenCalledWith('fr');
		} finally {
			loader.mockRestore();
		}
	});

	describe('when jaws enabled', () => {
		it('cells should not be editable when there are no update actions available', async () => {
			mockFetchDatasourceData([
				{
					ari: ari,
					fieldKey: 'summary',
					fieldValue: 'Hello world',
					isEditable: true,
				},
			]);
			mockActionsDiscoveryEndpoint(mockActionsDiscoveryEmptyResponse);

			renderTable();
			await screen.findByRole('cell', { name: 'Hello world' });

			await waitFor(() => {
				expect(fetchMock.called(ORS_ACTIONS_DISCOVERY_ENDPOINT)).toBe(true);
			});

			await waitFor(() => {
				expect(actionsStore.storeState.getState()).toStrictEqual({
					actionsByIntegration: {},
					permissions: {},
				});
			});
		});

		it('cells should not be editable when there are actions, but the user does not have sufficient permission to edit', async () => {
			mockOnePageOfItemsWithPermissions({
				items: [
					{
						ari: ari,
						fieldKey: 'summary',
						fieldValue: 'Hello world',
						isEditable: false,
					},
				],
				integrationKey: 'acme',
			});

			renderTable();
			await screen.findByRole('cell', { name: 'Hello world' });

			await waitFor(() => {
				expect(fetchMock.called(ORS_ACTIONS_DISCOVERY_ENDPOINT)).toBe(true);
			});

			await waitFor(() => {
				expect(actionsStore.storeState.getState()).toStrictEqual({
					actionsByIntegration: {
						acme: {
							summary: {
								actionKey: mockActionKey('summary'),
								type: 'string',
							},
						},
					},
					permissions: {},
				});
			});
		});

		it('cells should be editable when user has sufficient permission to perform an update', async () => {
			mockOnePageOfItemsWithPermissions({
				items: [
					{
						ari: ari,
						fieldKey: 'summary',
						fieldValue: 'Hello world',
						isEditable: true,
					},
				],
				integrationKey: 'acme',
			});

			renderTable();

			await screen.findByRole('cell', { name: 'Hello world' });

			await waitFor(() => {
				expect(fetchMock.called(ORS_ACTIONS_DISCOVERY_ENDPOINT)).toBe(true);
			});

			await waitFor(() => {
				expect(actionsStore.storeState.getState()).toStrictEqual({
					actionsByIntegration: {
						acme: {
							summary: {
								actionKey: mockActionKey('summary'),
								type: 'string',
							},
						},
					},
					permissions: {
						[ari]: {
							summary: {
								isEditable: true,
							},
						},
					},
				});
			});
		});

		describe('when scrolling', () => {
			jest.useFakeTimers();
			let systemIntersectionObserver: any;
			let mockGetEntries: any;

			beforeEach(() => {
				systemIntersectionObserver = window.IntersectionObserver;

				mockGetEntries = jest.fn().mockImplementation(() => [{ isIntersecting: false }]);
				const mockIntersectionObserverOpts = {
					disconnect: jest.fn(),
					getMockEntries: mockGetEntries,
				};
				window.IntersectionObserver = MockIntersectionObserverFactory(mockIntersectionObserverOpts);
			});

			afterEach(() => {
				window.IntersectionObserver = systemIntersectionObserver;
			});

			const scrollToBottom = () => {
				mockGetEntries.mockImplementation(() => [{ isIntersecting: true }]);
				act(() => {
					jest.runOnlyPendingTimers();
				});
			};

			it('editable cells should be recognized for items loaded after scrolling', async () => {
				// first page item
				mockOnePageOfItemsWithPermissions({
					items: [
						{
							ari,
							fieldKey: 'summary',
							fieldValue: 'Hello world',
							isEditable: true,
						},
					],
					integrationKey: 'acme',
					hasNextPage: true,
				});

				// second page item
				mockOnePageOfItemsWithPermissions({
					items: [
						{
							ari: alternateAri,
							fieldKey: 'description',
							fieldValue: 'A whole new world',
							isEditable: false,
						},
					],
					integrationKey: 'acme',
					hasNextPage: false,
				});

				renderTable();
				await screen.findByRole('cell', { name: 'Hello world' });

				scrollToBottom();

				await waitFor(() => {
					expect(fetchMock.calls(ORS_ACTIONS_DISCOVERY_ENDPOINT)).toHaveLength(2);
				});
				expect(actionsStore.storeState.getState()).toStrictEqual({
					actionsByIntegration: {
						acme: {
							summary: {
								actionKey: mockActionKey('summary'),
								type: 'string',
							},
							description: {
								actionKey: mockActionKey('description'),
								type: 'string',
							},
						},
					},
					permissions: {
						[ari]: {
							summary: {
								isEditable: true,
							},
						},
					},
				});
			});
		});
	});
	it('should capture and report a11y violations', async () => {
		const { container } = render(
			<DatasourceTableView
				datasourceId="datasource"
				parameters={{
					cloudId: 'some-cloud-id',
					jql: 'some-jql-query',
				}}
				visibleColumnKeys={['summary']}
			/>,
			{
				wrapper: ({ children }) => (
					<DatasourceExperienceIdProvider>
						<SmartCardProvider>
							<IntlProvider locale="en">{children}</IntlProvider>
						</SmartCardProvider>
					</DatasourceExperienceIdProvider>
				),
			},
		);
		await expect(container).toBeAccessible();
	});
});
