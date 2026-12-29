import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { useIntl } from 'react-intl';

import { ACTION, INPUT_METHOD } from '@atlaskit/editor-common/analytics/types/enums';
import { SelectItemMode, TypeAheadAvailableNodes } from '@atlaskit/editor-common/type-ahead';
import type { ExtractInjectionAPI } from '@atlaskit/editor-common/types/next-editor-plugin';
import { useSharedPluginStateWithSelector } from '@atlaskit/editor-common/useSharedPluginStateWithSelector';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { UNSAFE_expValNoExposure } from '@atlaskit/platform-feature-experiments/unsafe-exp-val-no-exposure';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { expVal } from '@atlaskit/tmp-editor-statsig/expVal';

import { fireTypeAheadClosedAnalyticsEvent } from '../pm-plugins/analytics';
import { canOpenItemPanel } from '../pm-plugins/commands/item-panel';
import { updateQuery } from '../pm-plugins/commands/update-query';
import { updateSelectedIndex } from '../pm-plugins/commands/update-selected-index';
import type { CloseSelectionOptions } from '../pm-plugins/constants';
import { itemIsDisabled } from '../pm-plugins/item-is-disabled';
import { getPluginState, moveSelectedIndex, skipForwardToSafeItem } from '../pm-plugins/utils';
import type { TypeAheadPlugin } from '../typeAheadPluginType';
import type { TypeAheadHandler, TypeAheadInputMethod } from '../types';
import { useItemInsert } from './hooks/use-item-insert';
import { useLoadItems } from './hooks/use-load-items';
import { useOnForceSelect } from './hooks/use-on-force-select';
import { InputQuery } from './InputQuery';
import { isMentionPickerResponsivenessEnabled } from './mention-picker-experiment';
import { RegisteredTypeAheadMenu } from './registered-menu/RegisteredTypeAheadMenu';

// Covers the 300 ms typed-query debounce plus a typical search response. A later insert would
// surprise someone who has moved on, so the deferred insert is cancelled instead.
const DEFERRED_INSERT_TIMEOUT_MS = 2000;

type DeferredInsert = { mode: SelectItemMode; timeoutId: ReturnType<typeof setTimeout> };

type WrapperProps = {
	anchorElement: HTMLElement;
	api: ExtractInjectionAPI<TypeAheadPlugin> | undefined;
	editorView: EditorView;
	getDecorationPosition: () => number | undefined;
	inputMethod?: TypeAheadInputMethod;
	onUndoRedo?: (inputType: 'historyUndo' | 'historyRedo') => boolean;
	popupsBoundariesElement?: HTMLElement;
	popupsMountPoint?: HTMLElement;
	popupsScrollableElement?: HTMLElement;
	queryElementRef?: React.RefObject<HTMLSpanElement>;
	reopenQuery?: string;
	shouldFocusCursorInsideQuery: boolean;
	triggerHandler: TypeAheadHandler;
};

export const WrapperTypeAhead: React.MemoExoticComponent<
	({
		triggerHandler,
		editorView,
		anchorElement,
		queryElementRef,
		shouldFocusCursorInsideQuery,
		popupsMountPoint,
		popupsBoundariesElement,
		popupsScrollableElement,
		inputMethod,
		getDecorationPosition,
		reopenQuery,
		onUndoRedo,
		api,
	}: WrapperProps) => React.JSX.Element | null
