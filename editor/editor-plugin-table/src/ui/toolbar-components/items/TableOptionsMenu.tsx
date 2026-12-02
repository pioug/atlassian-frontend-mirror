import React from 'react';

import { useIntl } from 'react-intl';

import { messages } from '@atlaskit/editor-common/messages/table';
import { MoreItemsIcon } from '@atlaskit/editor-toolbar/more-items-icon';
import { ToolbarDropdownMenu } from '@atlaskit/editor-toolbar/toolbar-dropdown-menu';
import { ToolbarTooltip } from '@atlaskit/editor-toolbar/toolbar-tooltip';
import CustomizeIcon from '@atlaskit/icon/core/customize';

import type { Children, ParamsProps } from '../types';
import { useTableOptions } from './useTableOptions';

export const TableOptionsMenu = ({
	children,
	params,
}: ParamsProps & Children): React.JSX.Element | null => {
	const { formatMessage } = useIntl();
	const tableOptions = useTableOptions(params);
	if (tableOptions.every((option) => option.hidden)) {
		return null;
	}
	const label = formatMessage(messages.tableOptions);
	return (
		<ToolbarDropdownMenu
			// Icon, title and chevron, as in the legacy table options dropdown.
			iconBefore={
				<>
					<CustomizeIcon label="" />
					{label}
					<MoreItemsIcon label="" />
				</>
			}
			label={label}
			testId="table_options"
			tooltipComponent={<ToolbarTooltip content={label} />}
		>
			{children}
		</ToolbarDropdownMenu>
	);
};
