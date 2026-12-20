import React, {
	useReducer,
	useEffect,
	useCallback,
	useMemo,
	useRef,
	type PropsWithChildren,
} from 'react';

import isEqual from 'lodash/isEqual';

import type UIAnalyticsEvent from '@atlaskit/analytics-next/UIAnalyticsEvent';

import { type Article, type ArticleItem } from '../../model/Article';
import { type HistoryItem, type articleId, ARTICLE_TYPE } from '../../model/Help';
import { REQUEST_STATE } from '../../model/Requests';
import { type WhatsNewArticleItem, type WhatsNewArticle } from '../../model/WhatsNew';
import { createCtx } from '../../util/hooks/ctx';
import { VIEW } from '../constants';
import { useAiContext } from './aiAgentContext';
import { useHeaderContext } from './headerContext';
import { useHelpArticleContext } from './helpArticleContext';
import { useHomeContext } from './homeContext';
import { useSearchContext } from './searchContext';
import { useWhatsNewArticleContext } from './whatsNewArticleContext';

type ViewType = keyof typeof VIEW;

type NavigationProviderInterface = PropsWithChildren<{
	// Navigation data this prop is optional. ID of the article to display and the history
	navigationData?: {
		articleId: articleId;
		history: HistoryItem[];
	};
	// Setter for the navigation data. This prop is optional
	setNavigationData?(navigationData: { articleId: articleId; history: HistoryItem[] }): void;
}>;

interface NavigationContextInterface {
	articleId?: articleId;
	canNavigateBack: boolean;
	getCurrentArticle(): HistoryItem | undefined;
	getCurrentArticleItemData(): ArticleItem | WhatsNewArticleItem | undefined;
	history?: HistoryItem[];
	historySetter?(history: HistoryItem[]): void;
	isOverlayVisible: boolean;
	navigateBack?(): void;
	onClose?(
		event: React.MouseEvent<HTMLElement, MouseEvent>,
		analyticsEvent: UIAnalyticsEvent,
	): void;
	onGetArticle?(id: articleId): Promise<Article | WhatsNewArticle>;
	openArticle(id: articleId): void;
	reloadHelpArticle?(historyItem: HistoryItem): void;
	reloadWhatsNewArticle?(historyItem: HistoryItem): void;
	view: ViewType;
}

const DEFAULT_ARTICLE_ID = { id: '', type: ARTICLE_TYPE.HELP_ARTICLE };

const dest = createCtx<NavigationContextInterface>();
export const useNavigationContext: () => NavigationContextInterface = dest[0];
export const CtxProvider: React.Provider<NavigationContextInterface | undefined> = dest[1];

const getNewHistoryItem = (id: string, type: ARTICLE_TYPE, contentAri?: string) => {
	let uid = Math.floor(Math.random() * Math.pow(10, 17));
	const newHistoryItem: HistoryItem = {
		uid,
		id,
		type,
		state: REQUEST_STATE.load,
		contentAri,
	};

	return newHistoryItem;
};

/**
 * Get a simplified version of the history. The items in this array should
 * have only the ID, UID and state === 'reload'
 */
const getSimpleHistory = (history: HistoryItem[]) =>
	history.map((historyItem) => {
		const { id, uid, type, contentAri } = historyItem;
		return { id, uid, state: REQUEST_STATE.reload, type, contentAri };
	});

/**
 * Get history data (list of IDs and UID)
 */
const getHistoryData = (history: HistoryItem[]) =>
	history.map((historyItem) => {
		const { id, uid, contentAri } = historyItem;
		return { id, uid, contentAri };
	});

/**
 * Get the last article in the history
 */
// @ts-expect-error - TS2322 - FUN-1770: indexed values may be undefined with noUncheckedIndexedAccess.
const getCurrentArticle = (history: HistoryItem[]): HistoryItem => history[history.length - 1];

/**
 * Get an ArticleItem/WhatsNewArticleItem based on the last article in the history
 */
