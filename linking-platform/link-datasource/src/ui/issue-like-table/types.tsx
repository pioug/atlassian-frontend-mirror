import { type Ref } from 'react';

import type {
	DatasourceDataResponseItem,
	DatasourceResponseSchemaProperty,
	DatasourceTableStatusType,
	DatasourceType,
} from '@atlaskit/linking-types/datasource';

import type { NextPageType } from '../../hooks/useDatasourceTableState';

export type DatasourceTypeWithOnlyValues = {
	[K in DatasourceType['type']]: K extends 'user'
		? {
				showNamedChips?: boolean;
				type: K;
				values: Extract<DatasourceType, { type: K }>['value'][];
			}
		: {
				type: K;
				values: Extract<DatasourceType, { type: K }>['value'][];
			};
}[DatasourceType['type']];

/** Object typing a list of data objects for type K */
export type DatasourceTypeWithOnlyTypeValues<K> = {
	type: K;
	values: Extract<DatasourceType, { type: K }>['value'][];
};

export type DatasourceTypeValueType<K> = Extract<DatasourceType, { type: K }>['value'];

export type TableViewPropsRenderType = (item: DatasourceTypeWithOnlyValues) => React.ReactNode;

export type ColumnHeaderRenderer = (args: {
	column: DatasourceResponseSchemaProperty;
	columns: DatasourceResponseSchemaProperty[];
	content?: React.ReactNode | string;
}) =>
	| {
			content: React.ReactNode;
			accessory?: React.ReactNode;
			suppressDefaultTooltip?: boolean;
	  }
	| undefined;

export interface ColumnSizesMap {
	[key: string]: number;
}

export type DatasourceTableSortDirection = 'ASC' | 'DESC';

export type DatasourceTableSortState = {
	direction: DatasourceTableSortDirection;
	key: string;
};

export interface IssueLikeDataTableViewProps {
	/**
	 * Map of column key to custom column width
	 */
	columnCustomSizes?: ColumnSizesMap;
	/**
	 * Allows a datasource to replace the content of one of its table headers.
	 * Returning undefined preserves the default table header behavior.
	 */
	renderColumnHeader?: ColumnHeaderRenderer;
	/**
	 * All available columns/properties.
	 * Consumer should not reorder these columns to align with `visibleColumnKeys`.
	 * UI will display them according to `visibleColumnKeys`
	 */
	columns: DatasourceResponseSchemaProperty[];
	/** Show Assets attribute tooltips when nested selection is disabled. */
	showDirectAttributeDetails?: boolean;
	/**
	 * Optionally limits the columns exposed in the column picker. Omitted preserves the full schema.
	 */
	shouldIncludeColumnInPicker?: (column: DatasourceResponseSchemaProperty) => boolean;
	/**
	 * Datasource extension key. Optional as value may not have been returned yet
	 */
	extensionKey?: string | null;
	hasNextPage: boolean;
	/**
	 * Enables the column reorder UI in the column picker
	 */
	isColumnReorderEnabled?: boolean;
	itemIds: string[];
	items: DatasourceDataResponseItem[];
	onColumnResize?: (key: string, width: number, columnKeys?: string[]) => void;
	/**
	 * Callback to be invoked whenever a user sorts a datasource table by a column.
	 */
	onColumnSort?: (key: string) => void;
	onLoadDatasourceDetails: () => Promise<void>;
	/**
	 * Optional loader for the direct children of an expandable schema property.
	 * Omitted preserves the existing flat column picker.
	 */
	onLoadNestedDatasourceDetails?: (parentFieldKey: string) => Promise<void>;
	onNextPage: NextPageType;
	/**
	 * Callback to be invoked whenever a user changes the visible columns in a datasource table
	 * either by selecting/unselecting or reordering (drag and drop)
	 *
	 * @param visibleColumnKeys the array of keys for all of the selected columns
	 */
	onVisibleColumnKeysChange?: (visibleColumnKeys: string[]) => void;
	/**
	 * Callback to be invoked whenever user changes wrap attribute of the column.
	 *
	 * @param key Column key
	 * @param shouldWrap  Whenever column should wrap
	 */
	onWrappedColumnChange?: (key: string, shouldWrap: boolean, columnKeys?: string[]) => void;
	/**
	 * Callback to be invoked whenever wrap is toggled for all currently visible columns.
	 *
	 * @param wrappedColumnKeys the full list of column keys that should wrap after the change
	 */
	onWrappedColumnsChange?: (wrappedColumnKeys: string[], columnKeys?: string[]) => void;
	/**
	 * A function to define new or override existing render components.
	 * eg:
	 * const renderItem: TableViewPropsRenderType = item => {
	 *  if (item.type === 'icon') {
	 *    return (
	 *       <IconRenderType label={item.label} source={item.source} />
	 *    );
	 *  }
	 *  return fallbackRenderType(item);
	 * };
	 */
	renderItem?: TableViewPropsRenderType;

	/**
	 * If this number is set it will restrict (max-height) maximum size of the component AND make main container a scrollable container.
	 * It this number is 0 it will not restrict height and not make container scrollable.
	 */
	scrollableContainerHeight?: number;

	sortState?: DatasourceTableSortState;
	status: DatasourceTableStatusType;
	testId?: string;

	/**
	 * List of properties/column keys that are visible/selected
	 */
	visibleColumnKeys: string[];

	/**
	 * List of column keys that needs to be shown without truncation (content will wrap to a new line)
	 */
	wrappedColumnKeys?: string[];
}

export interface HeaderRowCellType {
	content?: React.ReactNode | string;
	key: string;
	shouldTruncate?: boolean;
	width?: number;
}

export interface RowType {
	ari?: string;
	cells: Array<RowCellType>;
	key?: string;
	ref?: Ref<HTMLTableRowElement>;
}

export interface RowCellType {
	content?: React.ReactNode | string;
	key: string;
	shouldTruncate?: boolean;
	type?: DatasourceType['type'];
	width?: number;
}
