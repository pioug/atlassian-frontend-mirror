import { defineMessages } from 'react-intl';

export const columnPickerMessages: {
	reorderAttribute: { defaultMessage: string; description: string; id: string };
	selectedNestedAttribute: { id: string; description: string; defaultMessage: string };
	maximumItemsShownLine1: {
		defaultMessage: string;
		description: string;
		id: string;
	};
	maximumItemsShownLine2: {
		defaultMessage: string;
		description: string;
		id: string;
	};
	reorderHint: {
		defaultMessage: string;
		description: string;
		id: string;
	};
	search: {
		defaultMessage: string;
		description: string;
		id: string;
	};
	tooltip: {
		defaultMessage: string;
		description: string;
		id: string;
	};
	expandReference: {
		id: string;
		description: string;
		defaultMessage: string;
	};
	collapseReference: {
		id: string;
		description: string;
		defaultMessage: string;
	};
	nestedAttributesGroupLabel: {
		id: string;
		description: string;
		defaultMessage: string;
	};
	nestedAttributesGroupObjectType: {
		id: string;
		description: string;
		defaultMessage: string;
	};
	loadingNestedAttributes: {
		id: string;
		description: string;
		defaultMessage: string;
	};
} = defineMessages({
	reorderAttribute: {
		id: 'link-datasource.issue-like-table.column-picker.reorderAttribute',
		defaultMessage: 'Reorder {attribute}',
		description: 'Accessible name for the menu that moves a selected Assets attribute.',
	},
	selectedNestedAttribute: {
		id: 'linkDataSource.column-picker.selectedNestedAttribute',
		description: 'Label for a selected Assets attribute showing its parent reference and its name',
		defaultMessage: '{reference} › {attribute}',
	},
	maximumItemsShownLine1: {
		id: 'linkDataSource.column-picker.no-all-items-shown-message.line-1',
		description:
			'First line of the messages shown at the bottom of column dropdown options explaining why not all available options are shown and how to get to them.',
		defaultMessage: 'Your search returned too many results.',
	},
	nestedAttributesGroupLabel: {
		defaultMessage: 'Attributes from linked object type',
		description: 'Label for the nested attributes shown for a linked object type',
		id: 'linkDataSource.columnPicker.nestedAttributesGroupLabel',
	},
	nestedAttributesGroupObjectType: {
		defaultMessage: '‘{objectType}’:',
		description: 'Linked object type whose nested attributes are shown',
		id: 'linkDataSource.columnPicker.nestedAttributesGroupObjectType',
	},
	loadingNestedAttributes: {
		defaultMessage: 'Loading linked object attributes',
		description: 'Accessible label for nested attributes while they load',
		id: 'linkDataSource.columnPicker.loadingNestedAttributes',
	},
	maximumItemsShownLine2: {
		id: 'linkDataSource.column-picker.no-all-items-shown-message.line-2',
		description:
			'Second line of the messages shown at the bottom of column dropdown options explaining why not all available options are shown and how to get to them.',
		defaultMessage: 'Try again with more specific keywords.',
	},
	search: {
		id: 'linkDataSource.column-picker.search',
		description: 'Search bar message to look for more fields',
		defaultMessage: 'Search for fields',
	},
	reorderHint: {
		id: 'linkDataSource.column-picker.reorderHint',
		description:
			'Hint shown above the selected attributes in the column picker dropdown, explaining that they can be dragged to change the order the columns are displayed in the table.',
		defaultMessage: 'Drag attributes to change their display order',
	},
	tooltip: {
		id: 'linkDataSource.column-picker.tooltip',
		description: 'Tooltip message for the column picker button',
		defaultMessage: 'Configure columns',
	},
	expandReference: {
		id: 'linkDataSource.column-picker.expand-reference',
		description: 'Accessible label for the control that shows a reference field’s nested fields.',
		defaultMessage: 'Expand {field}',
	},
	collapseReference: {
		id: 'linkDataSource.column-picker.collapse-reference',
		description: 'Accessible label for the control that hides a reference field’s nested fields.',
		defaultMessage: 'Collapse {field}',
	},
});
