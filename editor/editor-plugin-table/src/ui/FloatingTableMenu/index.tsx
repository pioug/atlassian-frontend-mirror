import React, { useCallback, useContext, useMemo, useRef } from 'react';

import {
	EditorPopup,
	type EditorPopupCloseReason,
	type EditorPopupProps,
} from '@atlaskit/editor-common/editor-popup';
import { isEditorPopupEnabled } from '@atlaskit/editor-common/editor-popup/is-enabled';
import Popup from '@atlaskit/editor-common/TopLayerPopup';
import { OutsideClickTargetRefContext } from '@atlaskit/editor-common/ui-react';
import withReactEditorViewOuterListeners from '@atlaskit/editor-common/ui-react/with-react-editor-view-outer-listeners';
import { useSharedPluginStateWithSelector } from '@atlaskit/editor-common/useSharedPluginStateWithSelector';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';
import {
	akEditorFloatingDialogZIndex,
	akEditorFloatingOverlapPanelZIndex,
} from '@atlaskit/editor-shared-styles/constants';
import { CellSelection } from '@atlaskit/editor-tables/cell-selection';
import { isTableSelected } from '@atlaskit/editor-tables/utils';
import { ToolbarKeyboardNavigationProvider } from '@atlaskit/editor-toolbar/toolbar-keyboard-navigation-provider';
import { toolbarMenuElements } from '@atlaskit/editor-toolbar/toolbar-menu-elements';

import { closeActiveTableMenu } from '../../pm-plugins/commands';
import type { RowStickyState } from '../../pm-plugins/sticky-headers/types';
import type { ActiveTableMenu, PluginInjectionAPI, TableSharedStateInternal } from '../../types';
import { TableCssClassName as ClassName } from '../../types';
import { dragTableInsertColumnButtonSize, tablePopupMenuFitHeight } from '../consts';
import { COLUMN_MENU } from '../TableMenu/column/keys';
import { ROW_MENU } from '../TableMenu/row/keys';
import { TABLE_MENU_WIDTH } from '../TableMenu/shared/consts';
import { TableMenu } from '../TableMenu/shared/TableMenu';

const PopupWithListeners = withReactEditorViewOuterListeners(Popup);

// Defer drag-handle clicks to the drag handle's own toggle/select handlers — those own
// the open/switch/close semantics for moving between rows/columns.
const DRAG_HANDLE_CONTROLS_SELECTOR = `.${ClassName.DRAG_ROW_CONTROLS}, .${ClassName.DRAG_COLUMN_CONTROLS}`;

interface Props {
	api: PluginInjectionAPI | undefined | null;
	boundariesElement?: HTMLElement;
	editorView: EditorView;
	mountPoint?: HTMLElement;
	scrollableElement?: HTMLElement;
	stickyHeaders?: RowStickyState;
	tableWrapper?: HTMLElement;
	targetCellPosition?: number;
}

interface FloatingTableMenuFunction {
	(props: Props): React.JSX.Element | null;
	displayName: string;
}

const TABLE_MENU_OFFSET = dragTableInsertColumnButtonSize + 4;

const POPUP_OFFSET = [TABLE_MENU_OFFSET, 0];

// A typical action plus section padding. Below this, prefer the viewport over a sliver of menu.
const MINIMUM_MENU_HEIGHT = 48;
const COLUMN_OFFSET = { mainAxis: 0, crossAxis: TABLE_MENU_OFFSET };
// Keep the distance from the handle's start edge constant as the handle expands and contracts.
const getRowOffset: EditorPopupProps['offset'] = ({ anchor }) => ({
	mainAxis: TABLE_MENU_OFFSET - (anchor.right - anchor.left),
});

// ADS owns Escape for bounded menus, so nested popovers close innermost-first.
const handleBoundedEscape = () => {};
const neverFocusViaToolbarShortcut = () => false;

const findDragHandle = (editorView: EditorView, direction: 'row' | 'column') =>
	editorView.dom.querySelector<HTMLElement>(`#drag-handle-button-${direction}`);

