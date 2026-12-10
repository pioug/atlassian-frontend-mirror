/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import {
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
	type ForwardRefExoticComponent,
	type RefAttributes,
} from 'react';

import { css, jsx } from '@compiled/react';
import isEqual from 'lodash/isEqual';

import withAnalyticsContext, {
	type WithContextProps,
} from '@atlaskit/analytics-next/withAnalyticsContext';
import IntlMessagesProvider from '@atlaskit/intl-messages-provider/main';
import type { DatasourceParameters } from '@atlaskit/linking-types/datasource';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import { useDatasourceAnalyticsEvents } from '../../analytics';
import { componentMetadata } from '../../analytics/constants';
import { useColumnPickerRenderedFailedUfoExperience } from '../../analytics/ufoExperiences/hooks/useColumnPickerRenderedFailedUfoExperience';
import { useDataRenderedUfoExperience } from '../../analytics/ufoExperiences/hooks/useDataRenderedUfoExperience';
import { startUfoExperience } from '../../analytics/ufoExperiences/startUfoExperience';
import { fetchMessagesForLocale } from '../../common/utils/locale/fetch-messages-for-locale';
import { DatasourceExperienceIdProvider } from '../../contexts/datasource-experience-id/datasource-experience-id-provider';
import { useDatasourceExperienceId } from '../../contexts/datasource-experience-id/use-datasource-experience-id';
import { useDatasourceTableState } from '../../hooks/useDatasourceTableState';
import { useDeepEffect } from '../../hooks/useDeepEffect';
import { useIsInPDFRender } from '../../hooks/useIsInPDFRender';
import i18nEN from '../../i18n/en';
import { StoreContainer } from '../../state';
import { ASSETS_LIST_OF_LINKS_DATASOURCE_ID } from '../assets-modal';
import { AssetsNestedDatasourceDetailsProvider } from '../assets-modal/assets-nested-datasource-details-provider';
import { isAssetsReferenceAttributeFeatureEnabled } from '../assets-modal/is-assets-reference-attribute-feature-enabled';
import { renderAssetsReferenceAttributeHeader } from '../assets-modal/reference-attribute-header';
import { restoreHiddenNestedColumns } from '../assets-modal/restore-hidden-nested-columns';
import { isDirectColumnKey } from '../assets-modal/rollback-columns';
import { AccessRequired } from '../common/error-state/access-required';
import { LoadingError } from '../common/error-state/loading-error';
import { NoResults } from '../common/error-state/no-results';
import { ProviderAuthRequired } from '../common/error-state/provider-auth-required';
import EmptyState from '../issue-like-table/empty-state';
import { IssueLikeDataTableView } from '../issue-like-table/issue-like-data-table-view';
import type { IssueLikeDataTableViewProps } from '../issue-like-table/types';
import type { DatasourceTableSortState } from '../issue-like-table/types';
import { TableFooter } from '../table-footer';
import { getDatasourceColumnSortGetter } from './datasource-column-sort';
import { type DatasourceTableRequestSettledResult, type DatasourceTableViewProps } from './types';

const containerStyles = css({
	borderRadius: 'inherit',
});

const DefaultScrollableContainerHeight = 590;

