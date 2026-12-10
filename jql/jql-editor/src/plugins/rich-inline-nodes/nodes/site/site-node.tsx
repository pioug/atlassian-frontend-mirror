import React from 'react';

import OfficeBuildingIcon from '@atlaskit/icon/core/office-building';

import { useHydratedSite } from '../../../../state';
import type { NodeViewProps } from '../../util/react-node-view';
import { NodeBase } from '../base';
import type { Props } from './types';

export const SiteNode = ({
	id,
	fieldName,
	name,
	...rest
}: NodeViewProps<Props>): React.JSX.Element => {
	const [site] = useHydratedSite({ id, fieldName });

	return (
		<NodeBase
			iconBefore={<OfficeBuildingIcon label="" testId="jql-editor-site-node-icon" />}
			text={site?.name ?? name}
			isRichNodeDisplay
			{...rest}
		/>
	);
};
