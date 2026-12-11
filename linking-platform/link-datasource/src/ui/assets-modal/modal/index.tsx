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
import { FormattedMessage, type MessageDescriptor } from 'react-intl';

import type UIAnalyticsEvent from '@atlaskit/analytics-next/UIAnalyticsEvent';
import withAnalyticsContext, {
	type WithContextProps,
} from '@atlaskit/analytics-next/withAnalyticsContext';
import Button from '@atlaskit/button/standard-button';
import IntlMessagesProvider from '@atlaskit/intl-messages-provider/main';
import type { Link } from '@atlaskit/linking-types/datasource';
import ModalBody from '@atlaskit/modal-dialog/modal-body';
import ModalFooter from '@atlaskit/modal-dialog/modal-footer';
import ModalHeader from '@atlaskit/modal-dialog/modal-header';
import ModalTitle from '@atlaskit/modal-dialog/modal-title';
import ModalTransition from '@atlaskit/modal-dialog/modal-transition';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import { EVENT_CHANNEL } from '../../../analytics/constants';
import { componentMetadata } from '../../../analytics/constants';
import type {
	AnalyticsContextAttributesType,
	AnalyticsContextType,
	ComponentMetaDataType,
} from '../../../analytics/generated/analytics.types';
import { useDatasourceAnalyticsEvents } from '../../../analytics/index';
import {
	DatasourceAction,
	DatasourceDisplay,
	DatasourceSearchMethod,
} from '../../../analytics/types';
import { useColumnPickerRenderedFailedUfoExperience } from '../../../analytics/ufoExperiences/hooks/useColumnPickerRenderedFailedUfoExperience';
import { useDataRenderedUfoExperience } from '../../../analytics/ufoExperiences/hooks/useDataRenderedUfoExperience';
import { startUfoExperience } from '../../../analytics/ufoExperiences/startUfoExperience';
import { fetchMessagesForLocale } from '../../../common/utils/locale/fetch-messages-for-locale';
import { buildDatasourceAdf } from '../../../common/utils/schema-utils';
import { DatasourceExperienceIdProvider } from '../../../contexts/datasource-experience-id/datasource-experience-id-provider';
import { useDatasourceExperienceId } from '../../../contexts/datasource-experience-id/use-datasource-experience-id';
import { useUserInteractions } from '../../../contexts/user-interactions/use-user-interactions';
import { UserInteractionsProvider } from '../../../contexts/user-interactions/user-interactions-provider';
import { useAssetsClient } from '../../../hooks/useAssetsClient';
import { useDatasourceTableState } from '../../../hooks/useDatasourceTableState';
import i18nEN from '../../../i18n/en';
import { PermissionError } from '../../../services/PermissionError';
import { StoreContainer } from '../../../state';
import { AccessRequired } from '../../../ui/common/error-state/access-required';
import { ModalLoadingError } from '../../common/error-state/modal-loading-error';
import { CancelButton } from '../../common/modal/cancel-button';
import { DatasourceModal } from '../../common/modal/datasource-modal';
import { isAssetsAttributeTooltipEnabled } from '../is-assets-attribute-tooltip-enabled';
import { isAssetsReferenceAttributeFeatureEnabled } from '../is-assets-reference-attribute-feature-enabled';
import { restoreHiddenNestedColumns } from '../restore-hidden-nested-columns';
import { isDirectColumnKey } from '../rollback-columns';
import { AssetsSearchContainer } from '../search-container';
import { AssetsSearchContainerLoading } from '../search-container/loading-state';
import { type AssetsConfigModalProps, type AssetsDatasourceParameters } from '../types';
import { modalMessages } from './messages';
import { RenderAssetsContent } from './render-assets-content';

type ErrorState = 'permission' | 'network';

const VERSION_TWO = '2';

const modalBodyErrorWrapperStyles = css({
	alignItems: 'center',
	display: 'grid',
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-imported-style-values, @atlaskit/ui-styling-standard/no-unsafe-values
	height: 420,
});

