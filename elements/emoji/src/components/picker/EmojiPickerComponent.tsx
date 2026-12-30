/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import {
	type SyntheticEvent,
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
	createRef,
	memo,
	type MemoExoticComponent,
} from 'react';
import { unstable_batchedUpdates as batchedUpdates } from 'react-dom';

import { css, cssMap, jsx } from '@compiled/react';
import { FormattedMessage, type MessageDescriptor, useIntl } from 'react-intl';

import type { AnalyticsEventPayload } from '@atlaskit/analytics-next/AnalyticsEvent';
import type { CreateUIAnalyticsEvent } from '@atlaskit/analytics-next/types';
import { getDocument } from '@atlaskit/browser-apis';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { dropTargetForExternal } from '@atlaskit/pragmatic-drag-and-drop/adapter/drop-target-for-external';
import { monitorForExternal } from '@atlaskit/pragmatic-drag-and-drop/adapter/monitor-for-external';
import { combine } from '@atlaskit/pragmatic-drag-and-drop/utils/combine';
import { containsFiles } from '@atlaskit/pragmatic-drag-and-drop/utils/contains-files';
import { preventUnhandled } from '@atlaskit/pragmatic-drag-and-drop/utils/prevent-unhandled';
import { token } from '@atlaskit/tokens';

import type { OnEmojiProviderChange } from '../../api/EmojiResource';
import { getEmojiVariation } from '../../api/getEmojiVariation';
import { supportsUploadFeature } from '../../api/supportsUploadFeature';
import { useEmoji } from '../../hooks/useEmoji';
import { useIsMounted } from '../../hooks/useIsMounted';
import {
	type EmojiDescription,
	type EmojiId,
	type EmojiSearchResult,
	type EmojiUpload,
	type OnEmojiEvent,
	type OptionalEmojiDescription,
	type OptionalEmojiDescriptionWithVariations,
	type PickerSize,
	type SearchOptions,
	SearchSort,
	SearchSourceTypes,
	type ToneSelection,
} from '../../types';
import { createAndFireEventInElementsChannel } from '../../util/analytics/analytics';
import { categoryClickedEvent } from '../../util/analytics/categoryClickedEvent';
import { closedPickerEvent } from '../../util/analytics/closedPickerEvent';
import { deleteBeginEvent } from '../../util/analytics/deleteBeginEvent';
import { deleteCancelEvent } from '../../util/analytics/deleteCancelEvent';
import { deleteConfirmEvent } from '../../util/analytics/deleteConfirmEvent';
import { openedPickerEvent } from '../../util/analytics/openedPickerEvent';
import { pickerClickedEvent } from '../../util/analytics/pickerClickedEvent';
import { pickerSearchedEvent } from '../../util/analytics/pickerSearchedEvent';
import { selectedFileEvent } from '../../util/analytics/selectedFileEvent';
import { toneSelectorClosedEvent } from '../../util/analytics/toneSelectorClosedEvent';
import { ufoExperiences } from '../../util/analytics/ufoExperiences';
import { uploadBeginButton } from '../../util/analytics/uploadBeginButton';
import { uploadCancelButton } from '../../util/analytics/uploadCancelButton';
import { uploadConfirmButton } from '../../util/analytics/uploadConfirmButton';
import {
	KeyboardKeys,
	customCategory,
	defaultEmojiPickerSize,
	frequentCategory,
} from '../../util/constants';
import { containsEmojiId } from '../../util/contains-emoji-id';
import { filterHiddenEmojis } from '../../util/filter-hidden-emojis';
import { getToneEmoji } from '../../util/get-tone-emoji';
import { isEmojiDescription } from '../../util/is-emoji-description';
import { isPromise } from '../../util/is-promise';
import {
	getProductivityColorPreviewEmojis,
	getStoredProductivityColor,
	storeProductivityColor,
	type ProductivityColor,
} from '../../util/productivity-colors';
import EmojiActions from '../common/EmojiActions';
import type { OnDeleteEmoji } from '../common/EmojiDeletePreview';
import { createRecordSelectionDefault } from '../common/RecordSelectionDefault';
import { uploadEmoji } from '../common/UploadEmoji';
import { messages } from '../i18n';
import type { CategoryId } from './categories';
import CategorySelector from './CategorySelector';
import EmojiPickerFooter from './EmojiPickerFooter';
import {
	EmojiPickerVirtualListInternal as EmojiPickerList,
	type PickerListRef,
} from './EmojiPickerList';

const emojiPickerBoxShadow = token('elevation.shadow.overlay');
const emojiPickerHeight = 295;
const emojiPickerHeightWithPreview = 349; // emojiPickerHeight + emojiPickerPreviewHeight;
const emojiPickerHeightWithPreviewNew = 310;
const emojiPickerHeightWithPreviewAndPreviewErrorNew = 335;
const emojiPickerHeightDeleteRefresh = 339;
const emojiPickerWidth = 350;
const emojiPickerMinHeight = 260;
const heightOffset = 80;
// Vertical space reserved for the surrounding chrome by `maxHeight` below: mobile header is 40px
// (Jira) - 56px (Confluence and Atlas), reaction picker height is 24px with margin 6px.
const emojiPickerChromeOffset = 86;
// The smallest viewport height WCAG 1.4.10 Reflow is tested at.
const reflowMinViewportHeight = 256;

