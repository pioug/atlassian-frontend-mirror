import React from 'react';

import { useIntl } from 'react-intl';

import { messages } from '@atlaskit/editor-common/messages/table';
import { useEditorToolbar } from '@atlaskit/editor-common/toolbar/context';
import { ToolbarButton } from '@atlaskit/editor-toolbar/toolbar-button';
import { ToolbarTooltip } from '@atlaskit/editor-toolbar/toolbar-tooltip';
import TableColumnsDistributeIcon from '@atlaskit/icon/core/table-columns-distribute';

import { getDistributeConfig } from '../../toolbar';
import type { ParamsProps } from '../types';
import { getEditorContainerWidth, runCommand } from '../utils';

/** Registers only when the plugin config allows distribute columns. */
export const DistributeColumnsButton = ({
	params: { api, isTableFixedColumnWidthsOptionEnabled, options },
}: ParamsProps): React.JSX.Element | null => {
	const { editorView } = useEditorToolbar();
	const { formatMessage } = useIntl();
	if (!editorView) {
		return null;
	}
	const label = formatMessage(messages.distributeColumns);
	return (
		<ToolbarTooltip content={label}>
			<ToolbarButton
				iconBefore={<TableColumnsDistributeIcon label="" />}
				label={label}
				// eslint-disable-next-line @atlassian/perf-linting/no-unstable-inline-props -- re-renders only with the toolbar
				onClick={() =>
					runCommand(
						editorView,
						getDistributeConfig(
							getEditorContainerWidth(api),
							api,
							api?.analytics?.actions,
							options?.isTableScalingEnabled,
							isTableFixedColumnWidthsOptionEnabled,
							options?.isCommentEditor,
						),
					)
				}
			/>
		</ToolbarTooltip>
	);
};
