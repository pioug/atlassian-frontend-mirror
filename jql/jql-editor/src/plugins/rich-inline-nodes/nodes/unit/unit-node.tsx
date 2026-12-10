import React from 'react';

import DepartmentIcon from '@atlaskit/icon/core/department';

import { useHydratedUnit } from '../../../../state';
import type { NodeViewProps } from '../../util/react-node-view';
import { NodeBase } from '../base';
import type { Props } from './types';

export const UnitNode = ({
	id,
	fieldName,
	name,
	...rest
}: NodeViewProps<Props>): React.JSX.Element => {
	const [unit] = useHydratedUnit({ id, fieldName });

	return (
		<NodeBase
			iconBefore={<DepartmentIcon label="" testId="jql-editor-unit-node-icon" />}
			text={unit?.name ?? name}
			isRichNodeDisplay
			{...rest}
		/>
	);
};
