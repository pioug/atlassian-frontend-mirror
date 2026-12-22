import React, { memo, useMemo } from 'react';

import { useSharedPluginStateWithSelector } from '@atlaskit/editor-common/useSharedPluginStateWithSelector';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';
import { TableMap } from '@atlaskit/editor-tables/table-map';
import { getSelectionRect } from '@atlaskit/editor-tables/utils/get-selection-rect';
import { ToolbarMenuContainer } from '@atlaskit/editor-toolbar/toolbar-menu-container';
import { SurfaceRenderer } from '@atlaskit/editor-ui-control-model/surface-renderer';
import type { MenuType, RegisterComponent } from '@atlaskit/editor-ui-control-model/types';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

import { canSplitCellSelection } from '../../../pm-plugins/commands/split-cell';
import { canMergeCellSelection } from '../../../pm-plugins/transforms/merge';
import { canMove } from '../../../pm-plugins/utils/drag-menu';
import type { PluginInjectionAPI, TableSharedStateInternal } from '../../../types';
import { TableMenuProvider } from './TableMenuContext';

type TableMenuProps = {
	api: PluginInjectionAPI | undefined | null;
	editorView?: EditorView;
	menuRef?: React.Ref<HTMLDivElement>;
	shouldUseDropdownMenu?: boolean;
	submenuRef?: React.RefObject<HTMLDivElement>;
	surface: MenuType;
};

export const TableMenu: React.NamedExoticComponent<TableMenuProps> = memo(
	({
		api,
		editorView,
		menuRef,
		shouldUseDropdownMenu,
		submenuRef,
		surface,
	}: TableMenuProps): React.JSX.Element | null => {
		const components: RegisterComponent[] = useMemo(
			() => api?.uiControlRegistry?.actions.getComponents(surface.key) ?? [],
			[api, surface.key],
		);

		const { tableNode, selection, allowBackgroundColor } = useSharedPluginStateWithSelector(
			api ?? undefined,
			['table', 'selection'],
			(states) => ({
				tableNode: (states.tableState as TableSharedStateInternal | undefined)?.tableNode,
				selection: states.selectionState?.selection,
				allowBackgroundColor: isExperimentEnabled('platform_editor_table_hide_background_color')
					? (states.tableState as TableSharedStateInternal | undefined)?.pluginConfig
							?.allowBackgroundColor
					: undefined,
			}),
		);

		const tableMenuContext = useMemo(() => {
			// rely on selection plugins state to re-render the row/column menu, but use editorView.selection
			// for cell menu state as the selection plugin won't update when text selection changes within cells
			if (!tableNode || !editorView || !selection) {
				return undefined;
			}

			const tableMap = TableMap.get(tableNode);
			const selectionRect = getSelectionRect(editorView.state.selection);
			const cellOps = {
				submenuRef,
				editorView,
				surface,
				canMergeCells: canMergeCellSelection(editorView.state.selection),
				canSplitCell: canSplitCellSelection(editorView.state.selection),
				hasMergedCellsInTable: tableMap.hasMergedCells(),
				hideBackgroundColor: isExperimentEnabled('platform_editor_table_hide_background_color')
					? !allowBackgroundColor
					: undefined,
			};

			if (!selectionRect) {
				return cellOps;
			}

			return {
				...cellOps,
				canMoveRowUp: canMove(
					'table-row',
					-1,
					tableMap.height,
					editorView.state.selection,
					selectionRect,
				),
				canMoveRowDown: canMove(
					'table-row',
					1,
					tableMap.height,
					editorView.state.selection,
					selectionRect,
				),
				canMoveColumnLeft: canMove(
					'table-column',
					-1,
					tableMap.width,
					editorView.state.selection,
					selectionRect,
				),
				canMoveColumnRight: canMove(
					'table-column',
					1,
					tableMap.width,
					editorView.state.selection,
					selectionRect,
				),
				isFirstRow: selectionRect.top === 0,
				isLastRow: selectionRect.bottom === tableMap.height,
				selectedRowCount: selectionRect.bottom - selectionRect.top,
				isFirstColumn: selectionRect.left === 0,
				isLastColumn: selectionRect.right === tableMap.width,
				selectedColumnCount: selectionRect.right - selectionRect.left,
			};
		}, [editorView, tableNode, selection, submenuRef, surface, allowBackgroundColor]);

		if (components.length === 0) {
			return null;
		}

		const items = <SurfaceRenderer surface={surface} components={components} />;
		return (
			<TableMenuProvider value={tableMenuContext}>
				{shouldUseDropdownMenu ? (
					items
				) : (
					<ToolbarMenuContainer ref={menuRef}>{items}</ToolbarMenuContainer>
				)}
			</TableMenuProvider>
		);
	},
);

TableMenu.displayName = 'TableMenu';
