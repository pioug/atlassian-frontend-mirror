import React, { useCallback, useContext, useRef } from 'react';

import { DropdownMenu } from '@atlaskit/dropdown-menu/dropdown-menu';
import Popup from '@atlaskit/editor-common/Popup';
import type { Position as PopupPosition } from '@atlaskit/editor-common/Popup/utils';
import { OutsideClickTargetRefContext } from '@atlaskit/editor-common/ui-react';
import withReactEditorViewOuterListeners from '@atlaskit/editor-common/ui-react/with-react-editor-view-outer-listeners';
import { UserIntentPopupWrapper } from '@atlaskit/editor-common/UserIntentPopupWrapper';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';
import { toolbarMenuElements } from '@atlaskit/editor-toolbar/toolbar-menu-elements';

import { closeActiveTableMenu, setFocusToCellMenu } from '../../pm-plugins/commands';
import { getPluginState } from '../../pm-plugins/plugin-factory';
import {
	TableCssClassName as ClassName,
	type PluginInjectionAPI,
	type TableSharedStateInternal,
} from '../../types';
import { tablePopupMenuFitHeight } from '../consts';
import type { CellMenuTrigger } from '../FloatingContextualButton';
import { CELL_MENU } from '../TableMenu/cell/keys';
import { TABLE_MENU_WIDTH } from '../TableMenu/shared/consts';
import { TableMenu } from '../TableMenu/shared/TableMenu';

const PopupWithListeners = withReactEditorViewOuterListeners(Popup);

const CELL_MENU_TRIGGER_SELECTOR = `.${ClassName.CONTEXTUAL_MENU_BUTTON}`;
const CELL_MENU_TRIGGER_CLEARANCE = [6, 0];

type CellMenuPopupProps = {
	api: PluginInjectionAPI | undefined | null;
	boundariesElement?: HTMLElement;
	editorView: EditorView;
	isOpen: boolean;
	menuTrigger?: CellMenuTrigger;
	mountPoint?: HTMLElement;
	scrollableElement?: HTMLElement;
	target: HTMLElement;
	zIndex: number;
};

export const CellMenuPopup = ({
	api,
	boundariesElement,
	editorView,
	isOpen,
	menuTrigger,
	mountPoint,
	scrollableElement,
	target,
	zIndex,
}: CellMenuPopupProps): React.JSX.Element => {
	const popupContentRef = useRef<HTMLDivElement | null>(null);
	const setOutsideClickTargetRef = useContext(OutsideClickTargetRefContext);
	const handlePopupRef = useCallback(
		(el: HTMLDivElement | null) => {
			popupContentRef.current = el;
			setOutsideClickTargetRef?.(el);
		},
		[setOutsideClickTargetRef],
	);
	const closeCellMenu = useCallback(() => {
		const { isCellMenuOpenByKeyboard } = getPluginState(editorView.state);
		api?.core.actions.execute(closeActiveTableMenu(api));

		if (isCellMenuOpenByKeyboard) {
			setFocusToCellMenu(false)(editorView.state, editorView.dispatch);
		}
	}, [api, editorView]);

	const isEventInsideCellMenu = useCallback((event: Event): boolean => {
		const target = event.target;
		if (!(target instanceof Node)) {
			return false;
		}

		if (popupContentRef.current?.contains(target)) {
			return true;
		}

		return (
			target instanceof Element &&
			Boolean(
				toolbarMenuElements.contains(target, 'submenu') ||
				target.closest(CELL_MENU_TRIGGER_SELECTOR),
			)
		);
	}, []);

	const horizontalPlacementRef = useRef<string | undefined>(undefined);
	const handlePlacementChanged = useCallback(([, horizontalPlacement]: [string, string]) => {
		horizontalPlacementRef.current = horizontalPlacement;
	}, []);

	const handlePositionCalculated = useCallback(
		(position: PopupPosition): PopupPosition => {
			if (horizontalPlacementRef.current !== 'left' || position.left === undefined) {
				return position;
			}

			return {
				...position,
				left: position.left + target.getBoundingClientRect().width,
			};
		},
		[target],
	);
	const handleCellMenuClickOutside = useCallback(
		(event: MouseEvent) => {
			if (isEventInsideCellMenu(event)) {
				return;
			}

			// Another table menu (e.g. a row/column drag menu) may have just been opened by this same
			// click. Its React handler runs before this document listener, so the active menu is no
			// longer 'cell' — don't clobber the newly opened menu back to 'none'.
			const activeTableMenu = (
				api?.table?.sharedState.currentState() as TableSharedStateInternal | undefined
			)?.activeTableMenu;
			if (activeTableMenu?.type !== 'cell') {
				return;
			}

			closeCellMenu();
		},
		[api, closeCellMenu, isEventInsideCellMenu],
	);
	if (menuTrigger) {
		return (
			<DropdownMenu
				trigger={menuTrigger.trigger}
				isOpen={isOpen}
				onOpenChange={menuTrigger.onOpenChange}
				placement="right-start"
				zIndex={zIndex}
				autoFocus={getPluginState(editorView.state).isCellMenuOpenByKeyboard}
				testId="table-cell-contextual-menu"
			>
				<UserIntentPopupWrapper api={api} userIntent="tableContextualMenuPopupOpen">
					<TableMenu api={api} editorView={editorView} surface={CELL_MENU} shouldUseDropdownMenu />
				</UserIntentPopupWrapper>
			</DropdownMenu>
		);
	}

	return (
		<PopupWithListeners
			alignX="end"
			alignY="start"
			target={target}
			mountTo={mountPoint}
			boundariesElement={boundariesElement}
			scrollableElement={scrollableElement}
			fitHeight={tablePopupMenuFitHeight}
			fitWidth={TABLE_MENU_WIDTH}
			zIndex={zIndex}
			forcePlacement={true}
			preventOverflow={true}
			onPlacementChanged={handlePlacementChanged}
			onPositionCalculated={handlePositionCalculated}
			offset={CELL_MENU_TRIGGER_CLEARANCE}
			stick={true}
			handleClickOutside={handleCellMenuClickOutside}
			handleEscapeKeydown={closeCellMenu}
		>
			<div ref={handlePopupRef}>
				<UserIntentPopupWrapper api={api} userIntent="tableContextualMenuPopupOpen">
					<TableMenu api={api} editorView={editorView} surface={CELL_MENU} />
				</UserIntentPopupWrapper>
			</div>
		</PopupWithListeners>
	);
};
