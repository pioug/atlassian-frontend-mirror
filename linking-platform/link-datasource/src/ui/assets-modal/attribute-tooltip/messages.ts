import { defineMessages } from 'react-intl';

type MessageKey =
	| 'location'
	| 'directLocation'
	| 'nestedLocation'
	| 'expandablePickerDescription'
	| 'type'
	| 'multiple'
	| 'unavailable'
	| 'info'
	| 'pickerDetailsShortcut'
	| 'pickerDescription'
	| 'nested'
	| 'objectType'
	| 'attribute'
	| 'missingPaths';

type TooltipMessage = { id: string; defaultMessage: string; description: string };

export const messages: Record<MessageKey, TooltipMessage> = defineMessages({
	location: {
		id: 'linkDataSource.assets.attributeTooltip.location',
		defaultMessage: 'Location',
		description: 'Location of an Assets attribute',
	},
	directLocation: {
		id: 'linkDataSource.assets.attributeTooltip.directLocation',
		defaultMessage: '{objectType} / {attribute}',
		description: 'Location of an Assets attribute. The object type contains the attribute.',
	},
	nestedLocation: {
		id: 'linkDataSource.assets.attributeTooltip.nestedLocation',
		defaultMessage: '{objectType} / {reference} / {attribute}',
		description:
			'Location of a nested Assets attribute, reached from the object type through its reference attribute.',
	},
	expandablePickerDescription: {
		id: 'linkDataSource.assets.attributeTooltip.expandablePickerDescription',
		defaultMessage: '{expansion} {details}',
		description:
			'Screen reader description of an expandable picker option. Includes its expand or collapse instruction and its attribute details.',
	},
	type: {
		id: 'linkDataSource.assets.attributeTooltip.type',
		defaultMessage: 'Type',
		description: 'Label for the type field in the Assets column picker.',
	},
	multiple: {
		id: 'linkDataSource.assets.attributeTooltip.multiple',
		defaultMessage: 'Multiple',
		description: 'An attribute applies to multiple object types',
	},
	unavailable: {
		id: 'linkDataSource.assets.attributeTooltip.unavailable',
		defaultMessage: 'Unavailable',
		description: 'Attribute metadata was not supplied',
	},
	info: {
		id: 'linkDataSource.assets.attributeTooltip.info',
		defaultMessage: 'Details for {attribute}',
		description: 'Accessible name for the attribute details button',
	},
	pickerDetailsShortcut: {
		id: 'linkDataSource.assets.attributeTooltip.pickerDetailsShortcut',
		defaultMessage: 'Press F2 for details on attributes with an info icon.',
		description: 'Visible keyboard shortcut hint in the Assets column picker.',
	},
	pickerDescription: {
		id: 'linkDataSource.assets.attributeTooltip.pickerSourceDescription',
		defaultMessage: 'Location: {location}. Type: {type}.',
		description: 'Accessible description of an attribute in the column picker',
	},
	nested: {
		id: 'linkDataSource.assets.attributeTooltip.nested',
		defaultMessage:
			'{count, plural, one {Nested reference attribute:} other {Multiple nested reference attributes:}}',
		description: 'Heading above the list of nested reference paths',
	},
	objectType: {
		id: 'linkDataSource.assets.attributeTooltip.objectType',
		defaultMessage: 'Object type:',
		description: 'Label for an object type in a reference path',
	},
	attribute: {
		id: 'linkDataSource.assets.attributeTooltip.attribute',
		defaultMessage: 'Attribute:',
		description: 'Label for an attribute in a reference path',
	},
	missingPaths: {
		id: 'linkDataSource.assets.attributeTooltip.missingPaths',
		defaultMessage: 'Reference path unavailable',
		description: 'Shown when a nested column has no reference path metadata',
	},
});

