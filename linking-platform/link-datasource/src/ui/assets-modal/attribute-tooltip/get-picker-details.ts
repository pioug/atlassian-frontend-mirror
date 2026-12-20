import type { IntlShape } from 'react-intl';

import type { DatasourceResponseSchemaProperty } from '@atlaskit/linking-types/datasource';

import { configuredTypeMessages, messages } from './messages';

const typeLabels = new Map(Object.entries(configuredTypeMessages));

// The breadcrumb is shared by the visible tooltip and its plain-text accessible description.
const isolateName = (name: string) => `\u2068${name}\u2069`;

export type AttributeDetails = {
	attribute: string;
	location: string;
	type: string;
};

export const getPickerDetails = (
	column: DatasourceResponseSchemaProperty,
	{ formatMessage }: IntlShape,
	parent?: DatasourceResponseSchemaProperty,
): AttributeDetails | undefined => {
	const sources = column.sourceObjectTypes;
	if (!sources?.length) {
		return undefined;
	}

	const attribute = column.displayTitle || column.childTitle || column.title;
	const suffix = column.parentKey && column.childTitle && '.' + column.childTitle;
	const parentTitle =
		parent?.displayTitle ||
		parent?.title ||
		(suffix && column.title.endsWith(suffix) ? column.title.slice(0, -suffix.length) : undefined);
	// @ts-expect-error - TS2532 - Value may be undefined.
	const location = sources.some(({ id }) => id !== sources[0].id)
		? formatMessage(messages.multiple)
		: formatMessage(parentTitle ? messages.nestedLocation : messages.directLocation, {
				// @ts-expect-error - TS2532 - Value may be undefined.
				objectType: isolateName(sources[0].name),
				reference: parentTitle && isolateName(parentTitle),
				attribute: isolateName(attribute),
			});
	const type = typeLabels.get(column.assetsAttributeType ?? '');
	return { attribute, location, type: formatMessage(type ?? messages.unavailable) };
};
