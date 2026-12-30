import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';

import {
	ACTION,
	ACTION_SUBJECT,
	EVENT_TYPE,
	INPUT_METHOD,
} from '@atlaskit/editor-common/analytics/types/enums';
import { isOfflineMode } from '@atlaskit/editor-common/connectivity/isOfflineMode';
import { insertSelectedItem } from '@atlaskit/editor-common/insert';
import type { QuickInsertSelectionHandler } from '@atlaskit/editor-common/quick-insert/context';
import { MENU } from '@atlaskit/editor-common/quick-insert/keys';
import type { RegisteredItemRankResolver } from '@atlaskit/editor-common/registered-menu/item-rank';
import type { EmptyStateHandler } from '@atlaskit/editor-common/types/empty-state-handler';
import type { ExtractInjectionAPI } from '@atlaskit/editor-common/types/next-editor-plugin';
import { useSharedPluginStateWithSelector } from '@atlaskit/editor-common/useSharedPluginStateWithSelector';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';
import type { RegisterComponent } from '@atlaskit/editor-ui-control-model/types';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import type {
	QuickInsertMenuAnalytics,
	RegisteredItemSelection,
} from '../../analytics/quick-insert-menu-analytics';
import { closeElementBrowser } from '../../pm-plugins/commands';
import { pluginKey } from '../../pm-plugins/plugin-key';
import type { QuickInsertPlugin } from '../../quickInsertPluginType';
import type { RecommendedItemsResolver } from '../registered-menu/get-quick-insert-menu-model';
import { RegistryElementBrowser } from './RegistryElementBrowser';

const EMPTY_COMPONENTS: RegisterComponent[] = [];
const subscribeToNothing = () => () => {};

