/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React, { useEffect } from 'react';
import type { CSSProperties } from 'react';

// eslint-disable-next-line @atlaskit/ui-styling-standard/use-compiled -- Ignored via go/DSP-18766
import { css, jsx } from '@emotion/react';
import type { WrappedComponentProps } from 'react-intl';
import { injectIntl } from 'react-intl';

import type { OnOpenChangeArgs, CustomTriggerProps } from '@atlaskit/dropdown-menu/types';
import type { DispatchAnalyticsEvent } from '@atlaskit/editor-common/analytics/types/dispatch-analytics-event';
import { ACTION_SUBJECT } from '@atlaskit/editor-common/analytics/types/enums';
import { ErrorBoundary } from '@atlaskit/editor-common/error-boundary';
import { focusToContextMenuTrigger } from '@atlaskit/editor-common/keymaps';
import { messages } from '@atlaskit/editor-common/messages/table';
import Popup from '@atlaskit/editor-common/Popup';
import ToolbarButton from '@atlaskit/editor-common/ui-menu/ToolbarButton';
import { useSharedPluginStateWithSelector } from '@atlaskit/editor-common/useSharedPluginStateWithSelector';
import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';
import { findDomRefAtPos } from '@atlaskit/editor-prosemirror/utils';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';
import { akEditorSmallZIndex } from '@atlaskit/editor-shared-styles/constants';
import ExpandIcon from '@atlaskit/icon/core/chevron-down';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { expValEquals } from '@atlaskit/tmp-editor-statsig/exp-val-equals';

import {
	setFocusToCellMenu,
	toggleActiveTableMenu,
	toggleContextualMenu,
} from '../../pm-plugins/commands';
import { getPluginState } from '../../pm-plugins/plugin-factory';
import type { RowStickyState } from '../../pm-plugins/sticky-headers/types';
import { isNativeStickySupported } from '../../pm-plugins/utils/sticky-header';
import {
	TableCssClassName as ClassName,
	type PluginInjectionAPI,
	type TableSharedStateInternal,
} from '../../types';
import { getTableZIndexes } from '../sticky-header-z-index';
// Ignored via go/ees005
// eslint-disable-next-line import/no-named-as-default
import FixedButton from './FixedButton';
import { tableFloatingCellButtonSelectedStyles, tableFloatingCellButtonStyles } from './styles';
import { useCellLayoutVersion } from './useCellLayoutVersion';
export type CellMenuTrigger = {
	onOpenChange: (args: OnOpenChangeArgs) => void;
	trigger: (props?: CustomTriggerProps<HTMLElement>) => React.JSX.Element;
};

export interface Props {
	api?: PluginInjectionAPI | null;
	boundariesElement?: HTMLElement;
	dispatchAnalyticsEvent?: DispatchAnalyticsEvent;
	editorView: EditorView;
	isCellMenuOpenByKeyboard?: boolean;
	isContextualMenuOpen?: boolean;
	isNumberColumnEnabled?: boolean;
	mountPoint?: HTMLElement;
	renderMenu?: (trigger: CellMenuTrigger) => React.JSX.Element | null;
	scrollableElement?: HTMLElement;
	stickyHeader?: RowStickyState;
	tableNode?: PMNode;
	tableWrapper?: HTMLElement;
	targetCellPosition: number;
}

const BUTTON_OFFSET = 3;
const CONTEXTUAL_MENU_BUTTON_Z_INDEX = 2;

const anchorStyles = css({
	position: 'absolute',
	positionVisibility: 'anchors-visible',
	zIndex: CONTEXTUAL_MENU_BUTTON_Z_INDEX,
});

