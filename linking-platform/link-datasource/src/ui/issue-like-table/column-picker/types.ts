import type { DatasourceResponseSchemaProperty } from '@atlaskit/linking-types/datasource';
import type { OptionType } from '@atlaskit/select/types';

import type { AttributeDetails } from '../../assets-modal/attribute-tooltip/get-picker-details';

export type ColumnPickerOption = OptionType & {
	attributeDetails?: AttributeDetails;
	column: DatasourceResponseSchemaProperty;
	isExpanded?: boolean;
	isLoading?: boolean;
	isNested?: boolean;
	isSelectedGroup?: boolean;
	searchLabel?: string;
	nestedObjectTypeName?: string;
	onExpansionToggle?: (scrollTop: number) => void;
};

export type ColumnPickerProps = {
	columns: DatasourceResponseSchemaProperty[];
	/**
	 * Shows drag handles on selected options and separates them from unselected options
	 */
	isColumnReorderEnabled?: boolean;
	isLoadingColumns?: boolean;
	onExpandReference?: (parentFieldKey: string) => Promise<void>;
	onOpen?: () => void;
	onSelectedColumnKeysChange: (selectedColumnKeys: string[]) => void;
	selectedColumnKeys: string[];
	showAttributeDetails?: boolean;
	shouldIncludeColumn?: (column: DatasourceResponseSchemaProperty) => boolean;
};
