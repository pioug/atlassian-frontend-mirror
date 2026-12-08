import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

import isEqual from 'lodash/isEqual';

import { isFedRamp } from '@atlaskit/atlassian-context/is-fedramp';
import {
	DEFAULT_GET_DATASOURCE_DATA_PAGE_SIZE,
	useDatasourceClientExtension,
} from '@atlaskit/link-client-extension/use-data-source-client-extension';
import type {
	DatasourceDataRequest,
	DatasourceDataResponseItem,
	DatasourceDataSchema,
	DatasourceMeta,
	DatasourceParameters,
	DatasourceResponseSchemaProperty,
	DatasourceTableStatusType,
} from '@atlaskit/linking-types/datasource';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import { useDatasourceAnalyticsEvents } from '../analytics';
import { useDatasourceActions } from '../state';
import { useDiscoverActions } from '../state/actions/useDiscoverActions';
import { ASSETS_LIST_OF_LINKS_DATASOURCE_ID } from '../ui/assets-modal';
import { isAssetsAttributeTooltipEnabled } from '../ui/assets-modal/is-assets-attribute-tooltip-enabled';
import { isAssetsReferenceAttributeFeatureEnabled } from '../ui/assets-modal/is-assets-reference-attribute-feature-enabled';
import { mergeAssetsPickerDetails } from '../ui/assets-modal/merge-assets-picker-details';
import useErrorLogger from './useErrorLogger';
import { useIsInPDFRender } from './useIsInPDFRender';

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export const INCREASED_DATASOURCE_DATA_PAGE_SIZE = 100;

export interface onNextPageProps {
	isSchemaFromData?: boolean;
	shouldForceRequest?: boolean;
	shouldRequestFirstPage?: boolean;
}

export type NextPageType = (requestInfo?: onNextPageProps) => void;

interface ResetOptions {
	/** Used to force a request to be made even if a cache already exists for it */
	shouldForceRequest?: boolean;
	/** Resets current column data from a datasource table when issuing the new request */
	shouldResetColumns?: boolean;
}

export interface DatasourceTableState {
	/** Auth info used to connect to the provider account. */
	authDetails?: DatasourceMeta['auth'];
	/** All available columns for a datasource table to display */
	columns: DatasourceResponseSchemaProperty[];
	/** The keys belonging to all of the currently visible columns in a table */
	defaultVisibleColumnKeys: string[];
	/** List of objects types that will be included in the reponse (e.g. 'issues' for Jira) */
	destinationObjectTypes: string[];
	/** Used as an indicated of which provider type is being used - originates from ORS */
	extensionKey?: string;
	/** Indicates whether there is still more data that can be paginated */
	hasNextPage: boolean;
	/** Requests the available column schemas that can be displayed within the table */
	loadDatasourceDetails: () => Promise<void>;
	/** Requests the available data with pagination and also sets column headers if not already available */
	onNextPage: NextPageType;
	/** Indicates which provider name is being used - originates from ORS */
	providerName?: string;
	/** Resets state of the hook to be as if it is a first time it is being called. */
	reset: (options?: ResetOptions) => void;
	/** Item ids to be hydrated from a store by consumers [NOTE: They must be in the same order as responseItems] */
	responseItemIds: string[];
	/** Items to be rendered within the table */
	responseItems: DatasourceDataResponseItem[];
	/** The current status of the table for rendering of the different UI states (e.g.: loading, error, etc). */
	status: DatasourceTableStatusType;
	/** Total count of response items available for pagination in a query */
	totalCount?: number;
}

export interface DatasourceTableStateProps {
	/** Unique identifier for which type of datasource is being rendered and for making its requests */
	datasourceId: string;
	/** Keys for each of the columns to be shown in the table */
	fieldKeys?: string[];
	/** Whether an Assets rollback is hiding saved columns from the current schema. */
	hasHiddenColumns?: boolean;
	/** Parameters for making the data requests necessary to render data within the table */
	parameters?: DatasourceParameters;
}

