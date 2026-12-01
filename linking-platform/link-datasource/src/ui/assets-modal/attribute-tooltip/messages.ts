import { defineMessages } from 'react-intl';

type MessageKey = 'unavailable' | 'info' | 'nested' | 'objectType' | 'attribute' | 'missingPaths';

export const messages: Record<
	MessageKey,
	{ id: string; defaultMessage: string; description: string }
> = defineMessages({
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
