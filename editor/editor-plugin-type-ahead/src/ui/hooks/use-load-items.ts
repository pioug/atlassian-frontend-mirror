import { useEffect, useRef, useState } from 'react';

import type { IntlShape } from 'react-intl';

import type { ExtractInjectionAPI } from '@atlaskit/editor-common/types/next-editor-plugin';
import type { TypeAheadHandler, TypeAheadItem } from '@atlaskit/editor-common/types/type-ahead';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';

import { clearListError } from '../../pm-plugins/commands/clear-list-error';
import { updateListError } from '../../pm-plugins/commands/update-list-error';
import type { ListSelectionUpdate } from '../../pm-plugins/commands/update-list-items';
import { updateListItem } from '../../pm-plugins/commands/update-list-items';
import { updateLoadingState } from '../../pm-plugins/commands/update-loading-state';
import type { TypeAheadPlugin } from '../../typeAheadPluginType';
import { buildSectionedResult } from './build-sectioned-result';

const EMPTY_LIST_ITEM: Array<TypeAheadItem> = [];
export const useLoadItems = (
	triggerHandler: TypeAheadHandler,
	editorView: EditorView,
	query: string,
	showViewMore?: boolean,
	api?: ExtractInjectionAPI<TypeAheadPlugin> | undefined,
	intl?: IntlShape,
	enabled: boolean = true,
	/**
	 * Mention picker experiment: track pending requests in plugin state, drop late responses, and
	 * move the highlight to the top when results for a new query arrive.
	 */
	showLoadingState: boolean = false,
): Array<TypeAheadItem> => {
	const [items, setItems] = useState<Array<TypeAheadItem>>(EMPTY_LIST_ITEM);
	const componentIsMounted = useRef(true);
	const editorViewRef = useRef(editorView);
	const latestQueryRef = useRef(query);
	latestQueryRef.current = query;
	// The query of the last rendered result. It starts as the query the menu opened with, so results
	// for that query keep the index that `openMenu` restores on undo or reopen.
	const renderedQueryRef = useRef(query);

	useEffect(() => {
		if (!enabled) {
			setItems(EMPTY_LIST_ITEM);
			return;
		}

		const requestQuery = query;
		const isStaleRequest = () => latestQueryRef.current !== requestQuery;
		const options = {
			query: requestQuery || '',
			editorState: editorView.state,
		};

		const { current: view } = editorViewRef;

		// Clear any existing error state before making a new request
		queueMicrotask(() => {
			api?.core.actions.execute(clearListError());
		});

		const setLoading = (isLoading: boolean) => {
			queueMicrotask(() => {
				if (componentIsMounted.current && !isStaleRequest()) {
					updateLoadingState(isLoading)(view.state, view.dispatch);
				}
			});
		};

		/**
		 * Shared render pipeline used by both the single-shot `getItems`
		 * Promise path and the opt-in multi-emit `subscribeToItemsUpdates`
		 * path. Renders the dropdown with whatever items it is given.
		 *
		 * Both paths share the section-building and "View more"
		 * placeholder logic — extracting this helper
		 * avoids any chance the two paths drift in subtle rendering
		 * behaviour.
		 */
		const renderResult = (result: Array<TypeAheadItem>) => {
			if (showLoadingState && isStaleRequest()) {
				return;
			}

			const { items: list, sections } = buildSectionedResult({
				items: result.length > 0 ? result : EMPTY_LIST_ITEM,
				triggerHandler,
				intl: intl ?? null,
			});

			if (componentIsMounted.current) {
				setItems(list);
			}

			let selectionUpdate: ListSelectionUpdate | undefined;
			if (showLoadingState) {
				selectionUpdate = renderedQueryRef.current === requestQuery ? 'keepItem' : 'reset';
				renderedQueryRef.current = requestQuery;
			}

			const viewMoreItem: TypeAheadItem = { title: 'View more' };
			queueMicrotask(() => {
				updateListItem(
					showViewMore ? list.concat(viewMoreItem) : list,
					sections,
					selectionUpdate,
				)(view.state, view.dispatch);
			});
		};

		// Matches the pre-refactor implicit-any contract for the original
		// `.catch((e) => updateListError(e)(...))` path.
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		const handleError = (e: any) => {
			if (showLoadingState) {
				if (isStaleRequest()) {
					return;
				}
				// A falsy rejection leaves the list as it is today, so only end the loading state.
				if (!e) {
					setLoading(false);
					return;
				}
			}
			if (e) {
				if (componentIsMounted.current) {
					setItems(EMPTY_LIST_ITEM);
				}
				queueMicrotask(() => {
					updateListError(e)(view.state, view.dispatch);
				});
			}
		};

		// Multi-emit path: handler opts in by implementing
		// `subscribeToItemsUpdates`. The handler controls when to push
		// updates; we re-render on every push for the lifetime of this
		// effect.
		const subscribeToItemsUpdates = triggerHandler?.subscribeToItemsUpdates;
		if (
			subscribeToItemsUpdates &&
			(triggerHandler.shouldSubscribeToItemsUpdates?.(options) ?? true)
		) {
			if (showLoadingState) {
				setLoading(true);
			}
			let stale = false;
			const { initial, subscribe } = subscribeToItemsUpdates(options);
			initial
				.then((result) => {
					if (!stale && !isStaleRequest()) {
						renderResult(result);
					}
				})
				.catch(handleError);
			const unsubscribe = subscribe((items) => {
				if (stale || isStaleRequest() || !componentIsMounted.current) {
					return;
				}
				renderResult(items);
			});
			return () => {
				stale = true;
				unsubscribe();
			};
		}

		// Existing single-shot path. Unchanged in behaviour.
		const getItems = triggerHandler?.getItems;
		if (!getItems) {
			setItems(EMPTY_LIST_ITEM);
			return;
		}
		if (showLoadingState) {
			setLoading(true);
		}
		getItems(options).then(renderResult).catch(handleError);

		// ignore because EditorView is mutable but we don't want to
		// call loadItems when it changes, only when the query changes
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [triggerHandler, query, intl, enabled, showLoadingState]);

	useEffect(() => {
		return () => {
			componentIsMounted.current = false;
		};
	}, []);

	return items;
};
