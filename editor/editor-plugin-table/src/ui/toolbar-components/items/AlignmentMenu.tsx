import React from 'react';

import { useIntl } from 'react-intl';

import { messages } from '@atlaskit/editor-common/messages/table';
import { MoreItemsIcon } from '@atlaskit/editor-toolbar/more-items-icon';
import { ToolbarDropdownMenu } from '@atlaskit/editor-toolbar/toolbar-dropdown-menu';
import { ToolbarTooltip } from '@atlaskit/editor-toolbar/toolbar-tooltip';

import type { Children, ParamsProps } from '../types';
import { AlignmentIcon } from './AlignmentIcon';
import { useAlignmentButtons } from './useAlignmentButtons';

export const AlignmentMenu = ({
	children,
	params,
}: ParamsProps & Children): React.JSX.Element | null => {
	const { formatMessage } = useIntl();
	const buttons = useAlignmentButtons(params);
	if (buttons.length === 0) {
		return null;
	}
	const selected = buttons.find((button) => button.selected) ?? buttons[0];
	const label = formatMessage(messages.tableAlignmentOptions);
	return (
		<ToolbarDropdownMenu
			// Selected alignment icon and chevron, as in the legacy alignment dropdown.
			iconBefore={
				<>
					{/* @ts-expect-error TS18048: selected alignment may be missing from buttons. */}
					<AlignmentIcon value={selected.value} />
					<MoreItemsIcon label="" />
				</>
			}
			label={label}
			testId="table-layout-dropdown"
			tooltipComponent={<ToolbarTooltip content={label} />}
		>
			{children}
		</ToolbarDropdownMenu>
	);
};