const emojiPickerNew = css({
	display: 'flex',
	flexDirection: 'column',
	justifyContent: 'space-between',
	backgroundColor: token('elevation.surface.overlay'),
	border: `${token('color.border')} ${token('border.width')} solid`,
	borderRadius: token('radius.large', '8px'),
	boxShadow: emojiPickerBoxShadow,
	height: `${emojiPickerHeight}px`,
	width: `${emojiPickerWidth}px`,
	minWidth: `${emojiPickerWidth}px`,
	maxHeight: 'calc(80vh - 86px)',
	position: 'relative',
});

// A11Y-54951 / WCAG 1.4.10 Reflow. At a 320 CSS px viewport the fixed 350px shell forced the whole
// page to scroll horizontally, and clamping it alone just moved the problem: the content was
// clipped instead. Clamp the shell to the viewport and keep a usable height floor.
// - `minWidth` has to be clamped too, because in CSS `min-width` beats `max-width`.
// - The shell is sized content-box, so the viewport budget has to leave room for its 1px border on
//   each side. Switching to border-box instead would shrink the content box below the 350px the
//   emoji grid needs and add a scrollbar at every size.
// - `calc(80vh - 86px)` collapses to ~119px at the 256 CSS px test height, which leaves no room for
//   the picker body, so fall back to the full height the 86px chrome allowance leaves at that
//   viewport. The floor can never exceed the viewport, since 256 - 86 < 256.
const emojiPickerReflow = css({
	// 2px is the shell's 1px border on each side
	width: `min(${emojiPickerWidth}px, calc(100vw - 2px))`,
	minWidth: `min(${emojiPickerWidth}px, calc(100vw - 2px))`,
	maxWidth: 'calc(100vw - 2px)',
	maxHeight: `max(calc(80vh - ${emojiPickerChromeOffset}px), ${
		reflowMinViewportHeight - emojiPickerChromeOffset
	}px)`,
});

// Applied after the per-size heights so it releases their `minHeight`, which would otherwise beat
// the clamped `maxHeight` above (a min-height always wins over a max-height) and leave the picker
// taller than the viewport. Kept separate so the per-size and upload `maxHeight` overrides are not
// clobbered.
const emojiPickerReflowMinHeight = css({
	minHeight: 0,
});

const emojiPickerWrapper = css({
	display: 'flex',
	flexDirection: 'column',
	justifyContent: 'space-between',
	flex: 1,
	minHeight: 0,
	overflow: 'hidden',
});

// Pair of `emojiPickerReflow`: once the shell is clamped, its content must stay reachable rather
// than being cut off by `overflow: hidden`, so scroll it instead. The emoji grid is a fixed
// 8 x 40px cell layout that cannot reflow any narrower, and a grid is the part of the content that
// WCAG 1.4.10 allows to keep a two-dimensional layout — so it may scroll sideways inside the
// dialog, as long as the page itself does not.
const emojiPickerWrapperReflow = css({
	overflowX: 'auto',
	overflowY: 'auto',
});

// When the "Create an emoji with Rovo" section is shown in the upload panel the
// picker needs more vertical room than the fixed upload height. Make it tall
// enough to fit the whole section without scrolling, but still let it scroll as
// a safety net on very short viewports.
const emojiPickerWrapperScrollable = css({
	overflowX: 'hidden',
	overflowY: 'auto',
});

// When the AI emoji experiment is on, grow the upload panel from its default
// height to 450px so the manual upload form + the slim "Create an emoji with
// Rovo" section are both visible without scrolling.
const withAiUploadHeight = css({
	height: '450px',
	maxHeight: 'calc(100vh - 86px)',
});

// The Rovo upload uses the medium picker height at every size, so the manual upload form and the
// Rovo section fit without scrolling. Error messages make the panel scroll.
const withAiUploadHeightMedium = css({
	height: `${emojiPickerHeightWithPreview + heightOffset}px`,
	maxHeight: 'calc(100vh - 86px)',
});

const withPreviewHeight = cssMap({
	small: {
		height: `${emojiPickerHeightWithPreview}px`,
		minHeight: `${emojiPickerMinHeight}px`,
	},
	medium: {
		height: `${emojiPickerHeightWithPreview + heightOffset}px`,
		minHeight: `${emojiPickerMinHeight + heightOffset}px`,
	},
	large: {
		height: `${emojiPickerHeightWithPreview + heightOffset * 2}px`,
		minHeight: `${emojiPickerMinHeight + heightOffset * 2}px`,
	},
});

const withUploadRefreshHeight = cssMap({
	small: {
		height: `${emojiPickerHeightWithPreviewNew}px`,
		minHeight: `${emojiPickerMinHeight}px`,
	},
	medium: {
		height: `${emojiPickerHeightWithPreviewNew + heightOffset}px`,
		minHeight: `${emojiPickerMinHeight + heightOffset}px`,
	},
	large: {
		height: `${emojiPickerHeightWithPreviewNew + heightOffset * 2}px`,
		minHeight: `${emojiPickerMinHeight + heightOffset * 2}px`,
	},
});

const withUploadRefreshAndPreviewErrorHeight = cssMap({
	small: {
		height: `${emojiPickerHeightWithPreviewAndPreviewErrorNew}px`,
		minHeight: `${emojiPickerMinHeight}px`,
	},
	medium: {
		height: `${emojiPickerHeightWithPreviewAndPreviewErrorNew + heightOffset}px`,
		minHeight: `${emojiPickerMinHeight + heightOffset}px`,
	},
	large: {
		height: `${emojiPickerHeightWithPreviewAndPreviewErrorNew + heightOffset * 2}px`,
		minHeight: `${emojiPickerMinHeight + heightOffset * 2}px`,
	},
});

