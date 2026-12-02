import type { Command } from '@atlaskit/editor-common/types/command';
import type { GetEditorContainerWidth } from '@atlaskit/editor-common/types/editor-container-width';
import { useSharedPluginStateWithSelector } from '@atlaskit/editor-common/useSharedPluginStateWithSelector';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';

import { clearHoverSelection, hoverTable } from '../../pm-plugins/commands';
import { isTableNested } from '../../pm-plugins/utils/nodes';
import type { TableSharedStateInternal } from '../../types';
import type { TableToolbarParams } from './types';

/**
 * Subscribes to the table attributes the toolbar shows. Primitives only, so typing in a cell does
 * not re-render the toolbar.
 */
export const useTableToolbarState = (
	api: TableToolbarParams['api'],
): {
	displayMode: string | undefined;
	isHeaderColumnEnabled: boolean | undefined;
	isHeaderRowEnabled: boolean | undefined;
	isNumberColumnEnabled: boolean | undefined;
	isResizing: boolean | undefined;
	layout: string | undefined;
	tablePos: number | undefined;
	width: number | undefined;
} =>
	useSharedPluginStateWithSelector(api ?? undefined, ['table'], (states) => {
		const tableState = states.tableState as TableSharedStateInternal | undefined;
		return {
			tablePos: tableState?.tablePos,
			layout: tableState?.tableNode?.attrs.layout as string | undefined,
			width: tableState?.tableNode?.attrs.width as number | undefined,
			displayMode: tableState?.tableNode?.attrs.displayMode as string | undefined,
			isHeaderRowEnabled: tableState?.isHeaderRowEnabled,
			isHeaderColumnEnabled: tableState?.isHeaderColumnEnabled,
			isNumberColumnEnabled: tableState?.isNumberColumnEnabled,
			isResizing: tableState?.isResizing,
		};
	});

export const runCommand = (editorView: EditorView | null, command: Command): void => {
	if (editorView) {
		command(editorView.state, editorView.dispatch, editorView);
	}
};

export const isNestedTable = (editorView: EditorView, tablePos?: number): boolean =>
	!!tablePos && isTableNested(editorView.state, tablePos);

/** The editor container width comes from the width plugin. */
export const getEditorContainerWidth =
	(api: TableToolbarParams['api']): GetEditorContainerWidth =>
	() =>
		api?.width?.sharedState.currentState() ?? { width: document?.body?.offsetWidth ?? 500 };

export const hoverProps = (
	editorView: EditorView | null,
	isInDanger?: boolean,
	isSelected?: boolean,
): {
	onBlur: () => void;
	onFocus: () => void;
	onMouseEnter: () => void;
	onMouseLeave: () => void;
} => ({
	onMouseEnter: () => runCommand(editorView, hoverTable(isInDanger, isSelected)),
	onFocus: () => runCommand(editorView, hoverTable(isInDanger, isSelected)),
	onMouseLeave: () => runCommand(editorView, clearHoverSelection()),
	onBlur: () => runCommand(editorView, clearHoverSelection()),
});
