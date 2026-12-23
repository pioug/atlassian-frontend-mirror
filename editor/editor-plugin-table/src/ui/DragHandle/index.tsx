import type { MouseEventHandler, FocusEventHandler } from 'react';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ReactDOM from 'react-dom';

import classnames from 'classnames';
import type { WithIntlProps, WrappedComponentProps } from 'react-intl';
import { injectIntl } from 'react-intl';

import { getBrowserInfo } from '@atlaskit/editor-common/browser';
import { isEditorPopupEnabledNoExposure } from '@atlaskit/editor-common/editor-popup/is-enabled-no-exposure';
import { supportsEditorPopup } from '@atlaskit/editor-common/editor-popup/support';
import { messages } from '@atlaskit/editor-common/messages/table';
import { useSharedPluginStateWithSelector } from '@atlaskit/editor-common/useSharedPluginStateWithSelector';
import { TextSelection } from '@atlaskit/editor-prosemirror/state';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';
import { findTable } from '@atlaskit/editor-tables';
import { CellSelection } from '@atlaskit/editor-tables/cell-selection';
import { TableMap } from '@atlaskit/editor-tables/table-map';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { draggable } from '@atlaskit/pragmatic-drag-and-drop/adapter/element-adapter';
import { setCustomNativeDragPreview } from '@atlaskit/pragmatic-drag-and-drop/utils/set-custom-native-drag-preview';
import { expValEquals } from '@atlaskit/tmp-editor-statsig/exp-val-equals';
import { token } from '@atlaskit/tokens';

import { closeActiveTableMenu } from '../../pm-plugins/commands/active-table-menu';
import { getPluginState as getDnDPluginState } from '../../pm-plugins/drag-and-drop/plugin-factory';
import type { TriggerType } from '../../pm-plugins/drag-and-drop/types';
import {
	findDuplicatePosition,
	hasMergedCellsInSelection,
} from '../../pm-plugins/utils/merged-cells';
import { TableCssClassName as ClassName } from '../../types';
import type {
	CellHoverMeta,
	PluginInjectionAPI,
	TableDirection,
	TableSharedStateInternal,
} from '../../types';
import { dragTableInsertColumnButtonSize } from '../consts';
import { DragPreview } from '../DragPreview';
import { releaseSuppressedEditorBlur } from '../event-handlers';
import { HandleIconComponent } from './HandleIconComponent';

export type DragHandleAppearance = 'default' | 'selected' | 'disabled' | 'danger' | 'placeholder';

type DragHandleProps = {
	api?: PluginInjectionAPI | null;
	appearance?: DragHandleAppearance;
	direction?: TableDirection;
	editorView: EditorView;
	forceDefaultHandle?: boolean;
	hoveredCell?: CellHoverMeta;
	indexes: number[];
	isDragMenuTarget: boolean; // this is identify which current handle component is
	isRegisteredMenuOpen?: boolean;
	onBlur?: FocusEventHandler;
	onClick?: MouseEventHandler;
	onFocus?: FocusEventHandler;
	onMouseOut?: MouseEventHandler;
	onMouseOver?: MouseEventHandler;
	previewHeight?: number;
	previewWidth?: number;
	tableLocalId: string;
	toggleDragMenu?: (
		trigger: TriggerType,
		event?: React.MouseEvent<HTMLButtonElement, MouseEvent>,
		// Index represented by this rendered handle, used when merged cells make `hoveredCell` stale.
		handleIndex?: number,
	) => void;
};

