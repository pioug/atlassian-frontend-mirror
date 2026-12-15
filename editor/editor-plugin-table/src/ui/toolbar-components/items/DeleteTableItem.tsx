import React from 'react';

import { useIntl } from 'react-intl';

import commonMessages from '@atlaskit/editor-common/messages';
import { useEditorToolbar } from '@atlaskit/editor-common/toolbar/context';
import { isReferencedSource } from '@atlaskit/editor-common/utils/referentiality';
import { ToolbarDropdownItem } from '@atlaskit/editor-toolbar/toolbar-dropdown-item';
import DeleteIcon from '@atlaskit/icon/core/delete';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import { clearHoverSelection } from '../../../pm-plugins/commands';
import { deleteTableEditorCommand } from '../../../pm-plugins/commands/commands-with-analytics';
import { getDeleteConfirmDialog } from '../../toolbar';
import { findSelectionTable } from '../find-table';
import type { ParamsProps } from '../types';
import { hoverProps, runCommand } from '../utils';

export const DeleteTableItem = ({
	params: { api, confirmDialogStore },
}: ParamsProps): React.JSX.Element | null => {
	const { editorView } = useEditorToolbar();
	const intl = useIntl();
	const onClick = () => {
		if (!editorView) {
			return;
		}
		// The menu closes on click, so the item gets no mouseleave or blur.
		runCommand(editorView, clearHoverSelection());
		const { state } = editorView;
		const tableNode = findSelectionTable(state.selection)?.node;
		if (tableNode && isReferencedSource(state, tableNode)) {
			confirmDialogStore.show(getDeleteConfirmDialog(state, tableNode, intl)());
			return;
		}
		api?.core.actions.execute(deleteTableEditorCommand(api?.analytics?.actions));
	};
	return (
		<ToolbarDropdownItem
			elemBefore={<DeleteIcon label="" />}
			appearance={fg('platform-dst-new-menu') ? 'danger' : undefined}
			// eslint-disable-next-line react/jsx-props-no-spreading -- hover handlers
			{...hoverProps(editorView, true)}
			// eslint-disable-next-line @atlassian/perf-linting/no-unstable-inline-props -- only mounted while the menu is open
			onClick={onClick}
		>
			{intl.formatMessage(commonMessages.delete)}
		</ToolbarDropdownItem>
	);
};