const withDeleteRefreshHeight = cssMap({
	small: {
		height: `${emojiPickerHeightDeleteRefresh}px`,
		minHeight: `${emojiPickerMinHeight}px`,
	},
	medium: {
		height: `${emojiPickerHeightDeleteRefresh + heightOffset}px`,
		minHeight: `${emojiPickerMinHeight + heightOffset}px`,
	},
	large: {
		height: `${emojiPickerHeightDeleteRefresh + heightOffset * 2}px`,
		minHeight: `${emojiPickerMinHeight + heightOffset * 2}px`,
	},
});

const withoutPreviewHeight = cssMap({
	small: {
		height: `${emojiPickerHeight}px`,
		minHeight: `${emojiPickerMinHeight}px`,
	},
	medium: {
		height: `${emojiPickerHeight + heightOffset}px`,
		minHeight: `${emojiPickerMinHeight + heightOffset}px`,
	},
	large: {
		height: `${emojiPickerHeight + heightOffset * 2}px`,
		minHeight: `${emojiPickerMinHeight + heightOffset * 2}px`,
	},
});

const emojiPickerHeightNoResults = 354;
const withNoResultsRefreshHeight = cssMap({
	small: {
		height: `${emojiPickerHeightNoResults}px`,
		minHeight: `${emojiPickerMinHeight}px`,
	},
	medium: {
		height: `${emojiPickerHeightNoResults + heightOffset}px`,
		minHeight: `${emojiPickerMinHeight + heightOffset}px`,
	},
	large: {
		height: `${emojiPickerHeightNoResults + heightOffset * 2}px`,
		minHeight: `${emojiPickerMinHeight + heightOffset * 2}px`,
	},
});

const FREQUENTLY_USED_MAX = 16;

export interface PickerRefHandler {
	(ref: any): any;
}

export interface Props {
	/** The containing popup owns the dialog role and accessible name; the picker still focuses search after async load unless focus is already inside the popup. */
	hasOwningPopup?: boolean;
	/**
	 * The current Confluence page content id. When provided (and the
	 * `confluence_ai_generated_emojis` experiment is on), enables the
	 * "Create an emoji with Rovo" AI generation section in the upload flow.
	 */
	contentId?: string;
	createAnalyticsEvent?: CreateUIAnalyticsEvent;
	/**
	 * Flag to disable tone selector.
	 */
	hideToneSelector?: boolean;
	/**
	 * Element that held focus when an owning-popup picker mounted, before async load completed.
	 */
	initialActiveElement?: Element | null;
	/**
	 * Callback performed when picker reference is being set.
	 */
	onPickerRef?: PickerRefHandler;
	/**
	 * Callback to be executed when user selects an emoji.
	 */
	onSelection?: OnEmojiEvent;
	size?: PickerSize;
}

