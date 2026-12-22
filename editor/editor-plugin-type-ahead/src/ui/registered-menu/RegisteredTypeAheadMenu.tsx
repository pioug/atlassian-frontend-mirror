/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React, { useCallback, useMemo, useState, useSyncExternalStore } from 'react';

import { useIntl } from 'react-intl';

import { cssMap, jsx } from '@atlaskit/css';
import {
	ACTION,
	ACTION_SUBJECT,
	EVENT_TYPE,
	INPUT_METHOD,
} from '@atlaskit/editor-common/analytics/types/enums';
import { isOfflineMode } from '@atlaskit/editor-common/connectivity/isOfflineMode';
import type {
	RegisteredMenuActiveItemChangeHandler,
	RegisteredMenuInteraction,
	RegisteredMenuListRenderedHandler,
	RegisteredMenuContextValue,
	RegisteredMenuSelection,
	RegisteredMenuSelectionMeta,
} from '@atlaskit/editor-common/registered-menu';
import { RegisteredMenuContext } from '@atlaskit/editor-common/registered-menu/context';
import { useMenuPopupSizing } from '@atlaskit/editor-common/registered-menu/popup-sizing';
import { createRegisteredMenuSurfaceContext } from '@atlaskit/editor-common/registered-menu/surface-context';
import Popup from '@atlaskit/editor-common/TopLayerPopup';
import { TypeAheadAvailableNodes } from '@atlaskit/editor-common/type-ahead';
import { typeAheadListMessages } from '@atlaskit/editor-common/type-ahead/messages';
import type { ExtractInjectionAPI } from '@atlaskit/editor-common/types/next-editor-plugin';
import type { TypeAheadHandler } from '@atlaskit/editor-common/types/type-ahead';
import { useSharedPluginStateWithSelector } from '@atlaskit/editor-common/useSharedPluginStateWithSelector';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';
import { akEditorFloatingDialogZIndex } from '@atlaskit/editor-shared-styles/constants';
import type { RegisterComponent } from '@atlaskit/editor-ui-control-model/types';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { token } from '@atlaskit/tokens';

import { fireTypeAheadClosedAnalyticsEvent } from '../../pm-plugins/analytics';
import { performTypeAheadSelection } from '../../pm-plugins/commands/insert-type-ahead-item';
import type { CloseSelectionOptions } from '../../pm-plugins/constants';
import { getPluginState } from '../../pm-plugins/utils';
import type { TypeAheadPlugin } from '../../typeAheadPluginType';
import { InputQuery } from '../InputQuery';

const DEFAULT_MENU_MAX_HEIGHT = 480;
const POPUP_OFFSET: [number, number] = [0, 8];
const styles = cssMap({
	popup: {
		backgroundColor: token('elevation.surface.overlay'),
		appearance: 'none',
		border: 'none',
		boxSizing: 'border-box',
		paddingBlockStart: 0,
		paddingBlockEnd: 0,
		borderRadius: token('radius.large'),
		boxShadow: token('elevation.shadow.overlay'),
		overflow: 'hidden',
		width: '320px',
	},
});

const EMPTY_COMPONENTS: RegisterComponent[] = [];
const subscribeToNothing = () => () => {};
const noOp = () => {};
type Props = {
	anchorElement: HTMLElement;
	api: ExtractInjectionAPI<TypeAheadPlugin> | undefined;
	cancel: (params: {
		addPrefixTrigger: boolean;
		forceFocusOnEditor: boolean;
		setSelectionAt: CloseSelectionOptions;
		text: string;
	}) => void;
	editorView: EditorView;
	forceFocus: boolean;
	maxHeight?: number;
	onClose: () => void;
	onUndoRedo?: (inputType: 'historyUndo' | 'historyRedo') => boolean;
	popupsBoundariesElement?: HTMLElement;
	popupsMountPoint?: HTMLElement;
	popupsScrollableElement?: HTMLElement;
	query: string;
	registeredMenuKey: string;
	reopenQuery?: string;
	setQuery: (query: string) => void;
	triggerHandler: TypeAheadHandler;
};