export const useDatasourceTableState = ({
	datasourceId,
	parameters,
	fieldKeys = [],
	hasHiddenColumns = false,
}: DatasourceTableStateProps): DatasourceTableState => {
	const { fireEvent } = useDatasourceAnalyticsEvents();
	const { captureError } = useErrorLogger({ datasourceId });
	const { onAddItems } = useDatasourceActions();
	const { discoverActions } = useDiscoverActions({ captureError, fireEvent });

	const isInPDFRender = useIsInPDFRender();
	const assetsReferencesEnabled =
		datasourceId === ASSETS_LIST_OF_LINKS_DATASOURCE_ID &&
		isAssetsReferenceAttributeFeatureEnabled();
	const includeAssetsPaths = assetsReferencesEnabled && isAssetsAttributeTooltipEnabled();
	const groupAssetsReferences =
		assetsReferencesEnabled && fg('astral_assets_macro_table_ui_coloumn_reorder');
	const tracksAssetsDetails = includeAssetsPaths || groupAssetsReferences;
	const idFieldCount = 1;
	const keyFieldCount = 1;

	const [initialEmptyArray] = useState([]);
	const [defaultVisibleColumnKeys, setDefaultVisibleColumnKeys] = useState<
		DatasourceTableState['defaultVisibleColumnKeys']
	>([]);
	const [lastRequestedFieldKeys, setLastRequestedFieldKeys] = useState<string[]>([]);
	const [fullSchema, setFullSchema] = useState<DatasourceDataSchema>({
		properties: [],
	});
	const [status, setStatus] = useState<DatasourceTableState['status']>('empty');
	const [authDetails, setAuthDetails] = useState<DatasourceTableState['authDetails']>([]);
	const [responseItems, setResponseItems] =
		useState<DatasourceTableState['responseItems']>(initialEmptyArray);
	const [responseItemIds, setResponseItemIds] = useState<string[]>(initialEmptyArray);
	const [hasNextPage, setHasNextPage] = useState<DatasourceTableState['hasNextPage']>(true);
	const [nextCursor, setNextCursor] = useState<string | undefined>(undefined);
	const [columns, setColumns] = useState<DatasourceTableState['columns']>([]);
	// Lazily discovered Assets children live in the picker until /data supplies their schema.
	const needsSelectedSchema = useMemo(() => {
		if (!includeAssetsPaths || !fieldKeys.length) {
			return false;
		}
		const knownOrRequested = new Set([...columns.map(({ key }) => key), ...lastRequestedFieldKeys]);
		return fieldKeys.some((key) => !knownOrRequested.has(key));
	}, [columns, fieldKeys, includeAssetsPaths, lastRequestedFieldKeys]);
	const [totalCount, setTotalCount] = useState<DatasourceTableState['totalCount']>(undefined);
	const [shouldForceRequest, setShouldForceRequest] = useState<boolean>(false);
	const [destinationObjectTypes, setDestinationObjectTypes] = useState<
		DatasourceTableState['destinationObjectTypes']
	>([]);
	const [extensionKey, setExtensionKey] = useState<DatasourceTableState['extensionKey']>();
	const [providerName, setProviderName] = useState<DatasourceTableState['providerName']>(undefined);
	const abortController = useRef(new AbortController());
	const responseItemAris = useRef(new Set<string>());

	const { getDatasourceData, getDatasourceDetails } = useDatasourceClientExtension();

	const latestDetailsRequest = useRef<{
		datasourceId: string;
		parameters: DatasourceParameters;
		includeAssetsPaths: boolean;
		groupAssetsReferences: boolean;
		properties?: DatasourceResponseSchemaProperty[];
	}>();
	const getActiveDetailsRequest = useCallback(() => {
		const request = latestDetailsRequest.current;
		return tracksAssetsDetails &&
			request?.datasourceId === datasourceId &&
			request.includeAssetsPaths === includeAssetsPaths &&
			request.groupAssetsReferences === groupAssetsReferences &&
			isEqual(request.parameters, parameters)
			? request
			: undefined;
	}, [datasourceId, groupAssetsReferences, includeAssetsPaths, parameters, tracksAssetsDetails]);

	useIsomorphicLayoutEffect(() => {
		latestDetailsRequest.current = getActiveDetailsRequest();
	}, [getActiveDetailsRequest]);

	const loadDatasourceDetails = useCallback(async () => {
		if (!parameters) {
			return;
		}

		const request = {
			datasourceId,
			parameters,
			includeAssetsPaths,
			groupAssetsReferences,
			properties: getActiveDetailsRequest()?.properties,
		};
		if (tracksAssetsDetails) {
			latestDetailsRequest.current = request;
		}
		try {
			const {
				meta: { access, auth },
				data: { schema },
			} = await getDatasourceDetails(datasourceId, {
				parameters,
			});

			if (tracksAssetsDetails && request !== latestDetailsRequest.current) {
				return;
			}

			if (access === 'unauthorized' || access === 'forbidden') {
				setStatus(access);
				setAuthDetails(auth || initialEmptyArray);
				return;
			}

			if (!tracksAssetsDetails) {
				const additions = schema.properties.filter(
					({ key }) => !columns.some((column) => column.key === key),
				);
				if (additions.length) {
					setColumns([...columns, ...additions]);
				}
				return;
			}
			request.properties = schema.properties;
			// A concurrent /data response can supply selected paths while /details is in flight.
			setColumns((current) =>
				mergeAssetsPickerDetails(current, schema.properties, {
					includeAssetsPaths,
					groupAssetsReferences,
				}),
			);
		} catch (e) {
			if (tracksAssetsDetails && request !== latestDetailsRequest.current) {
				return;
			}
			captureError('loadDatasourceDetails', e);

			if (e instanceof Response && e.status === 401) {
				setStatus('unauthorized');
				return;
			}

			if (e instanceof Response && e.status === 403) {
				setStatus('forbidden');
				return;
			}

			setStatus('rejected');
		}
	}, [
		captureError,
		columns,
		datasourceId,
		getActiveDetailsRequest,
		getDatasourceDetails,
		groupAssetsReferences,
		includeAssetsPaths,
		parameters,
		initialEmptyArray,
		tracksAssetsDetails,
	]);

	const applySchemaProperties = useCallback(
		(schema: DatasourceDataSchema, fieldKeys: string[]) => {
			let { properties, defaultProperties = [] } = schema;
			let propertiesToBeUsed = properties;
			const propertyKeysToBeUsed =
				Array.isArray(fieldKeys) && fieldKeys.length > 0 ? fieldKeys : defaultProperties;
			if (fieldKeys.length > 0 || defaultProperties.length > 0) {
				propertiesToBeUsed = properties.filter((property) => {
					return propertyKeysToBeUsed.includes(property.key);
				});
			}

			/*Jira adds identifier fields like id and key to all data responses
      Since defaultProperties already send back the keyField, we are accounting only
      for the idField when we are using defaultProperties
      */
			if (
				properties.length > fieldKeys.length + idFieldCount + keyFieldCount &&
				properties.length > defaultProperties.length + idFieldCount
			) {
				setFullSchema(schema);
			}
			const details = getActiveDetailsRequest()?.properties;
			const pickerColumns = details
				? mergeAssetsPickerDetails(propertiesToBeUsed, details, {
						includeAssetsPaths,
						groupAssetsReferences,
					})
				: propertiesToBeUsed;
			if (!isEqual(columns, pickerColumns)) {
				setColumns(pickerColumns);
			}

			const newProperties = propertiesToBeUsed.map((prop) => prop.key);

			// when loading for the first time, we will need to set default visible props as /data does not give you that info
			// also, since we dont pass any fields, we will need to set this info as lastRequestedFieldKeys
			if (!isEqual(defaultVisibleColumnKeys, newProperties)) {
				setDefaultVisibleColumnKeys(newProperties);
			}

			if (!isEqual(lastRequestedFieldKeys, newProperties)) {
				setLastRequestedFieldKeys(newProperties);
			}
		},
		[
			columns,
			defaultVisibleColumnKeys,
			getActiveDetailsRequest,
			groupAssetsReferences,
			includeAssetsPaths,
			lastRequestedFieldKeys,
		],
	);

	const onNextPage = useCallback(
		async (requestInfo: onNextPageProps = {}) => {
			let currentAbortController: AbortController | undefined;
			/**
			 * Abort whichever request was made before this one.
			 */
			abortController.current.abort();
			/**
			 * Setup new abort controller for this request.
			 */
			abortController.current = new AbortController();
			currentAbortController = abortController.current;

			if (!parameters) {
				return;
			}
			const {
				isSchemaFromData = true,
				shouldRequestFirstPage,
				shouldForceRequest = false,
			} = requestInfo;

			const isFullSchemaLoaded = fullSchema.properties.length > 0;
			let pageSize: number;
			/*
			Note: The Assets backend currently ignores `pageSize` and always returns 100 items, so we request
			always returns 100 items, so we request 100 explicitly to keep the same behaviour once the backend starts honouring it.
			*/
			if (fg('astral_assets_default_page_size_100')) {
				pageSize =
					isInPDFRender || datasourceId === ASSETS_LIST_OF_LINKS_DATASOURCE_ID
						? INCREASED_DATASOURCE_DATA_PAGE_SIZE
						: DEFAULT_GET_DATASOURCE_DATA_PAGE_SIZE;
			} else {
				pageSize = isInPDFRender
					? INCREASED_DATASOURCE_DATA_PAGE_SIZE
					: DEFAULT_GET_DATASOURCE_DATA_PAGE_SIZE;
			}
			const requestSelectedSchema =
				needsSelectedSchema && !isSchemaFromData && shouldRequestFirstPage === true;
			const pageCursor = shouldRequestFirstPage ? undefined : nextCursor;
			const preservePickerColumns = includeAssetsPaths && (!isSchemaFromData || !!pageCursor);
			const datasourceDataRequest: DatasourceDataRequest = {
				parameters,
				pageSize,
				pageCursor,
				fields: fieldKeys,
				includeSchema:
					requestSelectedSchema ||
					(!preservePickerColumns && !isFullSchemaLoaded && isSchemaFromData),
			};

			setStatus('loading');

			try {
				const {
					meta: {
						access,
						destinationObjectTypes,
						product,
						extensionKey,
						auth,
						providerName,
						objectTypesEntity,
					},
					data: { items, nextPageCursor, totalCount, schema },
				} = await getDatasourceData(datasourceId, datasourceDataRequest, shouldForceRequest);

				/**
				 * Let the response finish and store in cache, but throw error if signal is aborted
				 */
				if (currentAbortController?.signal.aborted) {
					throw new Error('Aborted');
				}

				setExtensionKey(extensionKey);
				setProviderName(providerName);

				if (access === 'unauthorized' || access === 'forbidden') {
					setStatus(access);
					setAuthDetails(auth || initialEmptyArray);
					return;
				}
				setDestinationObjectTypes(destinationObjectTypes);
				setTotalCount(totalCount);
				setNextCursor(nextPageCursor);

				if (shouldRequestFirstPage) {
					responseItemAris.current.clear();
				}

				const itemsToAdd = items.filter((item) => {
					const ari = item.ari?.data;
					if (typeof ari !== 'string') {
						return true;
					}

					if (responseItemAris.current.has(ari)) {
						return false;
					}

					responseItemAris.current.add(ari);
					return true;
				});

				setResponseItems((currentResponseItems) => {
					if (shouldRequestFirstPage) {
						return itemsToAdd;
					}
					return [...currentResponseItems, ...itemsToAdd];
				});

				/**
				 * Product is typed as any.
				 */
				const integrationKey: unknown = product;

				/**
				 * When `entityType` is undefined, we should not discover actions it prevents unnecessary requests to Actions service
				 */
				const entityType = objectTypesEntity;

				const newIds = onAddItems(
					itemsToAdd,
					typeof integrationKey === 'string' ? integrationKey : undefined,
					entityType,
				);
				setResponseItemIds((currentIds) =>
					shouldRequestFirstPage ? newIds : [...currentIds, ...newIds],
				);

				if (!isFedRamp()) {
					if (typeof integrationKey === 'string') {
						const aris = itemsToAdd.reduce<string[]>(
							(acc, item) => (typeof item.ari?.data === 'string' ? [...acc, item.ari.data] : acc),
							[],
						);

						if (aris.length && entityType) {
							discoverActions({
								aris,
								integrationKey,
								fieldKeys,
								entityType,
							});
						}
					}
				}

				setHasNextPage(Boolean(nextPageCursor));

				if (fieldKeys.length > 0) {
					setLastRequestedFieldKeys(fieldKeys);
				}

				// A response with no items still describes its columns, so the schema is worth applying
				// to let the table keep its headers while showing the empty state.
				if (requestSelectedSchema && schema) {
					const selectedKeys = new Set(fieldKeys);
					const selected = schema.properties.filter(({ key }) => selectedKeys.has(key));
					if (selected.length) {
						setColumns((current) => {
							const updated = new Map(current.map((property) => [property.key, property]));
							for (const property of selected) {
								const previous = updated.get(property.key);
								if (property.parentKey || !previous) {
									const pickerField = previous ?? property;
									updated.set(property.key, {
										...property,
										sourceObjectTypes: pickerField.sourceObjectTypes,
										assetsAttributeType: pickerField.assetsAttributeType,
									});
								}
							}
							return Array.from(updated.values());
						});
					}
				} else if (
					!preservePickerColumns &&
					((isSchemaFromData && schema) || fullSchema.properties.length > 0)
				) {
					applySchemaProperties(schema || fullSchema, fieldKeys);
				}

				const isUserLoadingNextPage = responseItems.length !== 0 && !shouldRequestFirstPage;
				if (isUserLoadingNextPage) {
					const currentLoadedItemCount = responseItems.length;
					const newlyLoadedItemCount = itemsToAdd.length;

					fireEvent('track.nextItem.loaded', {
						extensionKey,
						destinationObjectTypes,
						loadedItemCount: currentLoadedItemCount + newlyLoadedItemCount,
					});
				}
				setStatus('resolved');
			} catch (e: any) {
				if (e.message === 'Aborted') {
					/**
					 * If the request was aborted, we don't want to change the status of the table
					 * as we are already loading the next request attempt
					 *
					 * Is not an exceptional state, do not need to captureError
					 */
					return;
				}

				captureError('onNextPage', e);

				if (e instanceof Response && e.status === 401) {
					setStatus('unauthorized');
					return;
				}

				if (e instanceof Response && e.status === 403) {
					setStatus('forbidden');
					return;
				}

				setStatus('rejected');
			}
		},
		[
			captureError,
			parameters,
			fieldKeys,
			nextCursor,
			responseItems,
			setResponseItemIds,
			onAddItems,
			getDatasourceData,
			datasourceId,
			applySchemaProperties,
			fireEvent,
			fullSchema,
			initialEmptyArray,
			discoverActions,
			isInPDFRender,
			includeAssetsPaths,
			needsSelectedSchema,
		],
	);

	const reset = useCallback(
		(options?: ResetOptions) => {
			responseItemAris.current.clear();
			setResponseItems(initialEmptyArray);
			setResponseItemIds(initialEmptyArray);
			setHasNextPage(true);
			setNextCursor(undefined);
			setTotalCount(undefined);
			setLastRequestedFieldKeys(initialEmptyArray);
			setAuthDetails(initialEmptyArray);
			setFullSchema({ properties: initialEmptyArray });
			setShouldForceRequest(options?.shouldForceRequest || false);
			if (options?.shouldResetColumns) {
				latestDetailsRequest.current = undefined;
				setColumns(initialEmptyArray);
				setDefaultVisibleColumnKeys(initialEmptyArray);
			}

			// setting the status earlier is triggering useEffects without all reset state values, hence placing this as the last state reset item
			setStatus('empty');
		},
		[initialEmptyArray],
	);

	const [previousHasHiddenColumns, setPreviousHasHiddenColumns] = useState(hasHiddenColumns);
	const hiddenColumnsChanged = hasHiddenColumns !== previousHasHiddenColumns;

	useEffect(() => {
		if (hiddenColumnsChanged) {
			setPreviousHasHiddenColumns(hasHiddenColumns);
			reset({ shouldResetColumns: true });
		}
	}, [hasHiddenColumns, hiddenColumnsChanged, reset]);

	// this takes care of requesting /data initially
	useEffect(() => {
		const isEmptyState =
			Object.keys(parameters || {}).length > 0 &&
			lastRequestedFieldKeys.length === 0 &&
			status === 'empty';

		if (isEmptyState && !hiddenColumnsChanged) {
			void onNextPage({
				shouldForceRequest,
			});
			setShouldForceRequest(false);
		}
	}, [
		hiddenColumnsChanged,
		lastRequestedFieldKeys,
		onNextPage,
		parameters,
		shouldForceRequest,
		status,
	]);

	// this takes care of requesting /data when user selects/unselects a column
	useEffect(() => {
		const canHaveNewColumns = fieldKeys.length > 0 && lastRequestedFieldKeys.length > 0;

		if (canHaveNewColumns && !hiddenColumnsChanged) {
			const hasNewColumns = fieldKeys.some((key) => !lastRequestedFieldKeys.includes(key));

			if (!hasNewColumns) {
				return;
			}

			// check if each fieldKey already appears at least once in the object keys of each response item
			const hasDataForColumns = responseItems.some((responseItem) => {
				const responseItemKeys = Object.keys(responseItem);
				return fieldKeys.every((key) => responseItemKeys.includes(key));
			});

			if (!hasDataForColumns || needsSelectedSchema) {
				reset();
				void onNextPage({
					isSchemaFromData: false,
					shouldRequestFirstPage: true,
				});
			}
		}
	}, [
		fieldKeys,
		hiddenColumnsChanged,
		lastRequestedFieldKeys,
		needsSelectedSchema,
		onNextPage,
		reset,
		responseItems,
	]);

	useEffect(() => {
		return () => abortController.current.abort();
	}, []);

	return {
		status,
		onNextPage,
		responseItems,
		responseItemIds,
		reset,
		loadDatasourceDetails,
		hasNextPage,
		columns,
		defaultVisibleColumnKeys,
		totalCount,
		extensionKey,
		providerName,
		destinationObjectTypes,
		authDetails,
	};
};