const DatasourceTableViewWithoutAnalytics = ({
	datasourceId,
	parameters,
	visibleColumnKeys: savedColumnKeys,
	nestedSelectionEnabled,
	onVisibleColumnKeysChange,
	url,
	columnCustomSizes,
	onColumnResize,
	wrappedColumnKeys,
	onWrappedColumnChange,
	onWrappedColumnsChange,
	scrollableContainerHeight = DefaultScrollableContainerHeight,
	onRequestSettled,
	renderEmptyState,
}: DatasourceTableViewProps) => {
	// Local copy lets us apply in-session sort mutations without mutating external parameters.
	const [sessionParameters, setSessionParameters] = useState(parameters);
	// Tracks the external parameters that the current session/sort state was derived from.
	const sessionBaseParametersRef = useRef(parameters);
	const [sortState, setSortState] = useState<DatasourceTableSortState>();

	const columnSortGetter = getDatasourceColumnSortGetter(datasourceId);
	// Sorting is only owned by this view when parent callbacks are absent (read-only rendering mode).
	const isReadOnlyDatasourceTable =
		!onVisibleColumnKeysChange && !onColumnResize && !onWrappedColumnChange;
	// Keep sort UI hidden unless the datasource supports sorting and the table is read-only.
	const shouldEnableColumnSort = !!columnSortGetter && isReadOnlyDatasourceTable;
	const isAssetsDatasource = datasourceId === ASSETS_LIST_OF_LINKS_DATASOURCE_ID;

	useDeepEffect(() => {
		// External parameter updates should always reset local sort/session state back to source-of-truth.
		sessionBaseParametersRef.current = parameters;
		setSessionParameters(parameters);
		setSortState(undefined);
	}, [parameters]);

	const isSessionBasedOnCurrentParameters = isEqual(sessionBaseParametersRef.current, parameters);
	// Use session parameters only when they are known to be based on the current external parameters.
	// This avoids a one-render stale read during the deep-effect update cycle above.
	const activeParameters = isSessionBasedOnCurrentParameters ? sessionParameters : parameters;

	const referencesEnabled = isAssetsDatasource && isAssetsReferenceAttributeFeatureEnabled();
	const useMacroPreference = referencesEnabled && fg('astral_assets_macro_table_ui_uplift');
	const supportsNestedSelection =
		referencesEnabled &&
		(!useMacroPreference ||
			(nestedSelectionEnabled ?? !!savedColumnKeys?.some((key) => !isDirectColumnKey(key))));
	const hideNestedColumns = isAssetsDatasource && !supportsNestedSelection;
	const requestedKeys = useMemo(
		() =>
			hideNestedColumns && savedColumnKeys
				? savedColumnKeys.filter(isDirectColumnKey)
				: savedColumnKeys,
		[hideNestedColumns, savedColumnKeys],
	);

	const hasHiddenColumns =
		hideNestedColumns && !!savedColumnKeys?.some((key) => !isDirectColumnKey(key));

	const {
		reset,
		status,
		onNextPage,
		responseItems,
		responseItemIds,
		hasNextPage,
		columns: schemaColumns,
		defaultVisibleColumnKeys: schemaDefaultKeys,
		totalCount,
		loadDatasourceDetails,
		extensionKey = null,
		providerName,
		destinationObjectTypes,
		authDetails,
	} = useDatasourceTableState({
		datasourceId,
		parameters: activeParameters,
		fieldKeys: requestedKeys,
		...(hasHiddenColumns && { hasHiddenColumns }),
	});

	const columns = useMemo(
		() =>
			hideNestedColumns ? schemaColumns.filter(({ key }) => isDirectColumnKey(key)) : schemaColumns,
		[hideNestedColumns, schemaColumns],
	);
	const defaultVisibleColumnKeys = useMemo(
		() => (hideNestedColumns ? schemaDefaultKeys.filter(isDirectColumnKey) : schemaDefaultKeys),
		[hideNestedColumns, schemaDefaultKeys],
	);
	const showingFallbackColumns = hasHiddenColumns && !requestedKeys?.length;
	const visibleColumnKeys = showingFallbackColumns ? defaultVisibleColumnKeys : requestedKeys;
	// The first formatting edit must retain the entire displayed fallback view and its hidden columns.
	const formattingColumnKeys =
		showingFallbackColumns && savedColumnKeys
			? [...savedColumnKeys, ...defaultVisibleColumnKeys]
			: undefined;
	const changeDirectColumns = useCallback(
		(keys: string[]) => {
			if (savedColumnKeys) {
				onVisibleColumnKeysChange?.(restoreHiddenNestedColumns(savedColumnKeys, keys));
			}
		},
		[onVisibleColumnKeysChange, savedColumnKeys],
	);

	const isInPDFRender = useIsInPDFRender();
	const { fireEvent } = useDatasourceAnalyticsEvents();
	const experienceId = useDatasourceExperienceId();

	const visibleColumnCount = useRef(visibleColumnKeys?.length || 0);

	/*  Need this to make sure that the datasource in the editor gets updated new info if any edits are made in the modal
			But we don't want to call it on initial load. This screws up useDatasourceTableState's internal
			mechanism of initial loading. Use of ref here makes it basically work as a `componentDidUpdate` but not `componentDidMount`
	 */
	const isInitialRender = useRef(true);
	const hasColumns = !!columns.length && (!hasHiddenColumns || !!visibleColumnKeys?.length);
	const isDataReady = hasColumns && responseItems.length > 0 && totalCount && totalCount > 0;

	visibleColumnCount.current = visibleColumnKeys?.length || 0;

	// parameters is an object that we want to track, and when something inside it changes we want to
	// call effect callback. Normal useEffect will not do deep comparison, but only reference one.
	// This hook will do deep comparison making sure we don't call reset() when only reference to an object
	// has changed but not the content.
	// eslint-disable-next-line react-hooks/rules-of-hooks
	useDeepEffect(() => {
		if (!isInitialRender.current) {
			reset(hasHiddenColumns ? { shouldResetColumns: true } : undefined);
		}
		isInitialRender.current = false;
	}, [reset, activeParameters]);

	useEffect(() => {
		if (
			onVisibleColumnKeysChange &&
			(savedColumnKeys || []).length === 0 &&
			defaultVisibleColumnKeys.length > 0
		) {
			onVisibleColumnKeysChange(defaultVisibleColumnKeys);
		}
	}, [savedColumnKeys, defaultVisibleColumnKeys, onVisibleColumnKeysChange]);

	useEffect(() => {
		const isTableViewRenderedWithData = status === 'resolved' && isDataReady;

		if (isTableViewRenderedWithData) {
			fireEvent('ui.datasource.renderSuccess', {
				extensionKey,
				destinationObjectTypes,
				totalItemCount: totalCount,
				displayedColumnCount: visibleColumnCount.current,
				display: 'table',
			});
		}
	}, [totalCount, fireEvent, status, extensionKey, destinationObjectTypes, isDataReady]);

	// Last outcome reported to `onRequestSettled`, cleared while a request is in flight so every
	// settled request is reported exactly once.
	const lastSettledResultRef = useRef<DatasourceTableRequestSettledResult | null>(null);

	useEffect(() => {
		if (
			status !== 'resolved' &&
			status !== 'rejected' &&
			status !== 'unauthorized' &&
			status !== 'forbidden'
		) {
			lastSettledResultRef.current = null;
			return;
		}

		const result: DatasourceTableRequestSettledResult = {
			itemAris: responseItems.flatMap(({ ari }) =>
				typeof ari?.data === 'string' ? [ari.data] : [],
			),
			itemCount: responseItems.length,
			status,
			totalCount,
		};

		if (isEqual(lastSettledResultRef.current, result)) {
			return;
		}

		lastSettledResultRef.current = result;
		onRequestSettled?.(result);
	}, [status, responseItems, totalCount, onRequestSettled]);

	useEffect(() => {
		const shouldStartUfoExperience =
			datasourceId && parameters && visibleColumnKeys && status === 'loading';

		if (shouldStartUfoExperience) {
			startUfoExperience(
				{
					name: 'datasource-rendered',
				},
				experienceId,
			);
		}
	}, [datasourceId, parameters, status, experienceId, visibleColumnKeys]);

	useColumnPickerRenderedFailedUfoExperience(status, experienceId);

	useDataRenderedUfoExperience({
		status,
		experienceId: experienceId,
		itemCount: responseItems.length,
		extensionKey,
	});

	const forcedReset = useCallback(() => {
		reset({
			shouldForceRequest: true,
			shouldResetColumns: datasourceId === ASSETS_LIST_OF_LINKS_DATASOURCE_ID,
		});
	}, [reset, datasourceId]);

	const onRefresh = useCallback(() => {
		fireEvent('ui.button.clicked.sync', {
			extensionKey,
			destinationObjectTypes,
		});

		forcedReset();
	}, [destinationObjectTypes, extensionKey, fireEvent, forcedReset]);

	const onColumnSort = useCallback(
		(columnKey: string) => {
			// Build next params/sort atomically so UI state and query state stay in sync.
			const result = columnSortGetter?.({
				parameters: sessionBaseParametersRef.current,
				columnKey,
				currentSort: sortState,
			});

			if (!result) {
				return;
			}

			setSortState(result.sort);
			setSessionParameters(result.parameters);
		},
		[columnSortGetter, sortState],
	);

	const handleErrorRefresh = useCallback(() => {
		reset({ shouldForceRequest: true });
	}, [reset]);

	const isResolvedWithNoResults = status === 'resolved' && !responseItems.length;
	if (isResolvedWithNoResults && renderEmptyState) {
		return renderEmptyState();
	}
	// With columns available the table can keep its headers and footer and show the empty state
	// in place of the rows, instead of replacing the whole view with it.
	const shouldRenderTableWithNoResults = isResolvedWithNoResults && hasColumns;

	if ((isResolvedWithNoResults && !shouldRenderTableWithNoResults) || status === 'forbidden') {
		return <NoResults />;
	}

	if (status === 'unauthorized') {
		return authDetails?.length && authDetails.length > 0 ? (
			<ProviderAuthRequired
				auth={authDetails}
				extensionKey={extensionKey}
				providerName={providerName}
				onAuthSuccess={forcedReset}
				onAuthError={forcedReset}
				datasourceId={datasourceId}
			/>
		) : (
			<AccessRequired url={url} />
		);
	}

	let loadingError;
	if (status === 'rejected') {
		loadingError = <LoadingError onRefresh={handleErrorRefresh} url={url} />;
	} else if (status === 'resolved' && !hasColumns) {
		loadingError = (
			<LoadingError
				errorType="missing-columns"
				unavailableColumnKeys={
					visibleColumnKeys?.length ? visibleColumnKeys : defaultVisibleColumnKeys
				}
				url={url}
			/>
		);
	}

	const renderIssueLikeDataTableView = () => {
		const issueLikeDataTableViewProps = {
			testId: 'datasource-table-view',
			hasNextPage,
			items: responseItems,
			itemIds: responseItemIds,
			onNextPage,
			onLoadDatasourceDetails: loadDatasourceDetails,
			status,
			visibleColumnKeys: visibleColumnKeys || defaultVisibleColumnKeys,
			onVisibleColumnKeysChange:
				hasHiddenColumns && onVisibleColumnKeysChange
					? changeDirectColumns
					: onVisibleColumnKeysChange,
			columnCustomSizes,
			onColumnResize:
				formattingColumnKeys && onColumnResize
					? (key: string, width: number) => onColumnResize(key, width, formattingColumnKeys)
					: onColumnResize,
			...(shouldEnableColumnSort ? { onColumnSort, sortState } : {}),
			wrappedColumnKeys,
			onWrappedColumnChange:
				formattingColumnKeys && onWrappedColumnChange
					? (key: string, shouldWrap: boolean) =>
							onWrappedColumnChange(key, shouldWrap, formattingColumnKeys)
					: onWrappedColumnChange,
			onWrappedColumnsChange:
				formattingColumnKeys && onWrappedColumnsChange
					? (wrappedKeys: string[]) => onWrappedColumnsChange(wrappedKeys, formattingColumnKeys)
					: onWrappedColumnsChange,
			isColumnReorderEnabled:
				fg('astral_assets_macro_table_ui_coloumn_reorder') && isAssetsDatasource,
			scrollableContainerHeight: isInPDFRender ? undefined : scrollableContainerHeight,
			extensionKey,
			showDirectAttributeDetails: useMacroPreference && !supportsNestedSelection,
		};

		return supportsNestedSelection ? (
			<AssetsNestedDatasourceDetailsProvider
				columns={columns}
				datasourceId={datasourceId}
				enabled={true}
				parameters={activeParameters}
			>
				{({ columns: columnsWithNestedDetails, loadNestedDatasourceDetails }) => (
					<IssueLikeDataTableView
						{...issueLikeDataTableViewProps}
						columns={columnsWithNestedDetails}
						renderColumnHeader={renderAssetsReferenceAttributeHeader}
						onLoadNestedDatasourceDetails={loadNestedDatasourceDetails}
					/>
				)}
			</AssetsNestedDatasourceDetailsProvider>
		) : (
			<IssueLikeDataTableView {...issueLikeDataTableViewProps} columns={columns} />
		);
	};

	return (
		<IntlMessagesProvider defaultMessages={i18nEN} loaderFn={fetchMessagesForLocale}>
			{loadingError || (
				// datasource-table classname is to exclude all children from being commentable - exclude list is in CFE
				// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- Ignored via go/DSP-18766
				<div css={containerStyles} className="datasource-table">
					{hasColumns ? (
						renderIssueLikeDataTableView()
					) : (
						<EmptyState testId="datasource-table-view-skeleton" isCompact />
					)}
					<TableFooter
						datasourceId={datasourceId}
						itemCount={isDataReady ? totalCount : shouldRenderTableWithNoResults ? 0 : undefined}
						onRefresh={onRefresh}
						isLoading={
							shouldRenderTableWithNoResults ? false : !isDataReady || status === 'loading'
						}
						url={url}
					/>
				</div>
			)}
		</IntlMessagesProvider>
	);
};