export const RegisteredTypeAheadMenu = (props: Props): React.JSX.Element => {
	const { api, registeredMenuKey, query, editorView, onClose, triggerHandler, popupsMountPoint } =
		props;
	const rootComponent = useMemo(
		() => ({ key: registeredMenuKey, type: 'menu' as const }),
		[registeredMenuKey],
	);
	const [menuInteraction, setMenuInteraction] = useState<RegisteredMenuInteraction>();
	const registerInteraction = useCallback((interaction: RegisteredMenuInteraction) => {
		setMenuInteraction(interaction);
		return () => setMenuInteraction((current) => (current === interaction ? undefined : current));
	}, []);
	const maxHeight = useMenuPopupSizing({
		target: props.anchorElement,
		boundariesElement: props.popupsBoundariesElement,
		scrollableElement: props.popupsScrollableElement,
		maxHeight: props.maxHeight ?? DEFAULT_MENU_MAX_HEIGHT,
		offset: POPUP_OFFSET[1],
	});
	const cancelMenu = useCallback(
		(params: Parameters<Props['cancel']>[0]) => {
			menuInteraction?.onClose?.();
			props.cancel(params);
		},
		[menuInteraction, props.cancel],
	);
	const [menuOpenId] = useState(() => Symbol('type-ahead-menu-open'));
	const { formatMessage } = useIntl();
	const [previewTitle, setPreviewTitle] = useState<string>();
	const isSlashPlaceholderEnabled =
		triggerHandler.id === TypeAheadAvailableNodes.QUICK_INSERT &&
		isExperimentEnabled('platform_editor_slash_command_placeholder');
	const surfaceContext = useMemo(
		() =>
			createRegisteredMenuSurfaceContext({
				menuOpenId,
				surface: 'typeahead',
				setPreviewTitle: isSlashPlaceholderEnabled ? setPreviewTitle : undefined,
			}),
		[isSlashPlaceholderEnabled, menuOpenId],
	);
	const getComponents = useCallback(() => {
		const components = api?.uiControlRegistry?.actions.getComponents(rootComponent.key);
		return components?.length ? components : EMPTY_COMPONENTS;
	}, [api, rootComponent.key]);
	const components = useSyncExternalStore(
		api?.uiControlRegistry?.actions.subscribe ?? subscribeToNothing,
		getComponents,
		getComponents,
	);
	const root = useMemo(
		() =>
			components.find(
				({ key, type, parents }) =>
					key === rootComponent.key && type === rootComponent.type && !parents?.length,
			),
		[components, rootComponent],
	);
	const Root = root?.isHidden?.({ surfaceContext }) ? undefined : root?.component;
	// Interaction updates should not recreate the registered component's own props.
	const menu = useMemo(() => Root && <Root>{null}</Root>, [Root]);
	const { isOffline } = useSharedPluginStateWithSelector(
		api,
		['connectivity'],
		({ connectivityState }) => ({
			isOffline: isOfflineMode(connectivityState?.mode),
		}),
	);
	const select = useCallback(
		(selectItem: RegisteredMenuSelection, meta: RegisteredMenuSelectionMeta) => {
			// Fire before closing: the queued selection clears the plugin state that holds the
			// invocation method.
			if (fg('platform_editor_slash_command_analytics')) {
				fireTypeAheadClosedAnalyticsEvent(
					api,
					meta.isViewMore ? ACTION.VIEW_MORE : ACTION.INSERTED,
					!!query,
					meta.inputMethod === 'keyboard' ? INPUT_METHOD.KEYBOARD : INPUT_METHOD.MOUSE,
					getPluginState(editorView.state)?.inputMethod,
				);
			}
			// View more opens a dialog whose search input takes focus on mount.
			const skipEditorFocus =
				meta.isViewMore &&
				triggerHandler.id === TypeAheadAvailableNodes.QUICK_INSERT &&
				isExperimentEnabled('platform_editor_table_inp');
			onClose();
			queueMicrotask(() =>
				performTypeAheadSelection(editorView)({
					handler: triggerHandler,
					query,
					restoreFocus: !skipEditorFocus,
					selectItem,
				}),
			);
		},
		[api, editorView, onClose, query, triggerHandler],
	);
	// In browse mode (no query) `items` counts every navigable row, including Recommended copies and
	// "View more" rows. `viewed` reports only highlights the user makes by keyboard, pointer or
	// focus, not the first item highlighted on open or after a query change.
	const fireAnalyticsEvent = api?.analytics?.actions.fireAnalyticsEvent;
	const onListRendered = useCallback<RegisteredMenuListRenderedHandler>(
		({ itemCount, time }) =>
			fireAnalyticsEvent?.({
				action: ACTION.RENDERED,
				actionSubject: ACTION_SUBJECT.TYPEAHEAD,
				actionSubjectId: triggerHandler.id || 'not_set',
				eventType: EVENT_TYPE.OPERATIONAL,
				attributes: { time, items: itemCount, initial: query === '' },
			}),
		[fireAnalyticsEvent, query, triggerHandler.id],
	);
	const onActiveItemChange = useCallback<RegisteredMenuActiveItemChangeHandler>(
		({ index, itemCount }) =>
			fireAnalyticsEvent?.({
				action: ACTION.VIEWED,
				actionSubject: ACTION_SUBJECT.TYPEAHEAD_ITEM,
				eventType: EVENT_TYPE.OPERATIONAL,
				attributes: { index, items: itemCount, typeAheadId: triggerHandler.id },
			}),
		[fireAnalyticsEvent, triggerHandler.id],
	);
	const isAnalyticsEnabled = fg('platform_editor_slash_command_analytics');
	const registeredMenu = useMemo<RegisteredMenuContextValue>(
		() => ({
			components,
			onClose,
			maxHeight,
			registerInteraction,
			editorView,
			getItemRank: triggerHandler.getRegisteredItemRank,
			isOffline,
			menuOpenId,
			onActiveItemChange: isAnalyticsEnabled ? onActiveItemChange : undefined,
			onListRendered: isAnalyticsEnabled ? onListRendered : undefined,
			portalMountPoint: popupsMountPoint,
			rootComponent,
			query,
			select,
			surfaceContext,
		}),
		[
			onClose,
			maxHeight,
			registerInteraction,
			components,
			editorView,
			triggerHandler.getRegisteredItemRank,
			isOffline,
			menuOpenId,
			isAnalyticsEnabled,
			onActiveItemChange,
			onListRendered,
			popupsMountPoint,
			rootComponent,
			query,
			select,
			surfaceContext,
		],
	);
	return (
		<RegisteredMenuContext.Provider value={registeredMenu}>
			<InputQuery
				inlinePlaceholder={
					isSlashPlaceholderEnabled
						? (menuInteraction?.hasUserSelection && previewTitle?.trim()) ||
							formatMessage(typeAheadListMessages.quickInsertInputPlaceholderLabel)
						: undefined
				}
				menuInteraction={menuInteraction}
				cancel={cancelMenu}
				editorView={editorView}
				forceFocus={props.forceFocus}
				onItemSelect={noOp}
				onQueryChange={props.setQuery}
				onQueryFocus={noOp}
				onUndoRedo={props.onUndoRedo}
				optionCount={0}
				reopenQuery={props.reopenQuery}
				selectNextItem={noOp}
				selectPreviousItem={noOp}
				shouldKeepOpenOnRegisteredMenu={true}
				triggerQueryPrefix={triggerHandler.trigger}
			/>
			{Root && (
				<Popup
					zIndex={akEditorFloatingDialogZIndex}
					target={props.anchorElement}
					mountTo={popupsMountPoint}
					boundariesElement={props.popupsBoundariesElement}
					scrollableElement={props.popupsScrollableElement}
					fitHeight={maxHeight}
					fitWidth={320}
					offset={POPUP_OFFSET}
					ariaLabel={null}
					preventOverflow
				>
					<div
						// Legacy host integrations also use this popup selector.
						// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- Preserve the typeahead popup selector.
						className="fabric-editor-typeahead"
						data-registered-type-ahead-menu=""
						data-testid="registered-type-ahead-menu"
						hidden={!menuInteraction}
						css={styles.popup}
					>
						{menu}
					</div>
				</Popup>
			)}
		</RegisteredMenuContext.Provider>
	);
};
