/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { css, jsx } from '@compiled/react';
import { FormattedMessage, useIntl } from 'react-intl';

import ArrowRightIcon from '@atlaskit/icon/core/arrow-right';
import type { DatasourceResponseSchemaProperty } from '@atlaskit/linking-types/datasource';
import { Stack } from '@atlaskit/primitives/compiled/stack';
import { Text } from '@atlaskit/primitives/compiled/text';
import { token } from '@atlaskit/tokens';

import type { ColumnHeaderRenderer } from '../issue-like-table/types';
import { AttributeTooltip } from './attribute-tooltip';
import { messages } from './attribute-tooltip/messages';
import { isAssetsAttributeTooltipEnabled } from './is-assets-attribute-tooltip-enabled';
import { isAssetsReferenceAttributeFeatureEnabled } from './is-assets-reference-attribute-feature-enabled';
import { modalMessages } from './modal/messages';

const pathListStyles = css({
	display: 'flex',
	flexDirection: 'column',
	gap: token('space.100'),
	marginBlock: token('space.0'),
	paddingInlineStart: token('space.0'),
});

const pathStyles = css({
	display: 'grid',
	gridTemplateColumns: 'minmax(0, 1fr) auto minmax(0, 1fr)',
	alignItems: 'center',
	columnGap: token('space.100'),
	backgroundColor: token('color.background.neutral'),
	borderRadius: token('radius.small'),
	paddingBlock: token('space.100'),
	paddingInline: token('space.100'),
});

const ReferenceEndpoint = ({
	objectType,
	attribute,
}: {
	objectType: string;
	attribute: string;
}): JSX.Element => {
	const { formatMessage } = useIntl();
	return (
		<Stack space="space.050">
			<span>
				{formatMessage(messages.objectType)} {objectType}
			</span>
			<span>
				{formatMessage(messages.attribute)} {attribute}
			</span>
		</Stack>
	);
};

const ReferenceTooltip = ({
	column,
	parent,
	zIndex,
}: {
	column: DatasourceResponseSchemaProperty;
	parent?: DatasourceResponseSchemaProperty;
	zIndex?: number;
}): JSX.Element => {
	const { formatMessage } = useIntl();
	const child = column.displayTitle || column.childTitle || column.title;
	// A saved table can receive only the selected child's schema. The contract
	// preserves the technical parent name in title and childTitle as its suffix.
	const suffix = column.childTitle && '.' + column.childTitle;
	const parentName =
		parent?.displayTitle ||
		parent?.title ||
		(suffix && column.title.endsWith(suffix) && column.title.slice(0, -suffix.length)) ||
		formatMessage(messages.unavailable);
	const paths = new Map(
		column.referencePaths?.map((path) => [
			JSON.stringify([path.objectType.id, path.linkedObjectType.id]),
			path,
		]),
	);
	return (
		<AttributeTooltip attribute={child} zIndex={zIndex}>
			{paths.size ? (
				<Stack space="space.100">
					<Text size="small">{formatMessage(messages.nested, { count: paths.size })}</Text>
					<ul css={pathListStyles}>
						{Array.from(paths, ([id, path]) => (
							<li key={id} css={pathStyles}>
								<ReferenceEndpoint objectType={path.objectType.name} attribute={parentName} />
								<ArrowRightIcon label="" size="small" />
								<ReferenceEndpoint objectType={path.linkedObjectType.name} attribute={child} />
							</li>
						))}
					</ul>
				</Stack>
			) : (
				formatMessage(messages.missingPaths)
			)}
		</AttributeTooltip>
	);
};

export const renderAssetsReferenceAttributeHeader = (
	{ column, columns, content }: Parameters<ColumnHeaderRenderer>[0],
	zIndex?: number,
): ReturnType<ColumnHeaderRenderer> => {
	if (!isAssetsReferenceAttributeFeatureEnabled() || !column.parentKey) {
		return undefined;
	}
	const name = column.displayTitle || column.childTitle || column.title || content;
	if (!isAssetsAttributeTooltipEnabled()) {
		return {
			content: (
				<span>
					{name} <FormattedMessage {...modalMessages.referenceAttribute} />
				</span>
			),
			suppressDefaultTooltip: true,
		};
	}
	return {
		content: name,
		accessory: (
			<ReferenceTooltip
				column={column}
				parent={columns.find(({ key }) => key === column.parentKey)}
				zIndex={zIndex}
			/>
		),
		suppressDefaultTooltip: true,
	};
};