const FloatingContextualButtonInner = React.memo((props: Props & WrappedComponentProps) => {
	const {
		api,
		editorView,
		isContextualMenuOpen,
		mountPoint,
		renderMenu,
		scrollableElement,
		stickyHeader,
		tableWrapper,
		targetCellPosition,
		isCellMenuOpenByKeyboard,
		intl: { formatMessage },
	} = props; //  : Props & WrappedComponentProps
	const { activeTableMenu } = useSharedPluginStateWithSelector(api, ['table'], (states) => ({
		activeTableMenu: (states.tableState as TableSharedStateInternal | undefined)?.activeTableMenu,
	}));
	const isCellMenuOpen = expValEquals('platform_editor_table_menu_updates', 'isEnabled', true)
		? activeTableMenu?.type === 'cell'
		: isContextualMenuOpen;

	const toggleMenu = (openedBy: 'mouse' | 'keyboard' = 'mouse') => {
		const { state, dispatch } = editorView;

		if (expValEquals('platform_editor_table_menu_updates', 'isEnabled', true)) {
			if (!api) {
				return;
			}

			const { activeTableMenu: currentActiveTableMenu } = getPluginState(state);
			api.core.actions.execute(({ tr }) => {
				toggleActiveTableMenu({ type: 'cell', openedBy }, currentActiveTableMenu, api)({ tr });
				return tr;
			});

			return;
		}

		// Clicking outside the dropdown handles toggling the menu closed
		// (otherwise these two toggles combat each other).
		// In the event a user clicks the chevron button again
		// That will count as clicking outside the dropdown and
		// will be toggled appropriately
		if (renderMenu || !isContextualMenuOpen) {
			toggleContextualMenu()(state, dispatch);
		}
	};

	const domAtPos = editorView.domAtPos.bind(editorView);
	const targetCellRef: Node | undefined = findDomRefAtPos(targetCellPosition, domAtPos);
	// Re-renders this component when the cell may have moved, so both FixedButton and Popup
	// reposition: Popup recalculates its position whenever it receives new props.
	const cellLayoutVersion = useCellLayoutVersion(targetCellRef);

	useEffect(() => {
		if (isCellMenuOpenByKeyboard && !isCellMenuOpen) {
			const { state, dispatch } = editorView;
			// open the menu when the keyboard shortcut is pressed
			if (expValEquals('platform_editor_table_menu_updates', 'isEnabled', true)) {
				if (!api) {
					return;
				}

				const { activeTableMenu: currentActiveTableMenu } = getPluginState(state);
				api.core.actions.execute(({ tr }) => {
					toggleActiveTableMenu(
						{ type: 'cell', openedBy: 'keyboard' },
						currentActiveTableMenu,
						api,
					)({ tr });
					return tr;
				});
				return;
			}
			toggleContextualMenu()(state, dispatch);
		}
	}, [isCellMenuOpenByKeyboard, isCellMenuOpen, editorView, api]);

	if (!targetCellRef || !(targetCellRef instanceof HTMLElement)) {
		return null;
	}

	const labelCellOptions = formatMessage(messages.cellOptions);

	const renderButton = (triggerProps?: CustomTriggerProps<HTMLElement>) => (
		<div
			css={[
				// eslint-disable-next-line @atlaskit/ui-styling-standard/no-imported-style-values, @atlaskit/design-system/consistent-css-prop-usage -- Ignored via go/DSP-18766
				tableFloatingCellButtonStyles(),
				// eslint-disable-next-line @atlaskit/ui-styling-standard/no-imported-style-values, @atlaskit/design-system/consistent-css-prop-usage -- Ignored via go/DSP-18766
				isCellMenuOpen && tableFloatingCellButtonSelectedStyles(),
			]}
		>
			<ToolbarButton
				// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- Ignored via go/DSP-18766
				className={ClassName.CONTEXTUAL_MENU_BUTTON}
				selected={isCellMenuOpen}
				title={labelCellOptions}
				keymap={focusToContextMenuTrigger}
				ref={triggerProps?.triggerRef}
				aria-haspopup={triggerProps?.['aria-haspopup']}
				onFocus={triggerProps?.onFocus}
				onBlur={triggerProps?.onBlur}
				// eslint-disable-next-line @atlassian/perf-linting/no-unstable-inline-props -- Delegate activation to the dropdown when present
				onClick={(event) => {
					if (triggerProps) {
						triggerProps.onClick?.(event);
					} else {
						toggleMenu();
					}
				}}
				iconBefore={<ExpandIcon label="" color="currentColor" size="small" />}
				aria-label={labelCellOptions}
				aria-expanded={isCellMenuOpen}
				// Stable anchor used by the Post Office changeboarding spotlight
				// (cc-editor-table-cell-menu-changes) to target the cell options button.
				testId={
					expValEquals('platform_editor_table_menu_updates', 'isEnabled', true)
						? 'pm-table-contextual-menu-button'
						: undefined
				}
			/>
		</div>
	);

	const handleOpenChange = ({ isOpen, event }: OnOpenChangeArgs) => {
		const tableState = getPluginState(editorView.state);
		const isCurrentlyOpen = expValEquals('platform_editor_table_menu_updates', 'isEnabled', true)
			? tableState.activeTableMenu?.type === 'cell'
			: tableState.isContextualMenuOpen;
		if (isOpen === Boolean(isCurrentlyOpen)) {
			return;
		}

		const isKeyboardEvent =
			event?.type === 'keydown' ||
			(event?.type === 'click' && 'detail' in event && event.detail === 0);
		toggleMenu(isKeyboardEvent ? 'keyboard' : 'mouse');
		if (!isOpen && tableState.isCellMenuOpenByKeyboard) {
			setFocusToCellMenu(false)(editorView.state, editorView.dispatch);
			if (isKeyboardEvent) {
				editorView.focus();
			}
		}
	};

	const renderPositionedButton = (triggerProps?: CustomTriggerProps<HTMLElement>) => {
		const button = renderButton(triggerProps);

		const parentSticky =
			targetCellRef.parentElement && targetCellRef.parentElement.className.indexOf('sticky') > -1;

		const parentStickyNative =
			targetCellRef.parentElement &&
			tableWrapper?.classList.contains(ClassName.TABLE_NODE_WRAPPER_NO_OVERFLOW);

		if (parentStickyNative && targetCellRef.nodeName === 'TH' && isNativeStickySupported()) {
			/* We need to default to checking the anchor style because there may be a conflict with the block controls
		 plugin not using the data attribute value and setting the `anchor-name` style property independently of the data attribute.
		 */
			let rowAnchorName: string | undefined =
				targetCellRef.parentElement?.style.getPropertyValue('anchor-name');
			let colAnchorName: string | undefined = targetCellRef.style.getPropertyValue('anchor-name');

			if (rowAnchorName === '') {
				rowAnchorName = targetCellRef.parentElement?.dataset.nodeAnchor;
			}
			if (colAnchorName === '') {
				colAnchorName = targetCellRef?.dataset.nodeAnchor;
			}

			if (rowAnchorName && colAnchorName) {
				return (
					<div
						css={anchorStyles}
						style={
							{
								// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop
								top: `calc(${BUTTON_OFFSET}px + anchor(${rowAnchorName} top))`,
								right: `calc(${BUTTON_OFFSET}px + anchor(${colAnchorName} right))`,
								// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop
								positionAnchor: colAnchorName,
								// The native sticky header row paints above the default z-index, hiding the button.
								// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop, @atlaskit/ui-styling-standard/no-imported-style-values -- z-index depends on runtime experiments
								zIndex: getTableZIndexes().headerButton,
							} as CSSProperties
						} // need to do this because CSSProperties doesn't have positionAnchor property even though it's a valid CSS property
						data-testid="table-cell-options-anchor-wrapper"
					>
						{button}
					</div>
				);
			}
		}

		if (stickyHeader && parentSticky && tableWrapper) {
			return (
				<FixedButton
					cellLayoutVersion={cellLayoutVersion}
					offset={BUTTON_OFFSET}
					stickyHeader={stickyHeader}
					tableWrapper={tableWrapper}
					targetCellPosition={targetCellPosition}
					targetCellRef={targetCellRef}
					mountTo={tableWrapper}
					isContextualMenuOpen={isCellMenuOpen}
				>
					{button}
				</FixedButton>
			);
		}

		return (
			<Popup
				alignX="right"
				alignY="start"
				target={targetCellRef}
				mountTo={tableWrapper || mountPoint}
				boundariesElement={targetCellRef}
				scrollableElement={scrollableElement}
				// eslint-disable-next-line @atlassian/perf-linting/no-unstable-inline-props -- Ignored via go/ees017 (to be fixed)
				offset={[BUTTON_OFFSET, -BUTTON_OFFSET]}
				forcePlacement
				allowOutOfBounds
				// Popper would otherwise measure the button before the editor popup sets its position.
				renderChildrenWhenPositioned={Boolean(renderMenu) && !fg('platform-dst-top-layer')}
				zIndex={akEditorSmallZIndex}
			>
				{button}
			</Popup>
		);
	};

	// Keep the menu outside ProseMirror's DOM so the editor does not consume its key events.
	return renderMenu
		? renderMenu({ trigger: renderPositionedButton, onOpenChange: handleOpenChange })
		: renderPositionedButton();
});

const FloatingContextualButtonWithIntl = injectIntl(FloatingContextualButtonInner);

/** Renders the floating cell options within the editor error boundary. */
function FloatingContextualButton(props: Props): JSX.Element {
	return (
		<ErrorBoundary
			component={ACTION_SUBJECT.FLOATING_CONTEXTUAL_BUTTON}
			dispatchAnalyticsEvent={props.dispatchAnalyticsEvent}
			fallbackComponent={null}
		>
			<FloatingContextualButtonWithIntl
				// Ignored via go/ees005
				// eslint-disable-next-line react/jsx-props-no-spreading
				{...props}
			/>
		</ErrorBoundary>
	);
}

export default FloatingContextualButton;
