import React from 'react';

import { useIntl } from 'react-intl';

import { INPUT_METHOD } from '@atlaskit/editor-common/analytics/types/enums';
import commonMessages from '@atlaskit/editor-common/messages';
import { useEditorToolbar } from '@atlaskit/editor-common/toolbar/context';
import { ToolbarDropdownItem } from '@atlaskit/editor-toolbar/toolbar-dropdown-item';
import CopyIcon from '@atlaskit/icon/core/copy';

import { clearHoverSelection } from '../../../pm-plugins/commands';
import type { ParamsProps } from '../types';
import { hoverProps, runCommand } from '../utils';

export const CopyTableItem = ({ params: { api } }: ParamsProps): React.JSX.Element | null => {
	const { editorView } = useEditorToolbar();
	const { formatMessage } = useIntl();
	// Copy is a floating toolbar command. Without that plugin the item would do nothing.
	if (!api?.floatingToolbar) {
		return null;
	}
	const label = formatMessage(commonMessages.copyToClipboard);
	return (
		<ToolbarDropdownItem
			elemBefore={<CopyIcon label="" />}
			// eslint-disable-next-line react/jsx-props-no-spreading -- hover handlers
			{...hoverProps(editorView, false, true)}
			// eslint-disable-next-line @atlassian/perf-linting/no-unstable-inline-props -- only mounted while the menu is open
			onClick={() => {
				const nodeType = editorView?.state.schema.nodes.table;
				const copyNode =
					nodeType && api?.floatingToolbar?.commands.copyNode(nodeType, INPUT_METHOD.FLOATING_TB);
				if (copyNode) {
					api?.core.actions.execute(copyNode);
				}
				// The menu closes on click, so the item gets no mouseleave or blur.
				runCommand(editorView, clearHoverSelection());
			}}
		>
			{label}
		</ToolbarDropdownItem>
	);
};