> = React.memo(
	({
		triggerHandler,
		editorView,
		anchorElement,
		queryElementRef,
		shouldFocusCursorInsideQuery,
		popupsMountPoint,
		popupsBoundariesElement,
		popupsScrollableElement,
		inputMethod,
		getDecorationPosition,
		reopenQuery,
		onUndoRedo,
		api,
	}: WrapperProps): React.JSX.Element | null => {
		// @ts-ignore
		const openElementBrowserModal = triggerHandler?.openElementBrowserModal;
		const showMoreOptionsButton = !!triggerHandler?.getMoreOptionsButtonConfig;

		const { activePanel } = useSharedPluginStateWithSelector(api, ['typeAhead'], (states) => ({
			activePanel: states.typeAheadState?.activePanel,
		}));
		const intl = useIntl();
		const [closed, setClosed] = useState(false);
		const [query, setQuery] = useState<string>(reopenQuery || '');
		const panelDraft = activePanel?.panel?.draft ?? activePanel?.panel?.query;
		useLayoutEffect(() => {
			if (panelDraft !== undefined) {
				setQuery(panelDraft);
			}
		}, [activePanel, panelDraft]);
		const queryRef = useRef(query);
		const editorViewRef = useRef(editorView);
		const mentionQueryOptions = useMemo(() => ({ api }), [api]);
		const registeredMenuKey = triggerHandler.registeredMenuKey;
		const isMentionPickerExperimentEnabled = useMemo(
			() => isMentionPickerResponsivenessEnabled(triggerHandler),
			[triggerHandler],
		);
		const items = useLoadItems(
			triggerHandler,
			editorView,
			query,
			showMoreOptionsButton,
			api,
			intl,
			!registeredMenuKey && !activePanel,
			isMentionPickerExperimentEnabled,
		);
		const { isLoading } = useSharedPluginStateWithSelector(
			isMentionPickerExperimentEnabled ? api : undefined,
			['typeAhead'],
			(states) => ({ isLoading: states.typeAheadState?.isLoading }),
		);
		const deferredInsertRef = useRef<DeferredInsert | null>(null);
		const cancelDeferredInsert = useCallback(() => {
			if (deferredInsertRef.current) {
				clearTimeout(deferredInsertRef.current.timeoutId);
				deferredInsertRef.current = null;
			}
		}, []);

		useEffect(() => {
			if (!closed && fg('platform_editor_ease_of_use_metrics')) {
				api?.core.actions.execute(
					api?.metrics?.commands.handleIntentToStartEdit({
						shouldStartTimer: false,
						shouldPersistActiveSession: true,
					}),
				);
			}
		}, [closed, api]);

		useLayoutEffect(() => {
			queryRef.current = query;
		}, [query]);

		// The query that `items` belong to. With the experiment on, `useLoadItems` drops responses
		// for an older query, so a new list always belongs to the current query.
		const itemsQueryRef = useRef(query);
		useLayoutEffect(() => {
			itemsQueryRef.current = queryRef.current;
		}, [items]);

		const [onItemInsert, onTextInsert] = useItemInsert(triggerHandler, editorView, items, api);

		const selectNextItem = useMemo(
			() =>
				moveSelectedIndex({
					editorView,
					direction: 'next',
					api,
				}),
			[editorView, api],
		);
		const selectPreviousItem = useMemo(
			() =>
				moveSelectedIndex({
					editorView,
					direction: 'previous',
					api,
				}),
			[editorView, api],
		);

		const cancel = useCallback(
			({
				setSelectionAt,
				addPrefixTrigger,
				text,
				forceFocusOnEditor,
			}: {
				addPrefixTrigger: boolean;
				forceFocusOnEditor: boolean;
				setSelectionAt: CloseSelectionOptions;
				text: string;
			}) => {
				fireTypeAheadClosedAnalyticsEvent(
					api,
					ACTION.CANCELLED,
					!!queryRef.current,
					INPUT_METHOD.KEYBOARD,
					getPluginState(editorView.state)?.inputMethod,
				);
				setClosed(true);

				const fullquery = addPrefixTrigger ? `${triggerHandler.trigger}${text}` : text;
				onTextInsert({ forceFocusOnEditor, setSelectionAt, text: fullquery });
			},
			[triggerHandler.trigger, onTextInsert, api, editorView.state],
		);

		const insertSelectedItem = useCallback(
			(mode: SelectItemMode = SelectItemMode.SELECTED) => {
				const { current: view } = editorViewRef;

				// The rows on screen belong to an older query. Defer Enter for a typed query and insert
				// the top result once it arrives. With a blank query nobody has picked a name yet, so
				// Enter does nothing.
				if (isMentionPickerExperimentEnabled && getPluginState(view.state)?.isLoading) {
					cancelDeferredInsert();
					if (queryRef.current) {
						deferredInsertRef.current = {
							mode,
							timeoutId: setTimeout(cancelDeferredInsert, DEFERRED_INSERT_TIMEOUT_MS),
						};
					}
					return;
				}

				// Ignored via go/ees005
				// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
				const { selectedIndex } = getPluginState(view.state)!;
				const safeSelectedIndex = skipForwardToSafeItem({
					currentIndex: selectedIndex,
					nextIndex: 1,
					listSize: items.length,
					itemIsDisabled: (idx) => itemIsDisabled(items[idx], api),
				});
				// If the only safe index is -1 then none are safe - do not insert item
				if (safeSelectedIndex === -1) {
					return;
				}
				const selected = items[selectedIndex];
				const selectionQuery = selected?.panel
					? (queryElementRef?.current?.textContent ?? queryRef.current)
					: queryRef.current;
				if (canOpenItemPanel(selected, selectionQuery)) {
					onItemInsert({ mode, index: selectedIndex, query: selectionQuery });
					return;
				}
				fireTypeAheadClosedAnalyticsEvent(
					api,
					ACTION.INSERTED,
					!!queryRef.current,
					INPUT_METHOD.KEYBOARD,
					getPluginState(editorView.state)?.inputMethod,
				);

				setClosed(true);
				queueMicrotask(() => {
					onItemInsert({
						mode,
						index: selectedIndex,
						query: selected?.panel ? selectionQuery : queryRef.current,
					});
				});
			},
			[
				items,
				api,
				editorView.state,
				onItemInsert,
				queryElementRef,
				isMentionPickerExperimentEnabled,
				cancelDeferredInsert,
			],
		);

		// Cancel deferred row selection when the query changes, a panel opens or the picker closes.
		useEffect(() => cancelDeferredInsert, [query, closed, activePanel, cancelDeferredInsert]);

		useEffect(() => {
			const deferredMode = deferredInsertRef.current?.mode;
			const { current: view } = editorViewRef;
			// The shared `isLoading` re-runs this effect, but it updates a tick after the plugin
			// state, so also check the plugin state before acting on the deferred insert.
			if (!deferredMode || closed || isLoading || getPluginState(view.state)?.isLoading) {
				return;
			}
			cancelDeferredInsert();
			// The plugin can finish loading before the input receives the new list.
			if (itemsQueryRef.current !== queryRef.current) {
				return;
			}

			const firstSelectableIndex = skipForwardToSafeItem({
				currentIndex: -1,
				nextIndex: 0,
				listSize: items.length,
				itemIsDisabled: (idx) => itemIsDisabled(items[idx], api),
			});
			// No results (or an error) for the typed query, so there is nothing to insert.
			if (firstSelectableIndex === -1) {
				return;
			}

			updateSelectedIndex(firstSelectableIndex, api)(view.state, view.dispatch);
			// eslint-disable-next-line @atlassian/perf-linting/no-chain-state-updates -- runs the Enter press that was deferred until the editor plugin state reports results; not derived state
			insertSelectedItem(deferredMode);
		}, [isLoading, closed, items, api, insertSelectedItem, cancelDeferredInsert]);

		const showTypeAheadPopupList = useCallback(() => {}, []);
		const closePopup = useCallback(() => {
			setClosed(true);
		}, []);

		useEffect(() => {
			const { current: view } = editorViewRef;
			const pluginState = getPluginState(view.state);
			// Preserve the shared experiment read for every query. Only the mention picker records Jira exposure.
			const shouldSkipEmptyQuery =
				!expVal('platform_editor_agent_mentions', 'isEnabled', false) &&
				query.length === 0 &&
				!UNSAFE_expValNoExposure(
					'platform_editor_jira_agent_mentions_typeahead',
					'isEnabled',
					false,
				);

			if (shouldSkipEmptyQuery || query === pluginState?.query || !pluginState?.triggerHandler) {
				return;
			}

			updateQuery(query)(view.state, view.dispatch);
		}, [query, reopenQuery]);

		useOnForceSelect({
			triggerHandler,
			items,
			query: activePanel ? '' : query,
			editorView,
			closePopup,
		});

		if (closed) {
			return null;
		}

		if (!triggerHandler) {
			return null;
		}

		if (registeredMenuKey) {
			return (
				<RegisteredTypeAheadMenu
					anchorElement={anchorElement}
					api={api}
					cancel={cancel}
					editorView={editorView}
					forceFocus={shouldFocusCursorInsideQuery}
					onClose={closePopup}
					onUndoRedo={onUndoRedo}
					popupsBoundariesElement={popupsBoundariesElement}
					popupsMountPoint={popupsMountPoint}
					popupsScrollableElement={popupsScrollableElement}
					query={query}
					reopenQuery={reopenQuery}
					setQuery={setQuery}
					registeredMenuKey={registeredMenuKey}
					triggerHandler={triggerHandler}
				/>
			);
		}

		return (
			<InputQuery
				queryElementRef={queryElementRef}
				activePanel={activePanel}
				allowSpaceInEmptyQuery={isMentionPickerExperimentEnabled && !activePanel}
				triggerQueryPrefix={triggerHandler?.trigger}
				onQueryChange={setQuery}
				onItemSelect={insertSelectedItem}
				selectNextItem={selectNextItem}
				selectPreviousItem={selectPreviousItem}
				onQueryFocus={showTypeAheadPopupList}
				cancel={cancel}
				forceFocus={shouldFocusCursorInsideQuery}
				onUndoRedo={onUndoRedo}
				reopenQuery={panelDraft ?? reopenQuery}
				editorView={editorView}
				items={items}
				isLoading={isMentionPickerExperimentEnabled && Boolean(isLoading)}
				mentionQuery={
					triggerHandler.id === TypeAheadAvailableNodes.MENTION &&
					isExperimentEnabled('platform_editor_mention_typeahead_placeholder')
						? mentionQueryOptions
						: undefined
				}
			/>
		);
	},
);

WrapperTypeAhead.displayName = 'WrapperTypeAhead';
