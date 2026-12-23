import type { Command } from '@atlaskit/editor-common/types/command';
import type { EditorState, Transaction } from '@atlaskit/editor-prosemirror/state';
import type { Decoration } from '@atlaskit/editor-prosemirror/view';
import { DecorationSet } from '@atlaskit/editor-prosemirror/view';
import { cloneColumn } from '@atlaskit/editor-tables/utils/clone-column';
import { cloneRow } from '@atlaskit/editor-tables/utils/clone-row';
import { moveColumn } from '@atlaskit/editor-tables/utils/move-column';
import { moveRow } from '@atlaskit/editor-tables/utils/move-row';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import type { DraggableType, TableDirection } from '../../types';
import { TableDecorations } from '../../types';
import { setInsertLine } from '../commands/set-insert-line';
import {
	createColumnInsertLine,
	createRowInsertLine,
	updateDecorations,
} from '../utils/decoration';
import { type DragAndDropPluginAction, DragAndDropActionType } from './actions';
import { DropTargetType } from './consts';
import { createCommand, getPluginState } from './plugin-factory';
import { pluginKey } from './plugin-key';
import type { TriggerType } from './types';

// TODO: ED-26961 - This command is a placeholder example. Please replace this if required.
const getDecorations = (state: EditorState): DecorationSet => {
	return pluginKey.getState(state)?.decorationSet || DecorationSet.empty;
};

const updatePluginStateDecorations = (
	state: EditorState,
	decorations: Decoration[],
	key: TableDecorations,
): DecorationSet => updateDecorations(state.doc, getDecorations(state), decorations, key);

const withInsertLine =
	(command: Command): Command =>
	(state, dispatch, view) => {
		if (!dispatch || !fg('platform-dst-top-layer')) {
			return command(state, dispatch, view);
		}
		return command(
			state,
			(tr) => {
				const action: DragAndDropPluginAction = tr.getMeta(pluginKey);
				if (action.type === DragAndDropActionType.SET_DROP_TARGET) {
					const { type, index, hasMergedCells } = action.data;
					setInsertLine(
						state,
						type === DropTargetType.NONE
							? null
							: { direction: type, index, inactive: hasMergedCells },
						tr,
					);
				} else if (
					action.type === DragAndDropActionType.CLEAR_DROP_TARGET &&
					getPluginState(state).isDragging
				) {
					setInsertLine(state, null, tr);
				}
				dispatch(tr);
			},
			view,
		);
	};

export const setDropTarget = (
	type: DropTargetType,
	index: number,
	hasMergedCells: boolean,
	tr?: Transaction,
): Command =>
	withInsertLine(
		createCommand(
			(state) => {
				const { dropTargetType, dropTargetIndex } = getPluginState(state);
				if (dropTargetType === type && dropTargetIndex === index) {
					return false;
				}

				let decorationSet = DecorationSet.empty;
				if (!fg('platform-dst-top-layer')) {
					if (type === 'column') {
						decorationSet = updatePluginStateDecorations(
							state,
							createColumnInsertLine(index, state.selection, hasMergedCells),
							TableDecorations.COLUMN_INSERT_LINE,
						);
					} else if (type === 'row') {
						decorationSet = updatePluginStateDecorations(
							state,
							createRowInsertLine(index, state.selection, hasMergedCells),
							TableDecorations.ROW_INSERT_LINE,
						);
					}
				}
				return {
					type: DragAndDropActionType.SET_DROP_TARGET,
					data: {
						hasMergedCells,
						decorationSet,
						type,
						index,
					},
				};
			},
			(originalTr: Transaction) => (tr || originalTr).setMeta('addToHistory', false),
		),
	);

export const clearDropTarget = (tr?: Transaction): Command =>
	withInsertLine(
		createCommand(
			(state) => {
				const { dropTargetType, dropTargetIndex } = getPluginState(state);
				if (dropTargetType === DropTargetType.NONE && dropTargetIndex === 0) {
					return false;
				}

				return {
					type: DragAndDropActionType.CLEAR_DROP_TARGET,
					data: {
						decorationSet: DecorationSet.empty,
					},
				};
			},
			(originalTr: Transaction) => (tr || originalTr).setMeta('addToHistory', false),
		),
	);

export const moveSource = (
	sourceType: DraggableType,
	sourceIndexes: number[],
	targetIndex: number,
	tr?: Transaction,
): Command =>
	withInsertLine(
		createCommand(
			(state) => {
				return {
					type: DragAndDropActionType.CLEAR_DROP_TARGET,
					data: {
						decorationSet: DecorationSet.empty,
					},
				};
			},
			(originalTr: Transaction, state) => {
				const nextTr = tr || originalTr;
				if (sourceIndexes.includes(targetIndex)) {
					return nextTr.setMeta('addToHistory', false);
				}
				const move = sourceType === 'table-row' ? moveRow : moveColumn;
				return move(state, sourceIndexes, targetIndex, {
					selectAfterMove: true,
				})(nextTr);
			},
		),
	);

export const toggleDragMenu = (
	isDragMenuOpen: boolean | undefined,
	direction?: TableDirection,
	index?: number,
	trigger: TriggerType = 'mouse',
): Command =>
	createCommand(
		(state) => {
			const {
				isDragMenuOpen: previousOpenState,
				dragMenuDirection: previousDragMenuDirection,
				dragMenuIndex: previousDragMenuIndex,
			} = getPluginState(state);

			if (
				previousOpenState === isDragMenuOpen &&
				previousDragMenuDirection === direction &&
				previousDragMenuIndex === index
			) {
				return false;
			}

			let updatedMenuOpenState;
			if (isDragMenuOpen !== undefined) {
				updatedMenuOpenState = isDragMenuOpen;
			} else {
				// menu open but menu direction changed, means user clicked on drag handle of different row/column
				// menu open menu direction not changed, but index changed, means user clicked on drag handle of same row/column, different cells.
				// 2 scenarios above , menu should remain open.
				if (
					(previousOpenState === true && previousDragMenuDirection !== direction) ||
					(previousOpenState === true &&
						previousDragMenuDirection === direction &&
						previousDragMenuIndex !== index)
				) {
					updatedMenuOpenState = true;
				} else {
					updatedMenuOpenState = !previousOpenState;
				}
			}

			return {
				type: DragAndDropActionType.TOGGLE_DRAG_MENU,
				data: {
					isDragMenuOpen: updatedMenuOpenState,
					direction: direction ?? previousDragMenuDirection,
					index: index ?? previousDragMenuIndex,
					isKeyboardModeActive: updatedMenuOpenState && trigger === 'keyboard',
				},
			};
		},
		(tr: Transaction) => {
			return tr.setMeta('addToHistory', false);
		},
	);

export const cloneSource = (
	sourceType: DraggableType,
	sourceIndexes: number[],
	targetIndex: number,
	targetDirection: 'start' | 'end',
	tr?: Transaction,
): Command =>
	withInsertLine(
		createCommand(
			(state) => {
				return {
					type: DragAndDropActionType.CLEAR_DROP_TARGET,
					data: {
						decorationSet: DecorationSet.empty,
					},
				};
			},
			(originalTr: Transaction, state) => {
				const nextTr = tr || originalTr;
				const clone = sourceType === 'table-row' ? cloneRow : cloneColumn;
				return clone(state, sourceIndexes, targetIndex, targetDirection, {
					selectAfterClone: true,
				})(nextTr);
			},
		),
	);