const AssetsModalTitle = () => (
	<ModalTitle>
		<FormattedMessage
			{...(fg('astral_assets_macro_table_ui_uplift')
				? modalMessages.assetsConfigModalTitle
				: modalMessages.insertObjectsTitle)}
		/>
	</ModalTitle>
);

const PlainAssetsConfigModal = (props: AssetsConfigModalProps) => {
	const {
		datasourceId,
		parameters: initialParameters,
		onCancel,
		onInsert,
		visibleColumnKeys: initialVisibleColumnKeys,
		columnCustomSizes,
		wrappedColumnKeys,
		nestedSelectionEnabled: savedNestedSelection,
	} = props;
	const [aql, setAql] = useState(initialParameters?.aql);
	const [schemaId, setSchemaId] = useState(initialParameters?.schemaId);
	const apiVersion = initialParameters?.version;
	const hideNestedColumns = !isAssetsReferenceAttributeFeatureEnabled();
	const hasSavedNestedColumns = !!initialVisibleColumnKeys?.some((key) => !isDirectColumnKey(key));
	const initialNestedSelection = savedNestedSelection ?? hasSavedNestedColumns;
	const [allowNestedSelection, setAllowNestedSelection] = useState(initialNestedSelection);
	const canConfigureNestedSelection =
		!hideNestedColumns && fg('astral_assets_macro_table_ui_uplift');
	const directSelectionOnly = canConfigureNestedSelection && !allowNestedSelection;
	const showDirectColumns = hideNestedColumns || directSelectionOnly;
	const [rollback, setRollback] = useState(() =>
		hideNestedColumns && hasSavedNestedColumns && initialVisibleColumnKeys
			? { schemaId, version: apiVersion, columns: initialVisibleColumnKeys }
			: undefined,
	);
	const currentRollback = rollback?.schemaId === schemaId ? rollback : undefined;
	const preserveHiddenColumns = hideNestedColumns && (hasSavedNestedColumns || !!currentRollback);
	const useSavedColumns = !!currentRollback || apiVersion === VERSION_TWO;
	// A V1 rollback draft uses numeric field keys until this Configure session ends.
	const requestVersion = currentRollback ? currentRollback.version : VERSION_TWO;
	const [selectionEdited, setSelectionEdited] = useState(false);
	const nestedKeysToRefresh = useRef<string[]>([]);
	const [visibleColumnKeys, setVisibleColumnKeys] = useState(() => {
		if (!useSavedColumns) {
			return [];
		}
		return hideNestedColumns
			? initialVisibleColumnKeys?.filter(isDirectColumnKey)
			: initialVisibleColumnKeys;
	});
	const [isNewSearch, setIsNewSearch] = useState<boolean>(false);
	// State rather than a ref because the reconciliation below reads it during render
	const [preservedSelection, setPreservedSelection] = useState<'pending' | 'confirmed'>();
	const hasPreservedColumns = preservedSelection !== undefined;
	const [errorState, setErrorState] = useState<ErrorState | undefined>();
	const { fireEvent } = useDatasourceAnalyticsEvents();
	const experienceId = useDatasourceExperienceId();

	const {
		workspaceId,
		workspaceError,
		existingObjectSchema,
		existingObjectSchemaError,
		objectSchemas,
		objectSchemasError,
		totalObjectSchemas,
		assetsClientLoading,
	} = useAssetsClient(initialParameters as AssetsDatasourceParameters | undefined);

	/* ------------------------------ PERMISSIONS ------------------------------ */
	useEffect(() => {
		if (workspaceError) {
			// If a workspaceError occurs this is a critical error
			if (workspaceError instanceof PermissionError) {
				setErrorState('permission');
			} else {
				setErrorState('network');
			}
		}
	}, [workspaceError]);

	useEffect(() => {
		if (objectSchemasError) {
			// We only care about permission errors for objectSchemas fetching as the user can retry this action
			if (objectSchemasError instanceof PermissionError) {
				setErrorState('permission');
			}
		}
	}, [objectSchemasError]);

	useEffect(() => {
		if (existingObjectSchemaError) {
			// We only care about permission errors for existingObjectSchema fetching as the user can retry this action
			if (existingObjectSchemaError instanceof PermissionError) {
				setErrorState('permission');
			}
		}
	}, [existingObjectSchemaError]);
	/* ------------------------------ END PERMISSIONS ------------------------------ */

	const parameters = useMemo<AssetsDatasourceParameters>(
		() => ({
			aql: aql || '',
			schemaId: schemaId || '',
			workspaceId: workspaceId || '',
			...(requestVersion !== undefined && { version: requestVersion }),
		}),
		[aql, schemaId, workspaceId, requestVersion],
	);

	const effectiveColumnKeys = useMemo(
		() => (showDirectColumns ? visibleColumnKeys?.filter(isDirectColumnKey) : visibleColumnKeys),
		[showDirectColumns, visibleColumnKeys],
	);
	const isParametersSet = !!(aql && workspaceId && schemaId);
	const {
		status,
		onNextPage,
		responseItems,
		responseItemIds,
		reset,
		loadDatasourceDetails,
		hasNextPage,
		columns: schemaColumns,
		defaultVisibleColumnKeys: schemaDefaultKeys,
		extensionKey = null,
		destinationObjectTypes,
		totalCount,
	} = useDatasourceTableState({
		datasourceId,
		parameters: isParametersSet ? parameters : undefined,
		fieldKeys: isNewSearch ? [] : effectiveColumnKeys,
	});

	const rollbackColumns = currentRollback?.columns;
	const restoredColumns = useMemo(() => {
		if (!rollbackColumns) {
			return visibleColumnKeys;
		}
		// Direct defaults shown for a nested-only table are temporary until the picker is edited.
		return rollbackColumns.some(isDirectColumnKey) || selectionEdited
			? restoreHiddenNestedColumns(
					rollbackColumns,
					(visibleColumnKeys ?? []).filter(isDirectColumnKey),
				)
			: rollbackColumns;
	}, [rollbackColumns, visibleColumnKeys, selectionEdited]);

	const columns = useMemo(
		() =>
			showDirectColumns ? schemaColumns.filter(({ key }) => isDirectColumnKey(key)) : schemaColumns,
		[showDirectColumns, schemaColumns],
	);
	const defaultVisibleColumnKeys = useMemo(
		() => (hideNestedColumns ? schemaDefaultKeys.filter(isDirectColumnKey) : schemaDefaultKeys),
		[hideNestedColumns, schemaDefaultKeys],
	);

	const previewColumnKeys = useMemo(() => {
		if (directSelectionOnly && !effectiveColumnKeys?.length) {
			return defaultVisibleColumnKeys.filter(isDirectColumnKey);
		}
		return effectiveColumnKeys;
	}, [directSelectionOnly, effectiveColumnKeys, defaultVisibleColumnKeys]);

	const onNestedSelectionChange = useCallback(
		(enabled: boolean) => {
			if (enabled === allowNestedSelection) {
				return;
			}
			setAllowNestedSelection(enabled);
			const needsDirectDefaults =
				!enabled &&
				visibleColumnKeys?.length &&
				!visibleColumnKeys.some(isDirectColumnKey) &&
				!defaultVisibleColumnKeys.some(isDirectColumnKey);
			if (needsDirectDefaults) {
				nestedKeysToRefresh.current = visibleColumnKeys;
			}
			const shouldRefreshNested = enabled && nestedKeysToRefresh.current.length > 0;
			if (shouldRefreshNested) {
				nestedKeysToRefresh.current = [];
				setIsNewSearch(false);
				setPreservedSelection('pending');
			}
			if (shouldRefreshNested || needsDirectDefaults) {
				reset({ shouldForceRequest: true, shouldResetColumns: true });
			}
		},
		[allowNestedSelection, defaultVisibleColumnKeys, reset, visibleColumnKeys],
	);

	const useOriginalLegacyKeys =
		!currentRollback &&
		hasSavedNestedColumns &&
		apiVersion !== VERSION_TWO &&
		schemaId === initialParameters?.schemaId;
	const rollbackSource = useOriginalLegacyKeys ? initialVisibleColumnKeys : visibleColumnKeys;
	const previouslyHidden = useRef(hideNestedColumns);
	const changingSelection =
		previouslyHidden.current !== hideNestedColumns &&
		(!!currentRollback ||
			(hideNestedColumns &&
				((hasSavedNestedColumns && schemaId === initialParameters?.schemaId) ||
					!!rollbackSource?.some((key) => !isDirectColumnKey(key)))));
	useEffect(() => {
		previouslyHidden.current = hideNestedColumns;
		if (!changingSelection) {
			return;
		}
		if (hideNestedColumns && rollbackSource) {
			setRollback({
				schemaId,
				version: useOriginalLegacyKeys ? apiVersion : requestVersion,
				columns: rollbackSource,
			});
			setVisibleColumnKeys(rollbackSource.filter(isDirectColumnKey));
			setSelectionEdited(false);
		} else {
			setVisibleColumnKeys(restoredColumns);
		}
		setIsNewSearch(false);
		setPreservedSelection(undefined);
		reset({ shouldResetColumns: true });
	}, [
		apiVersion,
		changingSelection,
		hideNestedColumns,
		requestVersion,
		reset,
		restoredColumns,
		rollbackSource,
		schemaId,
		useOriginalLegacyKeys,
	]);

	// /details also lists fields the picker can offer. Only /data confirms a saved column.
	const confirmSelectionFromData =
		preservedSelection === 'pending' &&
		!hideNestedColumns &&
		(isAssetsAttributeTooltipEnabled() || fg('astral_assets_macro_table_ui_coloumn_reorder'));
	const hasReportedColumns = confirmSelectionFromData
		? defaultVisibleColumnKeys.length > 0
		: columns.length > 0;

	// A preserved selection must drop whatever the edited query stopped reporting. This is adjusted
	// during render, not in an effect: the table hook is called before this component's own effects
	// are registered, so its effects run first and would read the columns still awaiting removal as
	// newly selected ones - refetching for them, and throwing away the results just received. The
	// re-render this schedules is discarded before commit, so the hook only ever sees the reconciled
	// selection.
	if (!changingSelection && hasPreservedColumns && status === 'resolved' && hasReportedColumns) {
		const availableKeys = new Set(
			confirmSelectionFromData ? defaultVisibleColumnKeys : columns.map(({ key }) => key),
		);
		const selectedKeys = visibleColumnKeys ?? [];
		const retainedKeys = selectedKeys.filter(
			(key) => availableKeys.has(key) || (directSelectionOnly && !isDirectColumnKey(key)),
		);
		if (retainedKeys.length !== selectedKeys.length) {
			setVisibleColumnKeys(retainedKeys.length > 0 ? retainedKeys : defaultVisibleColumnKeys);
		}
		if (confirmSelectionFromData) {
			setPreservedSelection('confirmed');
		}
	}

	/* ------------------------------ OBSERVABILITY ------------------------------ */
	const searchCount = useRef(0);
	const userInteractions = useUserInteractions();
	const visibleColumnCount = useRef(previewColumnKeys?.length || 0);
	const isDataReady = !!previewColumnKeys?.length;

	const analyticsPayload = useMemo(() => {
		return {
			extensionKey: extensionKey,
			destinationObjectTypes: destinationObjectTypes,
		};
	}, [destinationObjectTypes, extensionKey]);

	useEffect(() => {
		// We only want to send modal ready event once after we've fetched the schema count
		if (totalObjectSchemas !== undefined) {
			fireEvent('ui.modal.ready.datasource', {
				schemasCount: totalObjectSchemas,
				instancesCount: null,
			});
		}
	}, [fireEvent, totalObjectSchemas]);

	const fireTableViewedEvent = useCallback(() => {
		if (isDataReady) {
			fireEvent('ui.table.viewed.datasourceConfigModal', {
				...analyticsPayload,
				totalItemCount: totalCount || 0,
				searchMethod: DatasourceSearchMethod.DATASOURCE_SEARCH_QUERY,
				displayedColumnCount: visibleColumnCount.current,
			});
		}
	}, [analyticsPayload, fireEvent, totalCount, isDataReady]);

	useEffect(() => {
		const isResolved = status === 'resolved';

		if (!isResolved || !totalCount) {
			return;
		}

		if (totalCount > 1) {
			fireTableViewedEvent();
		}
	}, [fireTableViewedEvent, status, totalCount]);

	useEffect(() => {
		const shouldStartUfoExperience = status === 'loading';

		if (shouldStartUfoExperience) {
			startUfoExperience(
				{
					name: 'datasource-rendered',
				},
				experienceId,
			);
		}
	}, [experienceId, status]);

	useDataRenderedUfoExperience({
		status,
		experienceId: experienceId,
		itemCount: responseItems.length,
		canBeLink: false,
		extensionKey,
	});

	useColumnPickerRenderedFailedUfoExperience(status, experienceId);
	/* ------------------------------ END OBSERVABILITY ------------------------------ */

	const onVisibleColumnKeysChange = useCallback(
		(keys: string[]) => {
			setSelectionEdited(true);
			setVisibleColumnKeys((current) =>
				directSelectionOnly && current ? restoreHiddenNestedColumns(current, keys) : keys,
			);
			setIsNewSearch(false);
		},
		[directSelectionOnly],
	);

	useEffect(() => {
		// A preserved selection owns the columns, so restoring the saved or default ones would undo it
		if (
			changingSelection ||
			hasPreservedColumns ||
			(rollback && isNewSearch) ||
			(currentRollback && !hideNestedColumns) ||
			selectionEdited
		) {
			return;
		}
		const savedSelection = rollbackColumns ?? initialVisibleColumnKeys;
		const newVisibleColumnKeys =
			savedSelection && savedSelection.length > 0 && useSavedColumns
				? savedSelection
				: defaultVisibleColumnKeys;
		const allowed = hideNestedColumns
			? newVisibleColumnKeys.filter(isDirectColumnKey)
			: newVisibleColumnKeys;
		setVisibleColumnKeys(allowed.length ? allowed : defaultVisibleColumnKeys);
	}, [
		initialVisibleColumnKeys,
		defaultVisibleColumnKeys,
		useSavedColumns,
		hideNestedColumns,
		rollbackColumns,
		rollback,
		currentRollback,
		selectionEdited,
		changingSelection,
		isNewSearch,
		hasPreservedColumns,
	]);

	useEffect(() => {
		// The response described none of the requested fields, so there is nothing valid to keep and
		// no reported defaults to fall back to. Give up preserving and re-request the schema's own
		// defaults. This one has to stay an effect because it issues a request.
		if (changingSelection || !hasPreservedColumns || status !== 'resolved' || hasReportedColumns) {
			return;
		}
		setPreservedSelection(undefined);
		setVisibleColumnKeys([]);
		setIsNewSearch(true);
		reset({ shouldForceRequest: true, shouldResetColumns: columns.length === 0 });
	}, [changingSelection, columns.length, hasPreservedColumns, hasReportedColumns, reset, status]);

	useEffect(() => {
		if (isNewSearch && !changingSelection) {
			const hiddenKeys = nestedKeysToRefresh.current;
			setVisibleColumnKeys(
				directSelectionOnly && hiddenKeys.length > 0
					? [...defaultVisibleColumnKeys.filter(isDirectColumnKey), ...hiddenKeys]
					: defaultVisibleColumnKeys,
			);
		}
	}, [changingSelection, defaultVisibleColumnKeys, directSelectionOnly, isNewSearch]);

	useEffect(() => {
		visibleColumnCount.current = previewColumnKeys?.length ?? 0;
	}, [previewColumnKeys]);

	let blockedUpdateMessage: MessageDescriptor | undefined;
	if (hideNestedColumns && hasSavedNestedColumns && workspaceId && !assetsClientLoading) {
		if (initialParameters?.workspaceId !== workspaceId) {
			blockedUpdateMessage = modalMessages.differentWorkspace;
		} else if (initialParameters?.schemaId !== schemaId) {
			blockedUpdateMessage = modalMessages.restoreOriginalSchema;
		}
	}
	const isDisabled =
		(directSelectionOnly && !previewColumnKeys?.length) ||
		!!blockedUpdateMessage ||
		!!errorState ||
		status !== 'resolved' ||
		assetsClientLoading ||
		!aql ||
		!schemaId;

	const isEditingExistingTable = !!(
		initialParameters?.aql &&
		initialParameters?.schemaId &&
		initialParameters?.workspaceId
	);

	const retrieveUrlForSmartCardRender = useCallback(() => {
		const [data] = responseItems;
		// agreement with BE that we will use `key` for rendering smartlink
		return (data?.key?.data as Link)?.url;
	}, [responseItems]);

	const onInsertPressed = useCallback(
		(_e: React.MouseEvent<HTMLElement>, analyticsEvent: UIAnalyticsEvent) => {
			if (blockedUpdateMessage || !aql || !schemaId || !workspaceId) {
				return;
			}

			const insertButtonClickedEvent = analyticsEvent.update({
				actionSubjectId: 'insert',
				attributes: {
					...analyticsPayload,
					totalItemCount: totalCount || 0,
					displayedColumnCount: visibleColumnCount.current,
					display: DatasourceDisplay.DATASOURCE_TABLE,
					searchCount: searchCount.current,
					searchMethod: DatasourceSearchMethod.DATASOURCE_SEARCH_QUERY,
					actions: userInteractions.get(),
				},
				eventType: 'ui',
			});
			const consumerEvent = insertButtonClickedEvent.clone() ?? undefined;
			insertButtonClickedEvent.fire(EVENT_CHANNEL);

			const firstAssetUrl = retrieveUrlForSmartCardRender();
			const applyingDirectSelection = directSelectionOnly && hasSavedNestedColumns;
			const preferenceChanged =
				canConfigureNestedSelection && allowNestedSelection !== initialNestedSelection;
			const keepTable =
				preferenceChanged ||
				preserveHiddenColumns ||
				applyingDirectSelection ||
				(!!currentRollback && !!visibleColumnKeys?.some((key) => !isDirectColumnKey(key)));
			if (!keepTable && responseItems.length === 1 && firstAssetUrl) {
				onInsert(
					{
						type: 'inlineCard',
						attrs: {
							url: firstAssetUrl,
						},
					},
					consumerEvent,
				);
			} else {
				const savedKeys = (preserveHiddenColumns ? restoredColumns : previewColumnKeys) ?? [];
				let nestedSelectionEnabled = savedNestedSelection;
				if (canConfigureNestedSelection) {
					nestedSelectionEnabled = allowNestedSelection;
				} else if (!hideNestedColumns && savedNestedSelection === false) {
					nestedSelectionEnabled = savedKeys.some((key) => !isDirectColumnKey(key));
				}
				const keepColumnFormatting =
					!!currentRollback ||
					applyingDirectSelection ||
					(preferenceChanged && initialParameters?.schemaId === schemaId);
				onInsert(
					buildDatasourceAdf({
						id: datasourceId,
						parameters,
						views: [
							{
								type: 'table',
								properties: {
									...(nestedSelectionEnabled !== undefined && { nestedSelectionEnabled }),
									columns: savedKeys.map((key) => ({
										key,
										...(keepColumnFormatting &&
											columnCustomSizes?.[key] !== undefined && { width: columnCustomSizes[key] }),
										...(keepColumnFormatting &&
											wrappedColumnKeys?.includes(key) && { isWrapped: true }),
									})),
								},
							},
						],
					}),
					consumerEvent,
				);
			}
		},
		[
			aql,
			schemaId,
			workspaceId,
			analyticsPayload,
			totalCount,
			userInteractions,
			retrieveUrlForSmartCardRender,
			responseItems.length,
			onInsert,
			datasourceId,
			previewColumnKeys,
			canConfigureNestedSelection,
			allowNestedSelection,
			initialNestedSelection,
			initialParameters?.schemaId,
			savedNestedSelection,
			directSelectionOnly,
			hasSavedNestedColumns,
			hideNestedColumns,
			currentRollback,
			preserveHiddenColumns,
			restoredColumns,
			visibleColumnKeys,
			columnCustomSizes,
			wrappedColumnKeys,
			blockedUpdateMessage,
			parameters,
		],
	);

	const handleOnSearch = useCallback(
		(searchAql: string, searchSchemaId: string) => {
			const schemaChanged = schemaId !== searchSchemaId;
			if (schemaChanged || aql !== searchAql || status === 'rejected') {
				searchCount.current++;
				if (schemaChanged) {
					const draft = hideNestedColumns ? restoredColumns : visibleColumnKeys;
					if (currentRollback && draft) {
						setRollback({ ...currentRollback, columns: draft });
					}
					setSelectionEdited(false);
					userInteractions.add(DatasourceAction.SCHEMA_UPDATED);
				}
				if (aql !== searchAql) {
					userInteractions.add(DatasourceAction.QUERY_UPDATED);
				}
				const returningColumns =
					schemaChanged && rollback?.schemaId === searchSchemaId ? rollback.columns : undefined;
				const returningKeys = hideNestedColumns
					? returningColumns?.filter(isDirectColumnKey)
					: returningColumns;
				const selection = schemaChanged ? returningKeys : visibleColumnKeys;
				const shouldPreserveColumns = !!selection?.length;
				nestedKeysToRefresh.current =
					shouldPreserveColumns && directSelectionOnly
						? selection.filter((key) => !isDirectColumnKey(key))
						: [];
				setPreservedSelection(shouldPreserveColumns ? 'pending' : undefined);
				setAql(searchAql);
				setSchemaId(searchSchemaId);
				if (schemaChanged || !shouldPreserveColumns) {
					setVisibleColumnKeys(returningKeys ?? []);
				}
				setIsNewSearch(!shouldPreserveColumns);
				reset({
					shouldForceRequest: true,
					shouldResetColumns: schemaChanged || !shouldPreserveColumns,
				});
			}
		},
		[
			aql,
			currentRollback,
			directSelectionOnly,
			hideNestedColumns,
			reset,
			restoredColumns,
			rollback,
			schemaId,
			status,
			userInteractions,
			visibleColumnKeys,
		],
	);

	const renderErrorState = useCallback(() => {
		if (errorState) {
			switch (errorState) {
				case 'permission':
					return <AccessRequired />;
				case 'network':
					return <ModalLoadingError />;
				default:
					return <ModalLoadingError />;
			}
		}
	}, [errorState]);

	const renderModalTitleContent = useCallback(() => {
		if (errorState) {
			return undefined;
		} else {
			if (!workspaceId || assetsClientLoading) {
				return <AssetsSearchContainerLoading modalTitle={<AssetsModalTitle />} />;
			}
			return (
				<AssetsSearchContainer
					workspaceId={workspaceId}
					initialSearchData={{
						aql: initialParameters?.aql,
						objectSchema: existingObjectSchema,
						objectSchemas,
					}}
					onSearch={handleOnSearch}
					nestedSelection={
						canConfigureNestedSelection
							? { enabled: allowNestedSelection, onChange: onNestedSelectionChange }
							: undefined
					}
					modalTitle={<AssetsModalTitle />}
					isSearching={status === 'loading'}
					onCancel={onCancel}
				/>
			);
		}
	}, [
		errorState,
		workspaceId,
		assetsClientLoading,
		initialParameters?.aql,
		existingObjectSchema,
		objectSchemas,
		handleOnSearch,
		allowNestedSelection,
		canConfigureNestedSelection,
		onNestedSelectionChange,
		status,
		onCancel,
	]);

	const getCancelButtonAnalyticsPayload = useCallback(() => {
		return {
			...analyticsPayload,
			searchCount: searchCount.current,
			actions: userInteractions.get(),
		};
	}, [analyticsPayload, userInteractions]);

	return (
		<IntlMessagesProvider defaultMessages={i18nEN} loaderFn={fetchMessagesForLocale}>
			<ModalTransition>
				<DatasourceModal testId="asset-datasource-modal" onClose={onCancel}>
					{/* eslint-disable-next-line @atlaskit/design-system/use-modal-title */}
					<ModalHeader>{renderModalTitleContent()}</ModalHeader>
					<ModalBody>
						{errorState ? (
							<div css={modalBodyErrorWrapperStyles}>{renderErrorState()}</div>
						) : (
							<RenderAssetsContent
								hasUnavailableNestedColumns={
									preserveHiddenColumns &&
									!effectiveColumnKeys?.length &&
									!defaultVisibleColumnKeys.length
								}
								isFetchingInitialData={assetsClientLoading}
								status={status}
								responseItems={responseItems}
								responseItemIds={responseItemIds}
								visibleColumnKeys={previewColumnKeys}
								nestedSelectionDisabled={directSelectionOnly}
								onVisibleColumnKeysChange={onVisibleColumnKeysChange}
								datasourceId={datasourceId}
								parameters={isParametersSet ? parameters : undefined}
								aql={aql}
								schemaId={schemaId}
								onNextPage={onNextPage}
								hasNextPage={hasNextPage}
								loadDatasourceDetails={loadDatasourceDetails}
								columns={columns}
								defaultVisibleColumnKeys={defaultVisibleColumnKeys}
							/>
						)}
					</ModalBody>
					<ModalFooter>
						{preserveHiddenColumns && (
							<span role="status">
								{blockedUpdateMessage && <FormattedMessage {...blockedUpdateMessage} />}
							</span>
						)}
						<CancelButton
							onCancel={onCancel}
							getAnalyticsPayload={getCancelButtonAnalyticsPayload}
							testId={'asset-datasource-modal--cancel-button'}
						/>
						<Button
							appearance="primary"
							onClick={onInsertPressed}
							isDisabled={isDisabled}
							testId={'assets-datasource-modal--insert-button'}
						>
							<FormattedMessage
								{...(isEditingExistingTable
									? modalMessages.updateObjectsButtonText
									: modalMessages.insertIssuesButtonText)}
								values={{
									objectsCount: responseItems.length,
								}}
							/>
						</Button>
					</ModalFooter>
				</DatasourceModal>
			</ModalTransition>
		</IntlMessagesProvider>
	);
};

const analyticsContextAttributes: AnalyticsContextAttributesType = {
	dataProvider: 'jsm-assets',
};

const analyticsContextData: AnalyticsContextType & ComponentMetaDataType = {
	...componentMetadata.configModal,
	source: 'datasourceConfigModal',
};

const contextData = {
	...analyticsContextData,
	attributes: {
		...analyticsContextAttributes,
	},
};

export const AssetsConfigModal: ForwardRefExoticComponent<
	AssetsConfigModalProps & WithContextProps & RefAttributes<any>
> = withAnalyticsContext(contextData)((props: AssetsConfigModalProps) => (
	<StoreContainer>
		<DatasourceExperienceIdProvider>
			<UserInteractionsProvider>
				<PlainAssetsConfigModal {...props} />
			</UserInteractionsProvider>
		</DatasourceExperienceIdProvider>
	</StoreContainer>
));