function useTableMenuFocus() {
	const menuRef = useRef<HTMLDivElement | null>(null);
	const setOutsideClickTargetRef = useContext(OutsideClickTargetRefContext);
	const setMenuRef = useCallback(
		(element: HTMLDivElement | null) => {
			menuRef.current = element;
			setOutsideClickTargetRef?.(element);
		},
		[setOutsideClickTargetRef],
	);
	const focusFirstMenuItem = useCallback(() => {
		menuRef.current
			?.querySelector<HTMLElement>(
				'[role="menuitem"]:not([disabled]), [role="menuitemcheckbox"]:not([disabled]), [role="menuitemradio"]:not([disabled]), button:not([disabled])',
			)
			?.focus();
	}, []);
	return { menuRef, setMenuRef, focusFirstMenuItem };
}

function DragMenuContent({
	api,
	editorView,
	focusFirstMenuItem,
	handleEscape,
	menuRef,
	submenuRef,
	surface,
}: React.ComponentProps<typeof TableMenu> & {
	focusFirstMenuItem: () => void;
	handleEscape: (event: KeyboardEvent) => void;
}) {
	return (
		<ToolbarKeyboardNavigationProvider
			childComponentSelector='[role="menu"]'
			isShortcutToFocusToolbar={neverFocusViaToolbarShortcut}
			handleFocus={focusFirstMenuItem}
			handleEscape={handleEscape}
		>
			<TableMenu
				api={api}
				editorView={editorView}
				menuRef={menuRef}
				submenuRef={submenuRef}
				surface={surface}
			/>
		</ToolbarKeyboardNavigationProvider>
	);
}

/**
 * The control uses TopLayerPopup, which chooses the host based on the ADS top-layer gate.
 */
