import { defineMessages } from 'react-intl';

export const modalMessages: {
	assetsConfigModalTitle: {
		defaultMessage: string;
		description: string;
		id: string;
	};
	filterObjectsText: {
		defaultMessage: string;
		description: string;
		id: string;
	};
	insertIssuesButtonText: {
		defaultMessage: string;
		description: string;
		id: string;
	};
	insertObjectsTitle: {
		defaultMessage: string;
		description: string;
		id: string;
	};
	tablePreviewText: {
		defaultMessage: string;
		description: string;
		id: string;
	};
	referenceAttribute: {
		defaultMessage: string;
		description: string;
		id: string;
	};
	restoreOriginalSchema: {
		defaultMessage: string;
		description: string;
		id: string;
	};
	differentWorkspace: {
		defaultMessage: string;
		description: string;
		id: string;
	};
	updateObjectsButtonText: {
		defaultMessage: string;
		description: string;
		id: string;
	};
} = defineMessages({
	differentWorkspace: {
		id: 'linkDataSource.assets.configmodal.differentWorkspace',
		description:
			'Explains why hidden nested attributes cannot move to a different Assets workspace',
		defaultMessage:
			'This table belongs to a different Assets workspace. Create a new table to use this workspace.',
	},
	restoreOriginalSchema: {
		id: 'linkDataSource.assets.configmodal.restoreOriginalSchema',
		description:
			'Explains why a table with temporarily hidden nested attributes cannot switch schemas',
		defaultMessage:
			'Select the original object schema to keep this table’s nested attributes, or create a new table for this schema.',
	},
	updateObjectsButtonText: {
		id: 'linkDataSource.assets.configmodal.updateObjectsButtonText',
		description: 'Button text to update the displayed content',
		defaultMessage: 'Update table',
	},
	insertIssuesButtonText: {
		id: 'linkDataSource.assets.configmodal.insertIssuesButtonText',
		description: 'Button text to insert the displayed content',
		defaultMessage: 'Insert {objectsCount, plural, one {object} other {objects}}',
	},
	insertObjectsTitle: {
		id: 'linkDataSource.assets.configmodal.insertObjectsTitle',
		description:
			'Title for the Assets Objects Datasource config modal which prefixes a select picker',
		defaultMessage: 'Insert objects from',
	},
	assetsConfigModalTitle: {
		id: 'linkDataSource.assets.configmodal.title',
		description: 'Title for the Assets Objects Datasource config modal',
		defaultMessage: 'Assets table macro configuration',
	},
	filterObjectsText: {
		id: 'linkDataSource.assets.configmodal.filterObjectsText',
		description: 'Text for the filter option using aql search',
		defaultMessage: 'Filter',
	},
	tablePreviewText: {
		id: 'linkDataSource.assets.configmodal.tablePreviewText',
		description: 'Heading above the table preview in the Assets configuration modal',
		defaultMessage: 'Table preview',
	},
	referenceAttribute: {
		id: 'linkDataSource.assets.configmodal.referenceAttribute',
		description: 'Label appended to a nested Assets reference attribute column heading',
		defaultMessage: '(Reference attribute)',
	},
});
