/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import { useCallback, useMemo } from 'react';

import { css, jsx } from '@compiled/react';
import { FormattedMessage } from 'react-intl';

import Heading from '@atlaskit/heading/heading';
import type {
	DatasourceDataResponseItem,
	DatasourceParameters,
	DatasourceResponseSchemaProperty,
	DatasourceTableStatusType,
} from '@atlaskit/linking-types/datasource';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { Stack } from '@atlaskit/primitives/compiled/stack';
import { token } from '@atlaskit/tokens';

import { aboveModal } from '../../../../common/zindex';
import { AccessRequired } from '../../../common/error-state/access-required';
import { LoadingError } from '../../../common/error-state/loading-error';
import { ModalLoadingError } from '../../../common/error-state/modal-loading-error';
import { NoResults } from '../../../common/error-state/no-results';
import EmptyState from '../../../issue-like-table/empty-state';
import { IssueLikeDataTableView } from '../../../issue-like-table/issue-like-data-table-view';
import { AssetsNestedDatasourceDetailsProvider } from '../../assets-nested-datasource-details-provider';
import { isAssetsReferenceAttributeFeatureEnabled } from '../../is-assets-reference-attribute-feature-enabled';
import { renderAssetsReferenceAttributeHeader } from '../../reference-attribute-header';
import { modalMessages } from '../messages';
import { InitialStateView } from './initial-state-view';

export interface RenderAssetsContentProps {
	hasUnavailableNestedColumns?: boolean;
	aql?: string;
	columns: DatasourceResponseSchemaProperty[];
	datasourceId: string;
	defaultVisibleColumnKeys: string[];
	hasNextPage: boolean;
	isFetchingInitialData: boolean;
	loadDatasourceDetails: () => Promise<void>;
	nestedSelectionDisabled?: boolean;
	onNextPage: () => void;
	onVisibleColumnKeysChange: (visibleColumnKeys: string[]) => void;
	parameters?: DatasourceParameters;
	responseItemIds: string[];
	responseItems: DatasourceDataResponseItem[];
	schemaId?: string;
	status: DatasourceTableStatusType;
	visibleColumnKeys?: string[];
}

export const MODAL_HEIGHT = 420;

// This is to prevent y scrollbar when showing table loading state
const disableOverflowStyles = css({
	overflow: 'hidden',
});

const contentContainerStyles = css({
	height: 420,
	display: 'grid',
	overflow: 'auto',
});

const fitTableStyles = css({
	height: 'auto',
	maxHeight: MODAL_HEIGHT,
});

const tableBordersStyles = css({
	border: `${token('border.width')} solid ${token('color.border')}`,
	borderTopLeftRadius: token('radius.large', '8px'),
	borderTopRightRadius: token('radius.large', '8px'),
	borderBottom: `${token('border.width.selected')} solid ${token(
		'color.background.accent.gray.subtler',
	)}`,
	backgroundImage: `
		linear-gradient(90deg, ${token('utility.elevation.surface.current')} 30%, rgba(255, 255, 255, 0)),
		linear-gradient(90deg, ${token('elevation.shadow.overflow.perimeter')}, rgba(0, 0, 0, 0)),
		linear-gradient(90deg, rgba(255, 255, 255, 0), ${token('utility.elevation.surface.current')} 70%),
		linear-gradient(90deg, rgba(0, 0, 0, 0), ${token('elevation.shadow.overflow.perimeter')}),
		linear-gradient(0deg, rgba(255, 255, 255, 0),  ${token('utility.elevation.surface.current')} 30%),
		linear-gradient(0deg, rgba(0, 0, 0, 0), ${token('elevation.shadow.overflow.perimeter')}),
		linear-gradient(0deg, ${token('utility.elevation.surface.current')} 30%, rgba(255, 255, 255, 0)),
		linear-gradient(0deg, ${token('elevation.shadow.overflow.perimeter')}, rgba(0, 0, 0, 0))
		`,
	backgroundRepeat: 'no-repeat',
	backgroundSize:
		'40px 100%, 14px 100%, 40px 100%, 14px 100%, 100% 100px, 100% 14px, 100% 40px, 100% 10px',
	backgroundAttachment: 'local, scroll, local, scroll, local, scroll, local, scroll',
});

const RejectedView = () => (
	<div css={[contentContainerStyles]}>
		<ModalLoadingError />
	</div>
);

const UnauthorizedView = () => (
	<div css={[contentContainerStyles]}>
		<AccessRequired />
	</div>
);

const EmptyView = () => (
	<div css={[contentContainerStyles]}>
		<InitialStateView />
	</div>
);

const NoResultsView = () => (
	<div css={[contentContainerStyles]}>
		<NoResults />
	</div>
);

const LoadingView = () => (
	<div
		css={[
			contentContainerStyles,
			contentContainerStyles,
			tableBordersStyles,
			disableOverflowStyles,
		]}
	>
		<EmptyState testId="assets-aql-datasource-modal--loading-state" />
	</div>
);