export const configuredTypeMessages: Record<string, TooltipMessage> = defineMessages({
	text: {
		id: 'linkDataSource.assets.attributeTooltip.text',
		defaultMessage: 'Text',
		description: 'Type label for an Assets attribute displayed as text',
	},
	integer: {
		id: 'linkDataSource.assets.attributeTooltip.integer',
		defaultMessage: 'Integer',
		description: 'Label for the Integer attribute type in Assets',
	},
	boolean: {
		id: 'linkDataSource.assets.attributeTooltip.boolean',
		defaultMessage: 'Boolean',
		description: 'Type label for an Assets attribute displayed as boolean',
	},
	double: {
		id: 'linkDataSource.assets.attributeTooltip.double',
		defaultMessage: 'Double',
		description: 'Label for the Double attribute type in Assets',
	},
	date: {
		id: 'linkDataSource.assets.attributeTooltip.date',
		defaultMessage: 'Date',
		description: 'Type label shown when an Assets attribute stores a date.',
	},
	time: {
		id: 'linkDataSource.assets.attributeTooltip.time',
		defaultMessage: 'Time',
		description: 'Type label shown when an Assets attribute stores a time.',
	},
	dateTime: {
		id: 'linkDataSource.assets.attributeTooltip.datetime',
		defaultMessage: 'Date and time',
		description: 'An Assets date and time attribute',
	},
	url: {
		id: 'linkDataSource.assets.attributeTooltip.url',
		defaultMessage: 'URL',
		description: 'Label for the URL attribute type in Assets',
	},
	email: {
		id: 'linkDataSource.assets.attributeTooltip.email',
		defaultMessage: 'Email',
		description: 'Label for the Email attribute type in Assets',
	},
	textarea: {
		id: 'linkDataSource.assets.attributeTooltip.textarea',
		defaultMessage: 'Text area',
		description: 'Label for the Text area attribute type in Assets',
	},
	select: {
		id: 'linkDataSource.assets.attributeTooltip.select',
		defaultMessage: 'Select',
		description: 'Label for the Select attribute type in Assets',
	},
	ipAddress: {
		id: 'linkDataSource.assets.attributeTooltip.ipAddress',
		defaultMessage: 'IP address',
		description: 'Label for the IP address attribute type in Assets',
	},
	tag: {
		id: 'linkDataSource.assets.attributeTooltip.tag',
		defaultMessage: 'Tag',
		description: 'Type label for an Assets attribute displayed as tag',
	},
	objectReference: {
		id: 'linkDataSource.assets.attributeTooltip.linkedObject',
		defaultMessage: 'Linked object',
		description: 'An Assets object reference attribute',
	},
	user: {
		id: 'linkDataSource.assets.attributeTooltip.user',
		defaultMessage: 'User',
		description: 'Type label shown when an Assets attribute references a user.',
	},
	confluence: {
		id: 'linkDataSource.assets.attributeTooltip.confluence',
		defaultMessage: 'Confluence',
		description: 'Label for the Confluence attribute type in Assets',
	},
	group: {
		id: 'linkDataSource.assets.attributeTooltip.group',
		defaultMessage: 'Group',
		description: 'Label for the Group attribute type in Assets',
	},
	version: {
		id: 'linkDataSource.assets.attributeTooltip.version',
		defaultMessage: 'Version',
		description: 'Label for the Version attribute type in Assets',
	},
	project: {
		id: 'linkDataSource.assets.attributeTooltip.project',
		defaultMessage: 'Project',
		description: 'Label for the Project attribute type in Assets',
	},
	status: {
		id: 'linkDataSource.assets.attributeTooltip.status',
		defaultMessage: 'Status',
		description: 'Type label shown when an Assets attribute stores a status.',
	},
	bitbucketRepo: {
		id: 'linkDataSource.assets.attributeTooltip.bitbucketRepo',
		defaultMessage: 'Bitbucket repository',
		description: 'Label for the Bitbucket repository attribute type in Assets',
	},
	opsgenieTeam: {
		id: 'linkDataSource.assets.attributeTooltip.opsgenieTeam',
		defaultMessage: 'Opsgenie team',
		description: 'Label for the Opsgenie team attribute type in Assets',
	},
	ari: {
		id: 'linkDataSource.assets.attributeTooltip.ari',
		defaultMessage: 'ARI',
		description: 'Label for the ARI attribute type in Assets',
	},
	externalReference: {
		id: 'linkDataSource.assets.attributeTooltip.externalReference',
		defaultMessage: 'External reference',
		description: 'Label for the External reference attribute type in Assets',
	},
	people: {
		id: 'linkDataSource.assets.attributeTooltip.people',
		defaultMessage: 'People',
		description: 'Label for the People attribute type in Assets',
	},
});