const getCurrentArticleItemSlim = (
	history: HistoryItem[],
): ArticleItem | WhatsNewArticleItem | undefined => {
	const { article, type } = getCurrentArticle(history);

	if (article) {
		if (type === ARTICLE_TYPE.HELP_ARTICLE) {
			const {
				body: _body,
				relatedArticles: _relatedArticles,
				...articleItemData
			} = article as Article;
			const currentArticleSlimData: ArticleItem = articleItemData;

			return currentArticleSlimData;
		} else if (type === ARTICLE_TYPE.WHATS_NEW) {
			const { description: _description, ...whatsNewArticleItemData } = article as WhatsNewArticle;
			const currentWhatsNewArticleSlimData: WhatsNewArticleItem = whatsNewArticleItemData;

			return currentWhatsNewArticleSlimData;
		}
	}
};

const getViewForArticleId = (articleId: articleId): ViewType => {
	let view = VIEW.DEFAULT_CONTENT;

	if (articleId.type === ARTICLE_TYPE.HELP_ARTICLE) {
		if (articleId.id) {
			view = VIEW.ARTICLE;
		} else {
			view = VIEW.DEFAULT_CONTENT;
		}
	} else if (articleId.type === ARTICLE_TYPE.WHATS_NEW) {
		if (articleId.id) {
			view = VIEW.WHATS_NEW_ARTICLE;
		} else {
			view = VIEW.WHATS_NEW;
		}
	}
	return view;
};

interface navigationReducerState {
	articleId: articleId;
	history: HistoryItem[];
	view: ViewType;
}

interface navigationReducerAction<Type> {
	payload?: Type;
	type: string;
}

const navigationReducer = (
	{
		articleId: currentArticleId,
		history: currentHistory,
		view: currentView,
	}: navigationReducerState,
	action: navigationReducerAction<any>,
): navigationReducerState => {
	let newState = {
		articleId: currentArticleId,
		history: currentHistory,
		view: currentView,
	};

	if (action.type === 'newArticle' && action.payload) {
		const { payload: newArticleId }: navigationReducerAction<articleId> = action;

		if (isEqual(newArticleId, DEFAULT_ARTICLE_ID)) {
			newState = {
				articleId: newArticleId,
				history: [],
				view: VIEW.DEFAULT_CONTENT,
			};
		} else {
			newState = {
				articleId: newArticleId,
				history: [
					...currentHistory,
					getNewHistoryItem(newArticleId.id, newArticleId.type, newArticleId.contentAri),
				],
				view: getViewForArticleId(newArticleId),
			};
		}
	} else if (action.type === 'addNewHistoryItem' && action.payload) {
		const { payload: newArticleId }: navigationReducerAction<articleId> = action;

		newState = {
			articleId: currentArticleId,
			history: [
				...currentHistory,
				getNewHistoryItem(newArticleId.id, newArticleId.type, newArticleId.contentAri),
			],
			view: getViewForArticleId(newArticleId),
		};
	} else if (action.type === 'updateHistoryItem' && action.payload) {
		const { payload: HistoryItemUpdate }: navigationReducerAction<HistoryItem> = action;
		const index = currentHistory.findIndex(
			(historyItemTemp) => historyItemTemp.uid === HistoryItemUpdate.uid,
		);

		if (index !== -1) {
			const newHistory: HistoryItem[] = [...currentHistory];
			newHistory[index] = { ...HistoryItemUpdate };
			newState = {
				articleId: currentArticleId,
				history: newHistory,
				view: getViewForArticleId(currentArticleId),
			};
		}
	} else if (action.type === 'removeLastHistoryItem') {
		const newHistory: HistoryItem[] = currentHistory.length > 0 ? [...currentHistory] : [];

		if (newHistory.length > 0) {
			newHistory.splice(-1);
		}

		newState = {
			articleId: currentArticleId,
			history: newHistory,
			view: getViewForArticleId(currentArticleId),
		};
	} else if (action.type === 'removeAllHistoryItems') {
		const defaultHistory: HistoryItem[] = [];

		newState = {
			articleId: currentArticleId,
			history: defaultHistory,
			view: VIEW.DEFAULT_CONTENT,
		};
	} else if (action.type === 'updateArticleId' && action.payload) {
		const { payload: newArticleId }: navigationReducerAction<articleId> = action;

		newState = {
			articleId: newArticleId,
			history: currentHistory,
			// If the current view is the search view and the new article id is empty, keep the current view
			view:
				currentView === VIEW.SEARCH && newArticleId.id === ''
					? currentView
					: getViewForArticleId(newArticleId),
		};
	} else if (action.type === 'updateView' && action.payload) {
		const { payload: newView }: navigationReducerAction<ViewType> = action;

		newState = {
			articleId: currentArticleId,
			history: newView === VIEW.SEARCH ? [] : currentHistory,
			view: newView,
		};
	}

	return newState;
};

