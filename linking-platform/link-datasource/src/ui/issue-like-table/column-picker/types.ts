import type { DatasourceResponseSchemaProperty } from '@atlaskit/linking-types/datasource';
import type { OptionType } from '@atlaskit/select/types';

export type ColumnPickerOption = OptionType & {
	column: DatasourceResponseSchemaProperty;
	isExpanded?: boolean;
	isLoading?: boolean;
	isNested?: boolean;
	nestedObjectTypeName?: string;
	onExpansionToggle?: (scrollTop: number) => void;
};

export type ColumnPickerProps = {
	columns: DatasourceResponseSchemaProperty[];
	/**
	 * Shows drag handles on selected options and separates them from unselected options
	 */
	isColumnReorderEnabled?: boolean;
	onExpandReference?: (parentFieldKey: string) => Promise<void>;
	onOpen?: () => void;
	onSelectedColumnKeysChange: (selectedColumnKeys: string[]) => void;
	selectedColumnKeys: string[];
	shouldIncludeColumn?: (column: DatasourceResponseSchemaProperty) => boolean;
};
