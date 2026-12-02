import { useIntl } from 'react-intl';

import { useEditorToolbar } from '@atlaskit/editor-common/toolbar/context';

import { getAlignmentButtons } from '../../toolbar';
import { findSelectionTable } from '../find-table';
import type { TableToolbarParams } from '../types';
import { getEditorContainerWidth, isNestedTable, useTableToolbarState } from '../utils';

export type AlignmentButton = ReturnType<typeof getAlignmentButtons>[number];

/** The alignment items register only when the plugin config allows table alignment. */
export const useAlignmentButtons = ({
	api,
	options,
	shouldUseIncreasedScalingPercent,
}: TableToolbarParams): AlignmentButton[] => {
	const { editorView } = useEditorToolbar();
	const intl = useIntl();
	// Subscribes to the layout and width, so the buttons follow alignment and resize changes.
	const { tablePos } = useTableToolbarState(api);
	const tableNode = editorView ? findSelectionTable(editorView.state.selection)?.node : undefined;
	if (!editorView || !tableNode || isNestedTable(editorView, tablePos)) {
		return [];
	}
	return getAlignmentButtons(
		tableNode,
		intl,
		api?.analytics?.actions,
		getEditorContainerWidth(api),
		true,
		shouldUseIncreasedScalingPercent,
		options?.fullWidthEnabled,
		options?.isCommentEditor,
	);
};