export const NavigationContextProvider = ({
	navigationData = {
		articleId: DEFAULT_ARTICLE_ID,
		history: [],
	},
	setNavigationData,
	children,
}: NavigationProviderInterface): React.JSX.Element => {
	const { onGetHelpArticle } = useHelpArticleContext();
	const { onGetWhatsNewArticle } = useWhatsNewArticleContext();
	const { homeContent, homeOptions } = useHomeContext();
	const { onSearch, isSearchResultVisible, searchValue, searchResult } = useSearchContext();
	const { onCloseButtonClick } = useHeaderContext();
	const { articleId: propsArticleId, history: propsHistory } = navigationData;
	const { isAiEnabled } = useAiContext();

	const [
		{ articleId: currentArticleId, history: currentHistory, view: currentView },
		dispatchNavigationAction,
	] = useReducer(navigationReducer, {
		articleId: propsArticleId,
		history:
			!isEqual(propsArticleId, DEFAULT_ARTICLE_ID) && propsHistory.length === 0
				? [getNewHistoryItem(propsArticleId.id, propsArticleId.type, propsArticleId.contentAri)]
				: propsHistory,
		view: VIEW.DEFAULT_CONTENT,
	});
	const isOverlayVisible = useMemo((): boolean => {
		return (
			currentView === VIEW.ARTICLE ||
			currentView === VIEW.SEARCH ||
			currentView === VIEW.WHATS_NEW ||
			currentView === VIEW.WHATS_NEW_ARTICLE
		);
	}, [currentView]);
	const isDefaultContentDefined = useMemo((): boolean => {
		return homeContent !== undefined || homeOptions !== undefined;
	}, [homeContent, homeOptions]);
	const canNavigateBack = useMemo((): boolean => {
		/**
		 * - If default content isn't defined and the history only has one article,
		 * we should not display the back button
		 */
		if (
			(currentHistory.length === 1 && !isDefaultContentDefined) ||
			(currentView === VIEW.WHATS_NEW && !isDefaultContentDefined) ||
			(isAiEnabled && currentView === VIEW.SEARCH)
		) {
			return false;
		}

		/**
		 * if an overlay is visible return true to display the back buton
		 */
		return isOverlayVisible;
	}, [currentHistory.length, isDefaultContentDefined, isOverlayVisible, currentView, isAiEnabled]);

	// Use refs to store the latest function references without causing re-renders
	const onGetHelpArticleRef = useRef(onGetHelpArticle);
	const onGetWhatsNewArticleRef = useRef(onGetWhatsNewArticle);

	// Ref to store triggering elements for focus restoration on navigate back
	const triggerElementsRef = useRef<(HTMLElement | null)[]>([]);

	// Update refs when functions change
	onGetHelpArticleRef.current = onGetHelpArticle;
	onGetWhatsNewArticleRef.current = onGetWhatsNewArticle;

	const fetchArticleData = useCallback(
		async (historyItem: HistoryItem) => {
			try {
				let article;
				switch (historyItem.type) {
					case ARTICLE_TYPE.HELP_ARTICLE:
						if (!onGetHelpArticleRef.current) {
							throw new Error('onGetHelpArticle prop not defined');
						}

						article = await onGetHelpArticleRef.current({
							id: historyItem.id,
							type: historyItem.type,
							contentAri: historyItem.contentAri,
						});
						break;

					case ARTICLE_TYPE.WHATS_NEW:
						if (!onGetWhatsNewArticleRef.current) {
							throw new Error('onGetWhatsNewArticle prop not defined');
						}

						if (historyItem.id === '') {
							break;
						}

						article = await onGetWhatsNewArticleRef.current({
							id: historyItem.id,
							type: historyItem.type,
						});

						break;

					default:
						throw new Error('onGetHelpArticle prop not defined');
				}

				return {
					...historyItem,
					...(article && { article }),
					state: REQUEST_STATE.done,
				};
			} catch {
				return { ...historyItem, state: REQUEST_STATE.error };
			}
		},
		[], // Empty dependency array since we use refs
	);

	const reloadArticle = useCallback(async (historyItem: HistoryItem) => {
		let historyItemToReload = { ...historyItem };

		if (
			historyItem.type === ARTICLE_TYPE.HELP_ARTICLE ||
			historyItem.type === ARTICLE_TYPE.WHATS_NEW
		) {
			historyItemToReload.state = REQUEST_STATE.loading;
		} else {
			historyItemToReload.state = REQUEST_STATE.error;
		}

		dispatchNavigationAction({
			type: 'updateHistoryItem',
			payload: historyItemToReload,
		});
	}, []);

	const navigateBack = useCallback(async () => {
		/**
		 * If the user is in the search screen, just clean the search. That will make the search results
		 * overlay disapear and show the last element in the history or (if is defined) the default content
		 * */
		if (currentView === VIEW.SEARCH && onSearch) {
			if (searchValue !== '') {
				onSearch('');
				return;
			} else {
				dispatchNavigationAction({
					type: 'updateView',
					payload: currentArticleId.type,
				});
				return;
			}
		}

		//  if the history is not empty and ...
		if (currentHistory.length > 0) {
			// Pop the trigger element before navigating back
			const triggerElement = triggerElementsRef.current.pop();

			// the history has more than one article, navigate back through the history
			if (currentHistory.length > 1) {
				// Remove last element
				dispatchNavigationAction({
					type: 'removeLastHistoryItem',
				});
			} else if (currentHistory.length === 1) {
				// If the search value is not empty and search result is not empty, show the search results
				if (searchValue !== '' && (searchResult?.length ?? 0) > 0 && onSearch !== undefined) {
					dispatchNavigationAction({
						type: 'updateView',
						payload: VIEW.SEARCH,
					});
				}
				// If the search value is empty, show the default content
				else {
					dispatchNavigationAction({
						type: 'removeAllHistoryItems',
					});
				}
			}

			// Restore focus to the element that triggered the navigation
			if (triggerElement) {
				// Wait for slide-out animation to complete (300ms) plus a buffer
				const timeoutId = setTimeout(() => {
					if (document.body.contains(triggerElement)) {
						triggerElement.focus();
					}
				}, 400); // Increased from 350ms to 400ms
				return () => clearTimeout(timeoutId);
			}
		}
	}, [currentView, searchValue, currentArticleId, currentHistory, onSearch, searchResult?.length]);

	const onClose = useCallback(
		(event: React.MouseEvent<HTMLElement, MouseEvent>, analyticsEvent: UIAnalyticsEvent): void => {
			if (onCloseButtonClick) {
				// Clear trigger elements stack when closing
				triggerElementsRef.current = [];
				dispatchNavigationAction({
					type: 'removeAllHistoryItems',
				});
				onCloseButtonClick(event, analyticsEvent);
			}
		},
		[onCloseButtonClick],
	);

	const onOpenArticle = useCallback((newArticleId: articleId) => {
		// Capture the currently focused element before opening article
		const triggerElement = document.activeElement as HTMLElement | null;
		if (triggerElement && triggerElement !== document.body) {
			triggerElementsRef.current.push(triggerElement);
		}

		dispatchNavigationAction({
			type: 'addNewHistoryItem',
			payload: newArticleId,
		});
	}, []);

	useEffect(() => {
		// If the search result is visible or the search value is not empty, show the search result
		if (isSearchResultVisible || searchValue !== '') {
			dispatchNavigationAction({
				type: 'updateView',
				payload: VIEW.SEARCH,
			});
			// If the search result is not visible and the search value is empty, show the default content
		} else if (!isSearchResultVisible && searchValue === '') {
			dispatchNavigationAction({
				type: 'updateView',
				payload: VIEW.DEFAULT_CONTENT,
			});
		}
	}, [isSearchResultVisible, searchValue]);

	useEffect(() => {
		const lastHistoryItem =
			currentHistory.length > 0
				? getCurrentArticle(currentHistory)
				: getNewHistoryItem(DEFAULT_ARTICLE_ID.id, DEFAULT_ARTICLE_ID.type);

		/**
		 * If the propsArticleId.id (host articleId) is different from currentArticleId.id (internal articleId)
		 * */
		if (!isEqual(propsArticleId, currentArticleId)) {
			/**
			 * If propsArticleId and lastHistoryItem are the same, we just need to update the articleId
			 * because is out of sync
			 */
			if (
				propsArticleId.id === lastHistoryItem.id &&
				propsArticleId.type === lastHistoryItem.type
			) {
				dispatchNavigationAction({
					type: 'updateArticleId',
					payload: propsArticleId,
				});
			} else {
				/**
				 * Otherwise we need to add a new article
				 * Capture the focused element for focus restoration when navigating back
				 */
				const triggerElement = document.activeElement as HTMLElement | null;
				if (triggerElement && triggerElement !== document.body && propsArticleId.id !== '') {
					triggerElementsRef.current.push(triggerElement);
				}

				dispatchNavigationAction({
					type: 'newArticle',
					payload: propsArticleId,
				});
			}
		} else {
			if (setNavigationData) {
				const simpleHistory = getSimpleHistory(currentHistory);

				if (
					currentArticleId.id !== lastHistoryItem.id ||
					currentArticleId.type !== lastHistoryItem.type
				) {
					/**
					 * If the propsArticleId.id (host articleId) is equal to currentArticleId.id (internal articleId)
					 * and the id from the last history item is different from currentArticleId.id, it means the history
					 * changed
					 * */
					if (setNavigationData) {
						setNavigationData({
							articleId: {
								id: lastHistoryItem.id,
								type: lastHistoryItem.type,
								contentAri: lastHistoryItem.contentAri,
							},
							history: simpleHistory,
						});
					}
				} else if (!isEqual(getHistoryData(propsHistory), getHistoryData(currentHistory))) {
					setNavigationData({
						articleId: propsArticleId,
						history: simpleHistory,
					});
				}
			}
		}
	}, [currentArticleId, propsArticleId, currentHistory, setNavigationData, propsHistory]);

	useEffect(() => {
		const requestNewArticle = async (historyItem: HistoryItem) => {
			const historyItemUpdate = await fetchArticleData(historyItem);
			dispatchNavigationAction({
				type: 'updateHistoryItem',
				payload: historyItemUpdate,
			});
		};

		/**
		 * If the last history item state is "loading" or "reload", we need to request the article (fetch article from API)
		 */
		const lastHistoryItem = getCurrentArticle(currentHistory);
		if (
			lastHistoryItem?.state === REQUEST_STATE.load ||
			lastHistoryItem?.state === REQUEST_STATE.reload
		) {
			requestNewArticle(lastHistoryItem);
			dispatchNavigationAction({
				type: 'updateHistoryItem',
				payload: { ...lastHistoryItem, state: REQUEST_STATE.loading },
			});
		}
	}, [currentArticleId, currentHistory, fetchArticleData]);

	return (
		<CtxProvider
			value={{
				view: currentView,
				articleId: currentArticleId,
				openArticle: onOpenArticle,
				history: currentHistory,
				getCurrentArticle: () => getCurrentArticle(currentHistory),
				getCurrentArticleItemData: () => getCurrentArticleItemSlim(currentHistory),
				reloadHelpArticle: onGetHelpArticle && reloadArticle,
				reloadWhatsNewArticle: onGetWhatsNewArticle && reloadArticle,
				canNavigateBack,
				navigateBack,
				isOverlayVisible,
				onClose,
			}}
		>
			{children}
		</CtxProvider>
	);
};