const DragHandleComponent = ({
	api,
	isDragMenuTarget,
	isRegisteredMenuOpen = false,
	tableLocalId,
	direction = 'row',
	appearance = 'default',
	indexes,
	forceDefaultHandle = false,
	previewWidth,
	previewHeight,
	onMouseOver,
	onMouseOut,
	onFocus,
	onBlur,
	toggleDragMenu,
	hoveredCell,
	onClick,
	editorView,
	intl: { formatMessage },
}: DragHandleProps & WrappedComponentProps) => {
	const dragHandleDivRef = useRef<HTMLButtonElement>(null);

	// A removed element fires no blur, so release the suppressed blur on unmount. Tracked in a ref
	// because `document.activeElement` is already the body if ProseMirror removes the node first.
	const hasFocusRef = useRef(false);
	useEffect(
		() => () => {
			if (hasFocusRef.current) {
				hasFocusRef.current = false;
				// If focus is already back in the editor, nothing is released.
				releaseSuppressedEditorBlur(editorView, { relatedTarget: document.activeElement });
			}
		},
		[editorView],
	);
	const [previewContainer, setPreviewContainer] = useState<HTMLElement | null>(null);
	const {
		state,
		state: { selection },
	} = editorView;

	const { isDragMenuOpen = false } = getDnDPluginState(state);
	const isRegisteredMenu = expValEquals('platform_editor_table_menu_updates', 'isEnabled', true);
	// The handle lives inside this editor. Its ref isn't attached on the first render.
	const isBoundedMenu =
		isRegisteredMenu && supportsEditorPopup(editorView.dom) && isEditorPopupEnabledNoExposure();
	// The menu stays registered but is hidden while the selection spans the whole table.
	const isBoundedMenuVisible =
		isBoundedMenu &&
		isRegisteredMenuOpen &&
		selection instanceof CellSelection &&
		!(selection.isColSelection() && selection.isRowSelection());
	const isExpanded = isDragMenuTarget && (isDragMenuOpen || isBoundedMenuVisible);
	const [isHovered, setIsHovered] = useState(false);

	const isRow = direction === 'row';
	const isColumn = direction === 'column';

	const isTableMenuExpansionTracked =
		isExperimentEnabled('platform_editor_table_menu_updates') &&
		isExperimentEnabled('platform_editor_table_menu_fixes') &&
		!isBoundedMenu;
	// Without an api the hook doesn't subscribe, so handles skip table state updates when untracked.
	const { activeTableMenuType } = useSharedPluginStateWithSelector(
		isTableMenuExpansionTracked ? api : undefined,
		['table'],
		(states) => ({
			activeTableMenuType: (states.tableState as TableSharedStateInternal | undefined)
				?.activeTableMenu?.type,
		}),
	);
	const isTableMenuOpen = isDragMenuTarget && activeTableMenuType === direction;

	const hasMergedCells = useMemo(() => {
		const table = findTable(selection);
		if (!table) {
			return false;
		}

		const map = TableMap.get(table?.node);

		if (!map.hasMergedCells() || indexes.length < 1) {
			return false;
		}

		const { mapByColumn, mapByRow } = map;

		// this handle when hover to first column or row which has merged cells.
		if (
			hoveredCell &&
			hoveredCell.rowIndex !== undefined &&
			hoveredCell.colIndex !== undefined &&
			selection instanceof TextSelection
		) {
			const { rowIndex, colIndex } = hoveredCell;

			// @ts-expect-error TS2345: indexed values may be undefined with noUncheckedIndexedAccess.
			const mergedPositionInRow = findDuplicatePosition(mapByRow[rowIndex]);
			// @ts-expect-error TS2345: indexed values may be undefined with noUncheckedIndexedAccess.
			const mergedPositionInCol = findDuplicatePosition(mapByColumn[colIndex]);

			const hasMergedCellsInFirstRowOrColumn =
				direction === 'column'
					? // @ts-expect-error TS2345, TS2532: indexed values may be undefined with noUncheckedIndexedAccess.
						mergedPositionInRow.includes(mapByRow[0][colIndex])
					: // @ts-expect-error TS2345, TS2532: indexed values may be undefined with noUncheckedIndexedAccess.
						mergedPositionInCol.includes(mapByColumn[0][rowIndex]);

			const isHoveredOnFirstRowOrColumn =
				direction === 'column'
					? hoveredCell.rowIndex === 0 && hasMergedCellsInFirstRowOrColumn
					: hoveredCell.colIndex === 0 && hasMergedCellsInFirstRowOrColumn;

			if (isHoveredOnFirstRowOrColumn) {
				const mergedSizes =
					direction === 'column'
						? // @ts-expect-error TS2532: indexed values may be undefined with noUncheckedIndexedAccess.
							mapByRow[0].filter((el: number) => el === mapByRow[0][colIndex]).length
						: // @ts-expect-error TS2532: indexed values may be undefined with noUncheckedIndexedAccess.
							mapByColumn[0].filter((el: number) => el === mapByColumn[0][rowIndex]).length;

				const mergedSelection = hasMergedCellsInSelection(
					direction === 'column'
						? [colIndex, colIndex + mergedSizes - 1]
						: [rowIndex, rowIndex + mergedSizes - 1],
					direction,
				)(selection);

				return mergedSelection;
			}
		}

		return hasMergedCellsInSelection(indexes, direction)(selection);
	}, [indexes, selection, direction, hoveredCell]);

	const handleIconProps = {
		forceDefaultHandle,
		isHandleHovered: isHovered,
		hasMergedCells,
	};

	// What a drag reads when it starts. Kept in a ref so that the handle registers once: registering
	// again removes and re-adds the `draggable` attribute.
	const dragArgsRef = useRef({ hasMergedCells, tableLocalId, direction, indexes });
	useEffect(() => {
		dragArgsRef.current = { hasMergedCells, tableLocalId, direction, indexes };
	});

	useEffect(() => {
		if (!isExperimentEnabled('platform_editor_inp_fixes')) {
			return;
		}
		const dragHandleDivRefCurrent = dragHandleDivRef.current;
		if (!dragHandleDivRefCurrent) {
			return;
		}
		const browser = getBrowserInfo();

		return draggable({
			element: dragHandleDivRefCurrent,
			canDrag: () => !dragArgsRef.current.hasMergedCells,
			getInitialData() {
				const { tableLocalId, direction, indexes } = dragArgsRef.current;
				return {
					localId: tableLocalId,
					type: `table-${direction}`,
					indexes,
				};
			},
			onGenerateDragPreview: ({ nativeSetDragImage }) => {
				setCustomNativeDragPreview({
					getOffset: ({ container }) => {
						const rect = container.getBoundingClientRect();
						if (browser.safari) {
							// Safari composites on-screen text into the snapshot, so the container goes off-screen,
							// by less than its width or no preview is generated. See ED-21442.
							container.style.left = `-${rect.width - 0.0001}px`;
						}
						return dragArgsRef.current.direction === 'row'
							? { x: 12, y: rect.height / 2 }
							: { x: rect.width / 2 + 4, y: 12 };
					},
					render: function render({ container }) {
						setPreviewContainer(container);
						return () => setPreviewContainer(null);
					},
					nativeSetDragImage,
				});
			},
		});
	}, []);

	useEffect(() => {
		if (isExperimentEnabled('platform_editor_inp_fixes')) {
			return;
		}
		const dragHandleDivRefCurrent = dragHandleDivRef.current;
		const browser = getBrowserInfo();

		if (dragHandleDivRefCurrent) {
			return draggable({
				element: dragHandleDivRefCurrent,
				canDrag: () => {
					return !hasMergedCells;
				},
				getInitialData() {
					return {
						localId: tableLocalId,
						type: `table-${direction}`,
						indexes,
					};
				},
				onGenerateDragPreview: ({ nativeSetDragImage }) => {
					setCustomNativeDragPreview({
						getOffset: ({ container }) => {
							const rect = container.getBoundingClientRect();
							if (browser.safari) {
								// See: https://product-fabric.atlassian.net/browse/ED-21442
								// We need to ensure that the preview is not overlaying screen content when the snapshot is taken, otherwise
								// safari will composite the screen text elements into the bitmap snapshot. The container is a wrapper which is already
								// positioned fixed at top/left 0.
								// IMPORTANT: we must not exceed more then the width of the container off-screen otherwise not preview will
								// be generated.
								container.style.left = `-${rect.width - 0.0001}px`;
							}
							if (isRow) {
								return { x: 12, y: rect.height / 2 };
							} else {
								return { x: rect.width / 2 + 4, y: 12 };
							}
						},
						render: function render({ container }) {
							setPreviewContainer(container);
							return () => setPreviewContainer(null);
						},
						nativeSetDragImage,
					});
				},
			});
		}
	}, [tableLocalId, direction, indexes, isRow, editorView.state.selection, hasMergedCells]);

	// Returns focus to the editor so copying table selections still works. We cannot call
	// preventDefault on mousedown for this, as that cancels native dragstart events.
	// `pressedButton` is the button that received the mouseup, captured synchronously by the caller
	// because `event.currentTarget` is cleared once the event has been dispatched.
	const returnFocusToEditor = useCallback(
		(pressedButton: HTMLElement) => {
			// This component checks the experiment on mouseup (not in render), so only users who click a
			// handle are exposed by it.
			if (!isExperimentEnabled('platform_editor_table_inp')) {
				editorView.focus();
				return;
			}
			// Already focused: nothing to restore, so skip the focus flip and its style recalculation.
			if (editorView.hasFocus()) {
				return;
			}
			// Defer until after the next paint (rAF runs before it, the timeout after it) so the focused
			// class is not flipped back inside the frame that INP measures. Only refocus if focus is still
			// on the body or on the button that was pressed, so we do not steal focus from the menu the
			// click opened or from another handle or editor the user has moved on to. Repeated clicks are
			// safe: once the first callback has refocused, the later ones see the editor focused and do
			// nothing.
			requestAnimationFrame(() => {
				setTimeout(() => {
					if (editorView.isDestroyed || editorView.hasFocus()) {
						return;
					}
					const { activeElement } = document;
					const isFocusParked =
						!activeElement ||
						activeElement === document.body ||
						pressedButton.contains(activeElement);
					if (isFocusParked) {
						editorView.focus();
					}
				}, 0);
			});
		},
		[editorView],
	);

	const showDragMenuAnchorId = isRow ? 'drag-handle-button-row' : 'drag-handle-button-column';
	const browser = getBrowserInfo();

	// Clicking the drag handle's clickable zone is a plain row/column selection (not the menu
	// trigger), so the selection toolbar should appear. The floating menu defers closing for clicks
	// inside the drag controls, so we close it here and reset the user intent to 'default' (in the
	// same transaction) so the toolbar is shown.
	const closeActiveDragMenuAndShowToolbar = useCallback(() => {
		if (!api) {
			return;
		}
		const activeTableMenu = (
			api.table?.sharedState.currentState() as TableSharedStateInternal | undefined
		)?.activeTableMenu;
		const isActiveTableMenuOpen =
			activeTableMenu?.type === 'row' || activeTableMenu?.type === 'column';
		if (!isActiveTableMenuOpen) {
			return;
		}
		api.core?.actions.execute(({ tr }) => {
			closeActiveTableMenu(api, { skipUserIntent: true })({ tr });
			api.userIntent?.commands.setCurrentUserIntent('default')({ tr });
			return tr;
		});
	}, [api]);

	const keepActiveDragMenuOrHideToolbar = useCallback(() => {
		if (!api) {
			return;
		}
		const activeTableMenu = (
			api.table?.sharedState.currentState() as TableSharedStateInternal | undefined
		)?.activeTableMenu;
		const isActiveTableMenuOpen =
			activeTableMenu?.type === 'row' || activeTableMenu?.type === 'column';
		api.core?.actions.execute(({ tr }) => {
			api.userIntent?.commands.setCurrentUserIntent(
				isActiveTableMenuOpen ? 'tableDragMenuPopupOpen' : 'dragHandleSelected',
			)({ tr });
			return tr;
		});
	}, [api]);

	const handleMouseUp: MouseEventHandler<HTMLButtonElement> = (event) => {
		// Keep copy/paste working without cancelling mousedown, which would prevent dragging.
		returnFocusToEditor(event.currentTarget);
		if (event.shiftKey) {
			keepActiveDragMenuOrHideToolbar();
		} else if (!isBoundedMenu) {
			toggleDragMenu?.('mouse', event, isRegisteredMenu ? indexes[0] : undefined);
		}
	};

	const handleClick: MouseEventHandler<HTMLButtonElement> = (event) => {
		// Select before opening. A lost click after mouseup must not leave a menu without a selection.
		onClick?.(event);
		if (isBoundedMenu && !event.shiftKey) {
			// Assistive technology can activate a button without a pointer or key event.
			toggleDragMenu?.(event.detail === 0 ? 'keyboard' : 'mouse', event, indexes[0]);
		}
	};

	const handleKeyDown: React.KeyboardEventHandler<HTMLButtonElement> = (event) => {
		if (event.key !== 'Enter' && event.key !== ' ') {
			return;
		}
		if (isBoundedMenu) {
			// Handle the key before the editor consumes it and suppress the duplicate click.
			event.preventDefault();
		}
		toggleDragMenu?.('keyboard', undefined, isRegisteredMenu ? indexes[0] : undefined);
	};

	return (
		<>
			<button
				type="button"
				// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- Ignored via go/DSP-18766
				className={ClassName.DRAG_HANDLE_BUTTON_CLICKABLE_ZONE}
				data-testid="table-drag-handle-clickable-zone-button"
				style={{
					height: isRow
						? // eslint-disable-next-line @atlaskit/ui-styling-standard/no-imported-style-values -- Ignored via go/DSP-18766
							`calc(100% - ${dragTableInsertColumnButtonSize}px)`
						: `${token('space.200')}`, // 16px here because it's the size of drag handle button's large side
					width: isRow
						? `${token('space.200')}` // 16px here because it's the size of drag handle button's large side
						: // eslint-disable-next-line @atlaskit/ui-styling-standard/no-imported-style-values -- Ignored via go/DSP-18766
							`calc(100% - ${dragTableInsertColumnButtonSize}px)`,
					left: isRow ? `${token('space.050')}` : undefined,
					bottom: isColumn ? `${token('space.0')}` : undefined,
					alignSelf: isColumn ? 'none' : 'center',
					zIndex: isColumn ? '-1' : 'auto',
					// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop
					pointerEvents: 'auto',
				}}
				onMouseUp={(e) => {
					// should toggle menu if current drag menu open.
					returnFocusToEditor(e.currentTarget);
					if (isRegisteredMenu) {
						// New menu: close the open row/column menu (and show the selection toolbar).
						closeActiveDragMenuAndShowToolbar();
					} else if (isDragMenuOpen) {
						toggleDragMenu && toggleDragMenu('mouse', e);
					}
				}}
				onClick={onClick}
				aria-label={formatMessage(messages.dragHandleZone)}
			/>
			<button
				type="button"
				id={isDragMenuTarget ? showDragMenuAnchorId : undefined}
				// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- Ignored via go/DSP-18766
				className={classnames(ClassName.DRAG_HANDLE_BUTTON_CONTAINER, appearance, {
					[ClassName.DRAG_HANDLE_DISABLED]: hasMergedCells,
				})}
				ref={dragHandleDivRef}
				style={{
					transform: isColumn ? 'none' : 'rotate(90deg)',
					alignSelf: isColumn ? 'none' : 'center',
				}}
				data-testid="table-drag-handle-button"
				data-bounded-table-handle={isBoundedMenu ? '' : undefined}
				aria-label={formatMessage(isRow ? messages.rowDragHandle : messages.columnDragHandle)}
				aria-expanded={isTableMenuExpansionTracked ? isTableMenuOpen : isExpanded}
				aria-haspopup="menu"
				onMouseOver={(e) => {
					setIsHovered(true);
					onMouseOver && onMouseOver(e);
				}}
				onMouseOut={(e) => {
					setIsHovered(false);
					onMouseOut && onMouseOut(e);
				}}
				onFocus={(e) => {
					hasFocusRef.current = true;
					onFocus?.(e);
				}}
				onBlur={(e) => {
					hasFocusRef.current = false;
					onBlur?.(e);
					releaseSuppressedEditorBlur(editorView, e.nativeEvent);
				}}
				onMouseUp={handleMouseUp}
				onClick={handleClick}
				onKeyDown={handleKeyDown}
			>
				{appearance !== 'placeholder' ? (
					//  cannot block pointer events in Firefox as it breaks Dragging functionality
					browser.gecko ? (
						// Ignored via go/ees005
						// eslint-disable-next-line react/jsx-props-no-spreading
						<HandleIconComponent {...handleIconProps} />
					) : (
						// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
						<span style={{ pointerEvents: 'none' }}>
							<HandleIconComponent
								// Ignored via go/ees005
								// eslint-disable-next-line react/jsx-props-no-spreading
								{...handleIconProps}
							/>
						</span>
					)
				) : null}
			</button>
			{previewContainer &&
				previewWidth !== undefined &&
				previewHeight !== undefined &&
				ReactDOM.createPortal(
					<DragPreview direction={direction} width={previewWidth} height={previewHeight} />,
					previewContainer,
				)}
		</>
	);
};

// eslint-disable-next-line @typescript-eslint/no-restricted-types
export const DragHandle: React.FC<WithIntlProps<DragHandleProps & WrappedComponentProps>> & {
	WrappedComponent: React.ComponentType<DragHandleProps & WrappedComponentProps>;
} = injectIntl(DragHandleComponent);