const EmojiPickerComponent = ({
	hasOwningPopup = false,
	initialActiveElement,
	onSelection,
	onPickerRef,
	hideToneSelector,
	createAnalyticsEvent,
	contentId,
	size = defaultEmojiPickerSize,
}: Props): JSX.Element => {
	const { formatMessage } = useIntl();
	const { emojiProvider, isUploadSupported } = useEmoji();
	const [filteredEmojis, setFilteredEmojis] = useState<EmojiDescription[]>([]);
	const [searchEmojis, setSearchEmojis] = useState<EmojiDescription[]>([]);
	const [frequentlyUsedEmojis, setFrequentlyUsedEmojis] = useState<EmojiDescription[]>([]);
	const [query, setQuery] = useState<string>('');
	const [dynamicCategories, setDynamicCategories] = useState<CategoryId[]>([]);
	const [selectedTone, setSelectedTone] = useState(
		!hideToneSelector ? emojiProvider.getSelectedTone() : undefined,
	);
	const [selectedProductivityColor, setSelectedProductivityColor] = useState<ProductivityColor>(
		() => getStoredProductivityColor(),
	);
	const [loading, setLoading] = useState(true);
	const [uploading, setUploading] = useState(false);
	const [selectedEmoji, setSelectedEmoji] = useState<EmojiDescription | undefined>();
	const [activeCategory, setActiveCategory] = useState<CategoryId | null>(null);
	const [disableCategories, setDisableCategories] = useState(false);
	const [uploadErrorMessage, setUploadErrorMessage] = useState<MessageDescriptor | undefined>();
	const [hasUploadPreviewError, setHasUploadPreviewError] = useState(false);
	const [emojiToDelete, setEmojiToDelete] = useState<EmojiDescription | undefined>();
	const [toneEmoji, setToneEmoji] = useState<OptionalEmojiDescriptionWithVariations | undefined>();
	const [activeAtlassianSubcategory, setActiveAtlassianSubcategory] = useState<string | null>(null);

	const emojiPickerList = useMemo(() => createRef<PickerListRef>(), []);
	const openTime = useRef(0);
	const isMounting = useRef(true);
	const lastNonSearchCategory = useRef<CategoryId | null>(activeCategory);
	const previousEmojiProvider = useRef(emojiProvider);
	const isProgrammaticScroll = useRef(false);
	const pickerRef = useRef<HTMLDivElement | null>(null);
	const setPickerRef = useCallback(
		(el: HTMLDivElement | null) => {
			pickerRef.current = el;
			onPickerRef?.(el);
		},
		[onPickerRef],
	);
	const currentUser = useMemo(() => {
		return emojiProvider.getCurrentUser();
	}, [emojiProvider]);
	const isMounted = useIsMounted();

	const fireAnalytics = useCallback(
		(analyticsEvent: AnalyticsEventPayload) => {
			if (createAnalyticsEvent) {
				createAndFireEventInElementsChannel(analyticsEvent)(createAnalyticsEvent);
			}
		},
		[createAnalyticsEvent],
	);

	const onEmojiActiveLegacy = useCallback(
		(emojiId?: EmojiId, emoji?: EmojiDescription) => {
			if (!selectedEmoji || selectedEmoji.id !== emojiId?.id) {
				setSelectedEmoji(emoji);
			}
		},
		[selectedEmoji],
	);
	// Keeps its identity when the selected emoji changes, so hovering or focusing an emoji
	// does not rebuild every row in the list.
	const onEmojiActiveStable = useCallback((emojiId?: EmojiId, emoji?: EmojiDescription) => {
		setSelectedEmoji((current) => (!current || current.id !== emojiId?.id ? emoji : current));
	}, []);
	const onEmojiActive = isExperimentEnabled('platform_emoji_reduce_rerenders')
		? onEmojiActiveStable
		: onEmojiActiveLegacy;

	const uploadEnabled = isUploadSupported && !uploading;
	const onEmojiLeave = useCallback(() => {
		if (uploadEnabled) {
			setSelectedEmoji(undefined);
		}
	}, [uploadEnabled]);

	const onCategoryActivated = useCallback(
		(category: CategoryId | null) => {
			// Ignore scroll-driven category changes while a programmatic reveal()
			// scroll is in progress — they would flicker the indicator through
			// intermediate categories before landing on the correct one.
			if (isProgrammaticScroll.current) {
				return;
			}
			// Ignore scroll-driven category changes while the upload or delete screen is open
			if (uploading || emojiToDelete) {
				return;
			}
			if (activeCategory !== category) {
				setActiveCategory(category);
				if (!query) {
					lastNonSearchCategory.current = category;
				}
			}
		},
		[activeCategory, uploading, emojiToDelete, query],
	);

	const calculateElapsedTime = () => {
		return Date.now() - openTime.current;
	};

	const onDynamicCategoryChange = useCallback((categories: CategoryId[]) => {
		setDynamicCategories(categories);
	}, []);

	const onUploadCancelled = useCallback(() => {
		batchedUpdates(() => {
			setUploading(false);
			setUploadErrorMessage(undefined);
		});
		fireAnalytics(uploadCancelButton());
		if (fg('platform_ally_emoji_fixes_various')) {
			setTimeout(() => {
				getDocument()?.getElementById('add-custom-emoji')?.focus();
			}, 0);
		}
	}, [fireAnalytics]);

	const getDynamicCategories = useCallback((): Promise<CategoryId[]> => {
		if (!emojiProvider.calculateDynamicCategories) {
			return Promise.resolve([]);
		}

		return emojiProvider.calculateDynamicCategories() as Promise<CategoryId[]>;
	}, [emojiProvider]);

	/**
	 * Calculate and set the new state of the component in response to the list of emoji changing for some reason (a search has returned
	 * or the frequently used emoji have updated.)
	 */
	const setStateAfterEmojiChange = useCallback(
		({
			searchQuery,
			emojiToRender,
			searchEmoji,
			frequentEmoji,
		}: {
			emojiToRender?: EmojiDescription[];
			frequentEmoji?: EmojiDescription[];
			searchEmoji?: EmojiDescription[];
			searchQuery?: string;
		}) => {
			// Only enable categories for full emoji list (non-search)
			const disableCategories = !!searchQuery;
			if (!disableCategories && emojiToRender && emojiToRender.length !== filteredEmojis.length) {
				getDynamicCategories().then((categories) => {
					onDynamicCategoryChange(categories);
				});
			}

			if (emojiToRender && !containsEmojiId(emojiToRender, selectedEmoji)) {
				batchedUpdates(() => {
					setSelectedEmoji(undefined);
				});
			}
			batchedUpdates(() => {
				if (emojiToRender) {
					setFilteredEmojis(emojiToRender);
				}

				if (searchEmoji) {
					setSearchEmojis(searchEmoji);
				}

				if (frequentEmoji) {
					setFrequentlyUsedEmojis(frequentEmoji);
				}

				setLoading(false);
				setDisableCategories(disableCategories);
			});
		},
		[filteredEmojis.length, getDynamicCategories, onDynamicCategoryChange, selectedEmoji],
	);

	const onFrequentEmojiResult = useCallback(
		(frequentEmoji: EmojiDescription[]): void => {
			// change the category of each of the featured emoji
			const visibleFrequentEmoji = filterHiddenEmojis(frequentEmoji);
			const recategorised = visibleFrequentEmoji.map((emoji) => {
				const clone = JSON.parse(JSON.stringify(emoji));
				clone.category = frequentCategory;
				return clone;
			});

			setStateAfterEmojiChange({
				frequentEmoji: recategorised,
			});
		},
		[setStateAfterEmojiChange],
	);

	const onSearchResult = useCallback(
		(searchResults: EmojiSearchResult): void => {
			const frequentlyUsedEmoji = frequentlyUsedEmojis || [];
			const searchQuery = searchResults.query || '';
			const visibleSearchEmojis = filterHiddenEmojis(searchResults.emojis);

			/**
			 * If there is no user search in the EmojiPicker then it should display all emoji received from the EmojiRepository and should
			 * also include a special category of most frequently used emoji (if there are any). This method decides if we are in this 'no search'
			 * state and appends the frequent emoji if necessary.
			 */
			let emojiToRender: EmojiDescription[];
			if (!frequentlyUsedEmoji.length || query) {
				emojiToRender = visibleSearchEmojis;
			} else {
				emojiToRender = [...visibleSearchEmojis, ...frequentlyUsedEmoji];
			}

			setStateAfterEmojiChange({
				searchQuery,
				emojiToRender,
				searchEmoji: visibleSearchEmojis,
			});

			fireAnalytics(
				pickerSearchedEvent({
					queryLength: searchQuery.length,
					numMatches: visibleSearchEmojis.length,
				}),
			);
		},
		[frequentlyUsedEmojis, query, setStateAfterEmojiChange, fireAnalytics],
	);

	const onProviderChange: OnEmojiProviderChange = useMemo(() => {
		return {
			result: onSearchResult,
		};
	}, [onSearchResult]);

	/**
	 * Updates the emoji displayed by the picker. If there is no query specified then we expect to retrieve all emoji for display,
	 * by category, in the picker. This differs from when there is a query in which case we expect to receive a sorted result matching
	 * the search.
	 */
	const updateEmojis = useCallback(
		(query?: string, options?: SearchOptions) => {
			// if the query is empty then we want the emoji to be in service defined order, unless specified otherwise
			// and we want emoji for the 'frequently used' category to be refreshed as well.
			if (!query) {
				if (!options) {
					options = {};
				}

				if (!options.sort) {
					options.sort = SearchSort.None;
				}

				// take a copy of search options so that the frequently used can be limited to 16 without affecting the full emoji query
				const frequentOptions: SearchOptions = {
					...options,
					sort: SearchSort.None,
					limit: FREQUENTLY_USED_MAX,
				};

				emojiProvider.getFrequentlyUsed(frequentOptions).then(onFrequentEmojiResult);
			}
			emojiProvider.filter(query, options);
		},
		[emojiProvider, onFrequentEmojiResult],
	);

	const onToneSelected = useCallback(
		(toneValue: ToneSelection) => {
			emojiProvider.setSelectedTone(toneValue);
			updateEmojis(query, { skinTone: toneValue });
			setSelectedTone(toneValue);
		},
		[emojiProvider, query, updateEmojis],
	);

	const onToneSelectorCancelled = useCallback(() => {
		fireAnalytics(toneSelectorClosedEvent());
	}, [fireAnalytics]);

	const onProductivityColorSelected = useCallback((color: ProductivityColor) => {
		setSelectedProductivityColor(color);
		storeProductivityColor(color);
	}, []);

	const onSelectWrapper = useCallback(
		(emojiId: EmojiId, emoji: OptionalEmojiDescription, event?: SyntheticEvent): void => {
			if (onSelection) {
				onSelection(emojiId, emoji, event);
				fireAnalytics(
					pickerClickedEvent({
						duration: calculateElapsedTime(),
						emojiId: emojiId?.id || '',
						category: (emoji && emoji.category) || '',
						type: (emoji && emoji.type) || '',
						queryLength: (query && query.length) || 0,
					}),
				);
			}
		},
		[fireAnalytics, onSelection, query],
	);

	const onCategorySelected = useCallback(
		(categoryId: CategoryId | null) => {
			if (!categoryId) {
				return;
			}

			if (uploading) {
				setUploading(false);
				setUploadErrorMessage(undefined);
			}
			if (emojiToDelete) {
				setEmojiToDelete(undefined);
			}

			emojiProvider.findInCategory(categoryId).then((emojisInCategory) => {
				if (!disableCategories) {
					let newSelectedEmoji: EmojiDescription | undefined;
					const visibleEmojisInCategory = filterHiddenEmojis(emojisInCategory || []);
					if (visibleEmojisInCategory.length > 0) {
						// @ts-expect-error - TS2345 - Value may be undefined.
						newSelectedEmoji = getEmojiVariation(visibleEmojisInCategory[0], {
							skinTone: selectedTone,
						});
					}

					if (emojiPickerList.current) {
						isProgrammaticScroll.current = true;
						emojiPickerList.current.reveal(categoryId, true);
						// Clear the flag after the scroll animation has settled.
						setTimeout(() => {
							isProgrammaticScroll.current = false;
						}, 300);
					}

					batchedUpdates(() => {
						setActiveCategory(categoryId);
						setSelectedEmoji(newSelectedEmoji);
					});
					fireAnalytics(categoryClickedEvent({ category: categoryId }));
				}
			});
		},
		[
			disableCategories,
			emojiPickerList,
			emojiProvider,
			fireAnalytics,
			selectedTone,
			uploading,
			emojiToDelete,
		],
	);

	const recordUsageOnSelection = useMemo(
		() =>
			createRecordSelectionDefault(emojiProvider, onSelectWrapper, (analytic) =>
				fireAnalytics(analytic(SearchSourceTypes.PICKER)),
			),
		[emojiProvider, fireAnalytics, onSelectWrapper],
	);

	const formattedErrorMessage = useMemo(
		() => (uploadErrorMessage ? <FormattedMessage {...uploadErrorMessage} /> : null),
		[uploadErrorMessage],
	);

	const onFileChooserClicked = useCallback(() => {
		fireAnalytics(selectedFileEvent());
	}, [fireAnalytics]);

	const scrollToTopOfList = useCallback(() => {
		emojiPickerList.current?.scrollToTop();
	}, [emojiPickerList]);

	const onSearch = useCallback(
		(searchQuery: string) => {
			const options = {
				skinTone: selectedTone,
				source: SearchSourceTypes.PICKER,
			};
			if (searchQuery !== query) {
				// Capture the active category before entering search so we can keep it highlighted
				if (!query && searchQuery) {
					lastNonSearchCategory.current = activeCategory;
				}
				setQuery(searchQuery);
			}

			updateEmojis(searchQuery, options);

			if (filteredEmojis.length > 0) {
				// scroll to top when search, which is search results section
				scrollToTopOfList();
			}
		},
		[activeCategory, query, filteredEmojis, selectedTone, updateEmojis, scrollToTopOfList],
	);

	// When the upload screen is open, intercept any file drag at the window level so it
	// cannot reach underlying page drop handlers (e.g. the Confluence editor).
	useEffect(() => {
		if (!uploading) {
			return;
		}

		const body = getDocument()?.body;
		if (!body) {
			return;
		}

		// Register a full-page drop target on document.body and a monitor using
		// pragmatic-drag-and-drop so that file drops are intercepted before reaching
		// any underlying native DOM handlers (e.g. the Confluence editor).
		// The FileChooser's own drop target (registered on pickerRef) takes priority
		// over the body target for drops inside the picker.
		const cleanup = combine(
			dropTargetForExternal({
				element: body,
				canDrop: containsFiles,
			}),
			monitorForExternal({
				onDragStart: () => preventUnhandled.start(),
				onDrop: () => preventUnhandled.stop(),
			}),
		);

		return () => {
			preventUnhandled.stop();
			cleanup();
		};
	}, [uploading]);

	const onOpenUpload = useCallback(() => {
		// Prime upload token so it's ready when the user adds
		if (supportsUploadFeature(emojiProvider)) {
			emojiProvider.prepareForUpload();
		}
		batchedUpdates(() => {
			setUploadErrorMessage(undefined);
			setHasUploadPreviewError(false);
			setUploading(true);
		});
		fireAnalytics(uploadBeginButton());
	}, [emojiProvider, fireAnalytics]);

	const scrollToUploadedEmoji = useCallback(
		(emojiDescription: EmojiDescription) => {
			if (emojiPickerList.current) {
				// Wait a tick to ensure repaint and updated height for picker list
				window.setTimeout(() => {
					emojiPickerList.current?.scrollToRecentlyUploaded(emojiDescription, false);
				}, 0);
			}
		},
		[emojiPickerList],
	);

	const onUploadEmoji = useCallback(
		async (upload: EmojiUpload, retry: boolean) => {
			fireAnalytics(uploadConfirmButton({ retry }));
			const errorSetter = (message?: MessageDescriptor) => {
				setUploadErrorMessage(message);
			};
			const onSuccess = (emojiDescription: EmojiDescription) => {
				batchedUpdates(() => {
					setActiveCategory(customCategory);
					setSelectedEmoji(emojiDescription);
					setUploading(false);
				});
				scrollToUploadedEmoji(emojiDescription);
			};

			const uploadShortName = `:${upload.name.toLowerCase()}:`;
			const existing = await emojiProvider.findByShortName(uploadShortName);
			if (existing) {
				errorSetter(messages.emojiDuplicateName);
				return;
			}

			uploadEmoji(upload, emojiProvider, errorSetter, onSuccess, fireAnalytics, retry);
		},
		[emojiProvider, fireAnalytics, scrollToUploadedEmoji],
	);

	const onTriggerDelete = useCallback(
		(_emojiId?: EmojiId, emoji?: EmojiDescription) => {
			if (_emojiId) {
				fireAnalytics(deleteBeginEvent({ emojiId: _emojiId.id }));
				setEmojiToDelete(emoji);
			}
		},
		[fireAnalytics],
	);

	const onCloseDelete = useCallback(() => {
		fireAnalytics(
			deleteCancelEvent({
				emojiId: emojiToDelete && emojiToDelete.id,
			}),
		);
		setEmojiToDelete(undefined);
	}, [emojiToDelete, fireAnalytics]);

	const onDeleteEmoji = useCallback(
		(emoji: EmojiDescription): Promise<boolean> => {
			fireAnalytics(
				deleteConfirmEvent({
					emojiId: emojiToDelete && emojiToDelete.id,
				}),
			);
			return emojiProvider.deleteSiteEmoji(emoji).then((success) => {
				if (success) {
					updateEmojis(query, { skinTone: selectedTone });
				}
				return success;
			});
		},
		[emojiProvider, emojiToDelete, fireAnalytics, query, selectedTone, updateEmojis],
	);

	const onComponentDidMount = useCallback(() => {
		emojiProvider.subscribe(onProviderChange);
		onSearch(query);
		if (!hideToneSelector) {
			const toneEmoji = getToneEmoji(emojiProvider);
			if (isPromise<OptionalEmojiDescriptionWithVariations>(toneEmoji)) {
				toneEmoji.then((emoji) => setToneEmoji(emoji));
			} else if (toneEmoji === undefined || isEmojiDescription(toneEmoji)) {
				setToneEmoji(toneEmoji);
			}
		}
	}, [emojiProvider, hideToneSelector, onProviderChange, onSearch, query]);

	if (isMounting.current) {
		// componentWillMount equivalent
		ufoExperiences['emoji-picker-opened'].success();
		openTime.current = Date.now();
		fireAnalytics(openedPickerEvent());
		isMounting.current = false;
	}

	// stop all key propagation to other event listeners
	const suppressKeyPress = (e: React.KeyboardEvent<HTMLDivElement>) => {
		// Allow escape key to propagate so parent components can handle it (behind feature gate)
		if (e.key === 'Escape' || e.key === 'Esc') {
			return;
		}

		e.stopPropagation();
		// We prevent default for enter keypresses
		// since products like Bitbucket might have parent forms
		// that listen for keydown events to trigger form submission
		// https://product-fabric.atlassian.net/browse/ED-19532
		if (
			e.key === KeyboardKeys.Enter &&
			!(
				// eslint-disable-next-line @atlaskit/platform/no-preconditioning -- Existing violation exposed by feature-gate subpath linting.
				fg('platform_ally_emoji_fixes_various') &&
				e.target instanceof HTMLButtonElement &&
				e.target.type === 'button'
			)
		) {
			e.preventDefault();
		}
	};

	useEffect(() => {
		// componentDidMount logic
		if (!isMounted) {
			onComponentDidMount();
		}
	}, [onComponentDidMount, isMounted]);

	useEffect(() => {
		previousEmojiProvider.current.unsubscribe(onProviderChange);
		previousEmojiProvider.current = emojiProvider;

		emojiProvider.subscribe(onProviderChange);

		return () => {
			emojiProvider.unsubscribe(onProviderChange);
		};
	}, [emojiProvider, onProviderChange]);

	useEffect(() => {
		if (!frequentlyUsedEmojis.length || query) {
			setFilteredEmojis(searchEmojis);
		} else {
			setFilteredEmojis([...searchEmojis, ...frequentlyUsedEmojis]);
		}
	}, [frequentlyUsedEmojis, query, searchEmojis]);

	useEffect(() => {
		// Fire analytics on component unmount
		return () => {
			fireAnalytics(closedPickerEvent({ duration: calculateElapsedTime() }));
			ufoExperiences['emoji-picker-opened'].abort({
				metadata: {
					source: 'EmojiPickerComponent',
					reason: 'unmount',
				},
			});
			ufoExperiences['emoji-searched'].abort({
				metadata: {
					source: 'EmojiPickerComponent',
					reason: 'unmount',
				},
			});
		};
	}, [fireAnalytics]);

	useEffect(() => {
		// Unsubscribe emojiProvider on component unmount
		return () => {
			emojiProvider.unsubscribe(onProviderChange);
		};
	}, [emojiProvider, onProviderChange]);

	const isSearchOnTop =
		fg('platform_emoji_search_top') || isExperimentEnabled('platform_editor_slash_command');
	const isUploadOrDeleteOpen = uploading || !!emojiToDelete;

	// The search row's results count and productivity colour control use these
	const visibleEmojis = useMemo(
		() => (isSearchOnTop ? filterHiddenEmojis(filteredEmojis) : []),
		[isSearchOnTop, filteredEmojis],
	);
	const productivityColorPreviewEmojis = useMemo(
		() => (isSearchOnTop ? getProductivityColorPreviewEmojis(visibleEmojis) : {}),
		[isSearchOnTop, visibleEmojis],
	);

	// The list is always mounted alongside the actions, and owns the delete focus restore
	const onCloseDeleteFromActions = useCallback(() => {
		emojiPickerList.current?.closeDelete();
	}, [emojiPickerList]);

	const onDeleteEmojiFromActions: OnDeleteEmoji = useCallback(
		(emoji) => emojiPickerList.current?.deleteEmoji(emoji) ?? Promise.resolve(false),
		[emojiPickerList],
	);

	// Search is the first interactive element, so it gets focus when the picker opens. Later remounts
	// (after the upload or delete panel closes) do not take focus.
	const shouldFocusSearch = useRef(true);
	useEffect(() => {
		shouldFocusSearch.current = false;
	}, []);

	const showPreview = !uploading;
	const shouldRenderFooter =
		showPreview &&
		!emojiToDelete &&
		!(query && filteredEmojis.length === 0) &&
		(Boolean(selectedEmoji) || uploadEnabled);
	const useFooterSpaceForList =
		showPreview &&
		!selectedEmoji &&
		!uploadEnabled &&
		!emojiToDelete &&
		!(query && filteredEmojis.length === 0);

	// When the AI emoji section is shown in the upload panel, grow the picker so
	// the section isn't clipped by the fixed upload height.
	const showAiUpload =
		uploading && !!contentId && isExperimentEnabled('confluence_ai_generated_emojis');

	return (
		<div
			css={[
				emojiPickerNew,
				// Must sit before the height overrides below so they keep precedence over its maxHeight
				fg('platform_ally_emoji_fixes_various_2') && emojiPickerReflow,
				!!emojiToDelete
					? isSearchOnTop
						? withPreviewHeight[size]
						: withDeleteRefreshHeight[size]
					: uploading
						? isSearchOnTop
							? withPreviewHeight[size]
							: hasUploadPreviewError
								? withUploadRefreshAndPreviewErrorHeight[size]
								: withUploadRefreshHeight[size]
						: query && filteredEmojis.length === 0
							? isSearchOnTop && isUploadSupported
								? withPreviewHeight[size]
								: withNoResultsRefreshHeight[size]
							: showPreview
								? withPreviewHeight[size]
								: withoutPreviewHeight[size],
				// Override the fixed upload height when the AI section is present.
				showAiUpload && !isSearchOnTop && withAiUploadHeight,
				showAiUpload && isSearchOnTop && withAiUploadHeightMedium,
				// Must come after every height override so it releases their minHeight
				fg('platform_ally_emoji_fixes_various_2') && emojiPickerReflowMinHeight,
			]}
			ref={setPickerRef}
			data-emoji-picker-container
			role={hasOwningPopup ? undefined : 'dialog'}
			aria-label={hasOwningPopup ? undefined : formatMessage(messages.emojiPickerTitle)}
			aria-modal={hasOwningPopup ? undefined : true}
		>
			<div
				role={fg('platform_ally_emoji_fixes_various') ? undefined : 'presentation'}
				onKeyPress={suppressKeyPress}
				onKeyUp={suppressKeyPress}
				onKeyDown={suppressKeyPress}
				css={[
					emojiPickerWrapper,
					showAiUpload && emojiPickerWrapperScrollable,
					fg('platform_ally_emoji_fixes_various_2') && emojiPickerWrapperReflow,
				]}
			>
				{isSearchOnTop && (
					<EmojiActions
						selectedTone={selectedTone}
						onToneSelected={onToneSelected}
						onToneSelectorCancelled={onToneSelectorCancelled}
						toneEmoji={toneEmoji}
						activeCategoryId={activeCategory}
						activeAtlassianSubcategory={activeAtlassianSubcategory}
						productivityColorPreviewEmojis={productivityColorPreviewEmojis}
						selectedProductivityColor={selectedProductivityColor}
						uploading={uploading}
						uploadEnabled={uploadEnabled}
						emojiToDelete={emojiToDelete}
						initialUploadName={query}
						uploadErrorMessage={formattedErrorMessage}
						onUploadPreviewErrorChange={setHasUploadPreviewError}
						onUploadCancelled={onUploadCancelled}
						onUploadEmoji={onUploadEmoji}
						onCloseDelete={onCloseDeleteFromActions}
						onDeleteEmoji={onDeleteEmojiFromActions}
						onFileChooserClicked={onFileChooserClicked}
						onOpenUpload={onOpenUpload}
						onProductivityColorSelected={onProductivityColorSelected}
						query={query}
						onChange={onSearch}
						resultsCount={visibleEmojis.length}
						contentId={contentId}
						fireAnalytics={fireAnalytics}
						focusSearch={shouldFocusSearch.current}
						hasOwningPopup={hasOwningPopup}
						initialActiveElement={initialActiveElement}
					/>
				)}
				{!(isSearchOnTop && isUploadOrDeleteOpen) && (
					<CategorySelector
						activeCategoryId={uploading || emojiToDelete ? null : activeCategory}
						dynamicCategories={dynamicCategories}
						disableCategories={disableCategories}
						onCategorySelected={onCategorySelected}
					/>
				)}
				<EmojiPickerList
					emojis={filteredEmojis}
					currentUser={currentUser}
					onEmojiSelected={recordUsageOnSelection}
					onEmojiActive={onEmojiActive}
					onEmojiLeave={onEmojiLeave}
					onEmojiDelete={onTriggerDelete}
					onCategoryActivated={onCategoryActivated}
					onAtlassianSubcategoryChange={setActiveAtlassianSubcategory}
					onSearch={onSearch}
					query={query}
					selectedTone={selectedTone}
					selectedProductivityColor={selectedProductivityColor}
					loading={loading}
					ref={emojiPickerList}
					initialUploadName={query}
					onToneSelected={onToneSelected}
					onToneSelectorCancelled={onToneSelectorCancelled}
					onProductivityColorSelected={onProductivityColorSelected}
					toneEmoji={toneEmoji}
					uploading={uploading}
					emojiToDelete={emojiToDelete}
					uploadErrorMessage={formattedErrorMessage}
					uploadEnabled={uploadEnabled}
					onUploadEmoji={onUploadEmoji}
					onUploadCancelled={onUploadCancelled}
					onUploadPreviewErrorChange={setHasUploadPreviewError}
					onDeleteEmoji={onDeleteEmoji}
					onCloseDelete={onCloseDelete}
					onFileChooserClicked={onFileChooserClicked}
					onOpenUpload={onOpenUpload}
					size={size}
					activeCategoryId={activeCategory}
					useFooterSpaceForList={useFooterSpaceForList}
					contentId={contentId}
					fireAnalytics={fireAnalytics}
				/>
				{shouldRenderFooter && (
					<EmojiPickerFooter
						selectedEmoji={selectedEmoji}
						uploadEnabled={uploadEnabled}
						onOpenUpload={onOpenUpload}
					/>
				)}
			</div>
		</div>
	);
};

const _default_1: MemoExoticComponent<
	({ onSelection, onPickerRef, hideToneSelector, createAnalyticsEvent, size }: Props) => JSX.Element
> = memo(EmojiPickerComponent);
export default _default_1;