const LegacyFloatingTableMenu = ({
	api,
	boundariesElement,
	editorView,
	mountPoint,
	stickyHeaders,
	tableWrapper,
	targetCellPosition,
}: Props) => {
	const { activeTableMenu } = useSharedPluginStateWithSelector(api, ['table'], (states) => ({
		activeTableMenu: (states.tableState as TableSharedStateInternal | undefined)?.activeTableMenu,
	}));

	const isDragMenuOpen = activeTableMenu?.type === 'row' || activeTableMenu?.type === 'column';
	const dragMenuDirection = isDragMenuOpen ? activeTableMenu.type : undefined;
	const isOpenedByKeyboard = isDragMenuOpen && activeTableMenu.openedBy === 'keyboard';

	const { menuRef, setMenuRef, focusFirstMenuItem } = useTableMenuFocus();

	const returnFocusToDragHandle = useCallback(() => {
		// Match legacy DragMenu's closeMenu('handle') behaviour.
		const handleId =
			dragMenuDirection === 'row' ? '#drag-handle-button-row' : '#drag-handle-button-column';
		const handle = document.querySelector<HTMLElement>(handleId);
		handle?.focus();
	}, [dragMenuDirection]);

	// Focus the first menu item when the menu opens via keyboard (Enter/Space on
	// the drag handle). Mouse-opened menus leave focus where the user clicked.
	const setLegacyMenuRef = useCallback(
		(el: HTMLDivElement | null) => {
			setMenuRef(el);
			if (el && isOpenedByKeyboard) {
				// rAF allows the popup to finish positioning before focusing.
				requestAnimationFrame(() => {
					focusFirstMenuItem();
				});
			}
		},
		[focusFirstMenuItem, isOpenedByKeyboard, setMenuRef],
	);

	const handleEscape = useCallback(
		(event: KeyboardEvent) => {
			event.preventDefault();
			event.stopPropagation();
			api?.core.actions.execute(closeActiveTableMenu(api));
			returnFocusToDragHandle();
		},
		[api, returnFocusToDragHandle],
	);

	const handleClickOutside = useCallback(
		(event: MouseEvent) => {
			const target = event.target;
			// Ignore clicks handled by this popup, drag handles, or nested portalled
			// dropdowns so those controls can manage their own open/close behavior.
			if (
				(target instanceof Node && menuRef.current?.contains(target)) ||
				(target instanceof Element &&
					(target.closest(DRAG_HANDLE_CONTROLS_SELECTOR) ||
						toolbarMenuElements.contains(target, 'submenu')))
			) {
				return;
			}

			// Another table menu (e.g. the cell menu) may have just been opened by this same click.
			// Its React handler runs before this document listener, so the active menu is no longer a
			// row/column menu — don't clobber the newly opened menu back to 'none'.
			const currentActiveTableMenu = (
				api?.table?.sharedState.currentState() as TableSharedStateInternal | undefined
			)?.activeTableMenu;
			if (currentActiveTableMenu?.type !== 'row' && currentActiveTableMenu?.type !== 'column') {
				return;
			}

			api?.core.actions.execute(closeActiveTableMenu(api));
		},
		[api, menuRef],
	);

	if (
		!isDragMenuOpen ||
		!targetCellPosition ||
		editorView.state.doc.nodeSize <= targetCellPosition ||
		isTableSelected(editorView.state.selection)
	) {
		return null;
	}

	const inStickyMode =
		stickyHeaders?.sticky ||
		tableWrapper?.classList.contains(ClassName.TABLE_NODE_WRAPPER_NO_OVERFLOW);

	const targetHandleRef =
		dragMenuDirection === 'row'
			? document.querySelector('#drag-handle-button-row')
			: document.querySelector('#drag-handle-button-column');

	if (!targetHandleRef || !(editorView.state.selection instanceof CellSelection)) {
		return null;
	}

	return (
		<PopupWithListeners
			alignX={dragMenuDirection === 'row' ? 'right' : undefined}
			alignY={dragMenuDirection === 'row' ? 'start' : undefined}
			// Ignored via go/ees005
			// eslint-disable-next-line @atlaskit/editor/no-as-casting
			target={targetHandleRef as HTMLElement}
			mountTo={mountPoint}
			boundariesElement={boundariesElement}
			fitWidth={TABLE_MENU_WIDTH}
			fitHeight={tablePopupMenuFitHeight}
			// z-index value below is to ensure that this menu is above other floating menu
			// in table, but below floating dialogs like typeaheads, pickers, etc.
			// In sticky mode, we want to show the menu above the sticky header
			zIndex={inStickyMode ? akEditorFloatingDialogZIndex : akEditorFloatingOverlapPanelZIndex}
			forcePlacement={true}
			preventOverflow={dragMenuDirection === 'row'}
			offset={POPUP_OFFSET}
			stick={true}
			handleClickOutside={handleClickOutside}
		>
			<DragMenuContent
				api={api}
				editorView={editorView}
				focusFirstMenuItem={focusFirstMenuItem}
				handleEscape={handleEscape}
				menuRef={setLegacyMenuRef}
				surface={dragMenuDirection === 'row' ? ROW_MENU : COLUMN_MENU}
			/>
		</PopupWithListeners>
	);
};

/**
 * Row and column menu for table, positioned by the bounded EditorPopup.
 */