export const DatasourceTableView: ForwardRefExoticComponent<
	{
		datasourceId: string;
		onRequestSettled?: (result: DatasourceTableRequestSettledResult) => void;
		parameters: DatasourceParameters;
		renderEmptyState?: DatasourceTableViewProps['renderEmptyState'];
		url?: string;
	} & Partial<
		Pick<
			IssueLikeDataTableViewProps,
			| 'visibleColumnKeys'
			| 'onVisibleColumnKeysChange'
			| 'wrappedColumnKeys'
			| 'onWrappedColumnChange'
			| 'onWrappedColumnsChange'
			| 'onColumnResize'
			| 'onColumnSort'
			| 'sortState'
			| 'columnCustomSizes'
			| 'scrollableContainerHeight'
		>
	> &
		WithContextProps &
		RefAttributes<any>
> = withAnalyticsContext(componentMetadata.tableView)((props: DatasourceTableViewProps) => (
	<StoreContainer>
		<DatasourceExperienceIdProvider>
			<DatasourceTableViewWithoutAnalytics {...props} />
		</DatasourceExperienceIdProvider>
	</StoreContainer>
));

export const DataSourceTableViewNoSuspense: ForwardRefExoticComponent<
	{
		datasourceId: string;
		onRequestSettled?: (result: DatasourceTableRequestSettledResult) => void;
		parameters: DatasourceParameters;
		renderEmptyState?: DatasourceTableViewProps['renderEmptyState'];
		url?: string;
	} & Partial<
		Pick<
			IssueLikeDataTableViewProps,
			| 'visibleColumnKeys'
			| 'onVisibleColumnKeysChange'
			| 'wrappedColumnKeys'
			| 'onWrappedColumnChange'
			| 'onWrappedColumnsChange'
			| 'onColumnResize'
			| 'onColumnSort'
			| 'sortState'
			| 'columnCustomSizes'
			| 'scrollableContainerHeight'
		>
	> &
		WithContextProps &
		RefAttributes<any>
> = DatasourceTableView;