export const RenderAssetsContent = (props: RenderAssetsContentProps): JSX.Element => {
	const {
		status,
		responseItems,
		responseItemIds,
		visibleColumnKeys,
		onNextPage,
		hasNextPage,
		loadDatasourceDetails,
		columns,
		defaultVisibleColumnKeys,
		onVisibleColumnKeysChange,
		isFetchingInitialData,
		hasUnavailableNestedColumns,
		datasourceId,
		parameters,
	} = props;

	const shouldFitTable = fg('asset_macro_ui_uplift_bugfix');
	const resolvedWithNoResults = status === 'resolved' && !responseItems.length;
	const isAssetsReferenceAttributeFeatureEnabledForCurrentUser =
		isAssetsReferenceAttributeFeatureEnabled() && !props.nestedSelectionDisabled;
	// With columns available the table can keep its headers and show the empty state in place of
	// the rows, instead of replacing the whole table with it.
	const shouldRenderTableWithNoResults = resolvedWithNoResults && !!columns.length;

	const issueLikeDataTableView = useMemo(
		() => (
			<div css={[contentContainerStyles, tableBordersStyles, shouldFitTable && fitTableStyles]}>
				{isAssetsReferenceAttributeFeatureEnabledForCurrentUser ? (
					<AssetsNestedDatasourceDetailsProvider
						columns={columns}
						datasourceId={datasourceId}
						enabled={true}
						parameters={parameters}
					>
						{({ columns: columnsWithNestedDetails, loadNestedDatasourceDetails }) => (
							<IssueLikeDataTableView
								testId="asset-datasource-table"
								status={status}
								columns={columnsWithNestedDetails}
								items={responseItems}
								itemIds={responseItemIds}
								hasNextPage={hasNextPage}
								visibleColumnKeys={visibleColumnKeys || defaultVisibleColumnKeys}
								renderColumnHeader={(header) =>
									renderAssetsReferenceAttributeHeader(header, aboveModal)
								}
								isColumnReorderEnabled={fg('astral_assets_macro_table_ui_coloumn_reorder')}
								onNextPage={onNextPage}
								onLoadDatasourceDetails={loadDatasourceDetails}
								onLoadNestedDatasourceDetails={loadNestedDatasourceDetails}
								onVisibleColumnKeysChange={onVisibleColumnKeysChange}
							/>
						)}
					</AssetsNestedDatasourceDetailsProvider>
				) : (
					<IssueLikeDataTableView
						testId="asset-datasource-table"
						status={status}
						columns={columns}
						showDirectAttributeDetails
						items={responseItems}
						itemIds={responseItemIds}
						hasNextPage={hasNextPage}
						visibleColumnKeys={visibleColumnKeys || defaultVisibleColumnKeys}
						isColumnReorderEnabled={fg('astral_assets_macro_table_ui_coloumn_reorder')}
						onNextPage={onNextPage}
						onLoadDatasourceDetails={loadDatasourceDetails}
						onVisibleColumnKeysChange={onVisibleColumnKeysChange}
					/>
				)}
			</div>
		),
		[
			columns,
			datasourceId,
			defaultVisibleColumnKeys,
			hasNextPage,
			loadDatasourceDetails,
			onNextPage,
			onVisibleColumnKeysChange,
			isAssetsReferenceAttributeFeatureEnabledForCurrentUser,
			parameters,
			responseItems,
			responseItemIds,
			shouldFitTable,
			status,
			visibleColumnKeys,
		],
	);

	const renderAssetsContentView = useCallback(() => {
		if (isFetchingInitialData) {
			// Placing this check first as it's a priority before all others
			return <LoadingView />;
		} else if (status === 'rejected') {
			return <RejectedView />;
		} else if (status === 'unauthorized') {
			return <UnauthorizedView />;
		} else if (status === 'empty') {
			return <EmptyView />;
		} else if (status === 'resolved' && hasUnavailableNestedColumns) {
			return <LoadingError errorType="missing-columns" />;
		} else if (resolvedWithNoResults && !shouldRenderTableWithNoResults) {
			return <NoResultsView />;
		} else if (status === 'loading' && !columns.length) {
			return <LoadingView />;
		}

		return issueLikeDataTableView;
	}, [
		columns.length,
		hasUnavailableNestedColumns,
		isFetchingInitialData,
		issueLikeDataTableView,
		resolvedWithNoResults,
		shouldRenderTableWithNoResults,
		status,
	]);

	if (fg('astral_assets_macro_table_ui_uplift')) {
		return (
			<Stack space="space.200">
				{status !== 'empty' && (
					<Heading as="h2" size="xsmall">
						<FormattedMessage {...modalMessages.tablePreviewText} />
					</Heading>
				)}
				{renderAssetsContentView()}
			</Stack>
		);
	}

	return renderAssetsContentView();
};