const BoundedFloatingTableMenu = ({
	activeTableMenu,
	anchor,
	api,
	boundariesElement,
	editorView,
	mountPoint,
	scrollableElement,
	targetCellPosition,
}: Props & {
	activeTableMenu: Extract<ActiveTableMenu, { type: 'row' | 'column' }>;
	anchor: HTMLElement;
}) => {
	const isRow = activeTableMenu.type === 'row';
	const { menuRef, setMenuRef, focusFirstMenuItem } = useTableMenuFocus();
	const submenuRef = useRef<HTMLDivElement>(null);
	const insideRefs = useMemo(() => {
		// Shift-clicking a neighbouring handle extends the selection without closing the menu.
		const controls = anchor
			.closest(`.${ClassName.TABLE_CONTAINER}`)
			?.querySelectorAll<HTMLElement>(DRAG_HANDLE_CONTROLS_SELECTOR);
		return [submenuRef, ...Array.from(controls ?? [], (current) => ({ current }))];
	}, [anchor]);

	const closeMenu = useCallback(
		({ reason }: { reason: EditorPopupCloseReason }) => {
			const current = api?.table?.sharedState.currentState() as
				| TableSharedStateInternal
				| undefined;
			// The press may have opened a different menu by the time ADS asks to close.
			if (current?.activeTableMenu !== activeTableMenu) {
				return;
			}
			// A base-layer dropdown handles Escape itself. Its portal stays mounted while open.
			if (reason === 'escape' && submenuRef.current) {
				return;
			}
			const focused = editorView.dom.ownerDocument.activeElement;
			const hadFocusInMenu =
				menuRef.current?.contains(focused) || submenuRef.current?.contains(focused);
			api?.core.actions.execute(closeActiveTableMenu(api));
			if (reason === 'escape') {
				// Closing can replace the handle, so resolve it again in the active editor.
				findDragHandle(editorView, activeTableMenu.type)?.focus();
			} else if (reason === 'anchor-hidden' && hadFocusInMenu) {
				// The handle is offscreen. Keep focus in the editor when the menu unmounts.
				editorView.focus();
			}
		},
		[activeTableMenu, api, editorView, menuRef],
	);

	if (
		!targetCellPosition ||
		editorView.state.doc.nodeSize <= targetCellPosition ||
		!(editorView.state.selection instanceof CellSelection) ||
		isTableSelected(editorView.state.selection)
	) {
		return null;
	}

	return (
		<EditorPopup
			key={`${activeTableMenu.type}-${activeTableMenu.index}`}
			additionalInsideRefs={insideRefs}
			anchor={anchor}
			boundary={boundariesElement}
			minimumHeight={MINIMUM_MENU_HEIGHT}
			mountTo={mountPoint}
			offset={isRow ? getRowOffset : COLUMN_OFFSET}
			onClose={closeMenu}
			onInitialFocus={activeTableMenu.openedBy === 'keyboard' ? focusFirstMenuItem : undefined}
			placement={isRow ? 'inline-end' : 'block-end'}
			scrollContainer={scrollableElement}
		>
			<DragMenuContent
				api={api}
				editorView={editorView}
				focusFirstMenuItem={focusFirstMenuItem}
				handleEscape={handleBoundedEscape}
				menuRef={setMenuRef}
				submenuRef={submenuRef}
				surface={isRow ? ROW_MENU : COLUMN_MENU}
			/>
		</EditorPopup>
	);
};

/**
 * Row and column menu for table.
 */
const FloatingTableMenu: FloatingTableMenuFunction = (props) => {
	const { api, editorView } = props;
	const { activeTableMenu } = useSharedPluginStateWithSelector(api, ['table'], (states) => ({
		activeTableMenu: (states.tableState as TableSharedStateInternal | undefined)?.activeTableMenu,
	}));
	if (activeTableMenu?.type === 'row' || activeTableMenu?.type === 'column') {
		const anchor = findDragHandle(editorView, activeTableMenu.type);
		if (isEditorPopupEnabled(anchor)) {
			return (
				<BoundedFloatingTableMenu
					activeTableMenu={activeTableMenu}
					anchor={anchor}
					api={api}
					boundariesElement={props.boundariesElement}
					editorView={editorView}
					mountPoint={props.mountPoint}
					scrollableElement={props.scrollableElement}
					targetCellPosition={props.targetCellPosition}
				/>
			);
		}
	}
	return (
		<LegacyFloatingTableMenu
			api={api}
			boundariesElement={props.boundariesElement}
			editorView={editorView}
			mountPoint={props.mountPoint}
			stickyHeaders={props.stickyHeaders}
			tableWrapper={props.tableWrapper}
			targetCellPosition={props.targetCellPosition}
		/>
	);
};

FloatingTableMenu.displayName = 'FloatingTableMenu';

export default FloatingTableMenu;