export const RegistryElementBrowserContainer = ({
	editorView,
	getItemRank,
	getRecommendedItems,
	pluginInjectionAPI,
	helpUrl,
	menuAnalytics,
}: {
	editorView: EditorView;
	getItemRank?: RegisteredItemRankResolver;
	getRecommendedItems?: RecommendedItemsResolver;
	helpUrl?: string;
	menuAnalytics?: QuickInsertMenuAnalytics;
	pluginInjectionAPI: ExtractInjectionAPI<QuickInsertPlugin> | undefined;
}): React.JSX.Element => {
	const {
		emptyStateHandler: currentEmptyStateHandler,
		isElementBrowserOpen,
		mode,
	} = useSharedPluginStateWithSelector(
		pluginInjectionAPI,
		['quickInsert', 'connectivity'],
		(state) => ({
			isElementBrowserOpen: state.quickInsertState?.isElementBrowserOpen ?? false,
			emptyStateHandler: state.quickInsertState?.emptyStateHandler,
			mode: state.connectivityState?.mode,
		}),
	);
	const getRegistrySnapshot = useCallback(() => {
		if (!isElementBrowserOpen) {
			return EMPTY_COMPONENTS;
		}

		const components = pluginInjectionAPI?.uiControlRegistry?.actions.getComponents(MENU.key);
		return components?.length ? components : EMPTY_COMPONENTS;
	}, [isElementBrowserOpen, pluginInjectionAPI]);
	const components = useSyncExternalStore(
		isElementBrowserOpen
			? (pluginInjectionAPI?.uiControlRegistry?.actions.subscribe ?? subscribeToNothing)
			: subscribeToNothing,
		getRegistrySnapshot,
		getRegistrySnapshot,
	);
	const [emptyStateHandler, setEmptyStateHandler] = useState<EmptyStateHandler>();
	const wasOpen = useRef(false);
	const selectedItem = useRef<
		{ analytics: RegisteredItemSelection; handler: QuickInsertSelectionHandler } | undefined
	>(undefined);
	const isInsertConfirmed = useRef(false);
	const lifecycleOpen = useRef(false);

	const fireLifecycleEvent = useCallback(
		(action: ACTION.OPENED | ACTION.CLOSED) => {
			pluginInjectionAPI?.analytics?.actions.fireAnalyticsEvent({
				action,
				actionSubject: ACTION_SUBJECT.ELEMENT_BROWSER,
				attributes: { mode: 'full' },
				eventType: EVENT_TYPE.UI,
			});
		},
		[pluginInjectionAPI],
	);

	useEffect(() => {
		if (isElementBrowserOpen && !wasOpen.current) {
			selectedItem.current = undefined;
			setEmptyStateHandler(() => currentEmptyStateHandler);
			isInsertConfirmed.current = false;
			lifecycleOpen.current = true;
			fireLifecycleEvent(ACTION.OPENED);
			// Pause the active session once the modal has opened. This runs after the transaction
			// that opened it, so the type-ahead closing can't resume the session straight away.
			if (
				// eslint-disable-next-line @atlaskit/platform/no-preconditioning -- Existing violation exposed by feature-gate subpath linting.
				fg('platform_editor_fix_slash_menu_ease_of_use_metrics') &&
				fg('platform_editor_ease_of_use_metrics')
			) {
				pluginInjectionAPI?.core.actions.execute(
					pluginInjectionAPI?.metrics?.commands.handleIntentToStartEdit({
						shouldStartTimer: false,
						shouldPersistActiveSession: true,
					}),
				);
			}
			menuAnalytics?.fireOpened('element-browser');
		} else if (!isElementBrowserOpen && wasOpen.current && lifecycleOpen.current) {
			lifecycleOpen.current = false;
			fireLifecycleEvent(ACTION.CLOSED);
		}
		wasOpen.current = isElementBrowserOpen;
	}, [
		currentEmptyStateHandler,
		fireLifecycleEvent,
		isElementBrowserOpen,
		menuAnalytics,
		pluginInjectionAPI,
	]);

	useEffect(
		() => () => {
			if (lifecycleOpen.current) {
				lifecycleOpen.current = false;
				fireLifecycleEvent(ACTION.CLOSED);
			}
		},
		[fireLifecycleEvent],
	);

	const focusInEditor = useCallback(() => {
		if (!editorView.hasFocus()) {
			editorView.focus();
		}
	}, [editorView]);
	const onClose = useCallback(() => {
		if (!isInsertConfirmed.current) {
			selectedItem.current = undefined;
		}
		closeElementBrowser()(editorView.state, editorView.dispatch);
		// Restarts the active session timer on insert or cancel. `onConfirmInsert` closes through
		// here, so this covers both.
		if (fg('platform_editor_ease_of_use_metrics')) {
			pluginInjectionAPI?.core.actions.execute(
				pluginInjectionAPI?.metrics?.commands.startActiveSessionTimer(),
			);
		}
		focusInEditor();
	}, [editorView, focusInEditor, pluginInjectionAPI]);
	const onCloseComplete = useCallback(() => {
		const item = isInsertConfirmed.current ? selectedItem.current : undefined;
		selectedItem.current = undefined;
		isInsertConfirmed.current = false;
		focusInEditor();
		if (!item) {
			return;
		}

		menuAnalytics?.fireRegisteredItemSelected({ ...item.analytics, surface: 'element-browser' });

		const insert = (maybeNode?: Parameters<typeof insertSelectedItem>[0], options = {}) =>
			insertSelectedItem(maybeNode, options)(
				editorView.state,
				editorView.state.tr,
				editorView.state.selection.head,
			);
		const transaction = item.handler({ insert, source: INPUT_METHOD.ELEMENT_BROWSER });
		if (transaction) {
			editorView.dispatch(transaction);
		}
	}, [editorView, focusInEditor, menuAnalytics]);
	const onSelect = useCallback(
		(handler: QuickInsertSelectionHandler, analytics: RegisteredItemSelection) => {
			selectedItem.current = { analytics, handler };
		},
		[],
	);
	const onClearSelection = useCallback(() => {
		selectedItem.current = undefined;
		isInsertConfirmed.current = false;
	}, []);
	const onConfirmInsert = useCallback(() => {
		if (!selectedItem.current) {
			return;
		}
		isInsertConfirmed.current = true;
		onClose();
	}, [onClose]);

	return (
		<RegistryElementBrowser
			components={components}
			fireAnalyticsEvent={pluginInjectionAPI?.analytics?.actions.fireAnalyticsEvent}
			emptyStateHandler={emptyStateHandler}
			getItemRank={getItemRank}
			getRecommendedItems={getRecommendedItems}
			helpUrl={helpUrl}
			defaultSection={pluginKey.getState(editorView.state)?.elementBrowserInitialCategory}
			editorView={editorView}
			isOffline={isOfflineMode(mode)}
			isOpen={isElementBrowserOpen}
			onClearSelection={onClearSelection}
			onClose={onClose}
			onCloseComplete={onCloseComplete}
			onConfirmInsert={onConfirmInsert}
			onSelect={onSelect}
		/>
	);
};
