import React from 'react';

import { useIntl } from 'react-intl';

import { messages } from '@atlaskit/editor-common/messages/table';
import { useEditorToolbar } from '@atlaskit/editor-common/toolbar/context';
import { ToolbarButton } from '@atlaskit/editor-toolbar/toolbar-button';
import { ToolbarTooltip } from '@atlaskit/editor-toolbar/toolbar-tooltip';
import ShrinkHorizontalIcon from '@atlaskit/icon/core/shrink-horizontal';

import { applyMeasuredWidthToSelectedTable } from '../../../pm-plugins/utils/tableMode/apply-measured-width-to-selected-table';
import type { ParamsProps } from '../types';
import { isNestedTable, useTableToolbarState } from '../utils';

/** Registers only when the plugin config supports content mode. */
export const FitToContentButton = ({ params: { api } }: ParamsProps): React.JSX.Element | null => {
	const { editorView } = useEditorToolbar();
	const { formatMessage } = useIntl();
	const { tablePos } = useTableToolbarState(api);
	if (!editorView || isNestedTable(editorView, tablePos)) {
		return null;
	}
	const label = formatMessage(messages.fitToContent);
	return (
		<ToolbarTooltip content={label}>
			<ToolbarButton
				iconBefore={<ShrinkHorizontalIcon label="" />}
				label={label}
				// eslint-disable-next-line @atlassian/perf-linting/no-unstable-inline-props -- re-renders only with the toolbar
				onClick={() => applyMeasuredWidthToSelectedTable(editorView, api ?? undefined)}
			/>
		</ToolbarTooltip>
	);
};
