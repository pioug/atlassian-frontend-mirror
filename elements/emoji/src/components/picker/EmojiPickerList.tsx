import React, {
	useCallback,
	useEffect,
	useImperativeHandle,
	useMemo,
	useRef,
	useState,
} from 'react';

import type { VirtualItem as VirtualItemContext } from '@tanstack/react-virtual';

import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import { EmojiPickerListContextProvider } from '../../context/EmojiPickerListContext';
import type { EmojiDescription } from '../../types';
import {
	customCategory,
	defaultEmojiPickerSize,
	emojiPickerPreviewHeight,
	searchCategory,
	yourUploadsCategory,
} from '../../util/constants';
import { filterHiddenEmojis } from '../../util/filter-hidden-emojis';
import { getProductivityColorPreviewEmojis } from '../../util/productivity-colors';
import EmojiActions from '../common/EmojiActions';
import type { OnDeleteEmoji } from '../common/EmojiDeletePreview';
import { type CategoryGroupKey, type CategoryId } from './categories';
import { CategoryHeadingItem } from './CategoryHeadingItem';
import type { Props as CategoryHeadingProps } from './EmojiPickerCategoryHeading';
import type { Props as EmojiRowProps } from './EmojiPickerEmojiRow';
import { emojiPickerHeightOffset } from './emojiPickerHeightOffset';
import type { PickerListRef, Props } from './EmojiPickerListTypes';
import { sizes } from './EmojiPickerSizes';
import EmojiPickerTabPanel from './EmojiPickerTabPanel';
import type { VirtualItem } from './EmojiPickerVirtualItems';
import { EmojisRowItem } from './EmojisRowItem';
import { scrollToRow } from './scrollToRow';
import { atlassianCategory, useEmojiPickerVirtualItems } from './useEmojiPickerVirtualItems';
import { virtualItemRenderer } from './virtualItemRenderer';
import { type ListRef, VirtualList } from './VirtualList';

export type { OnSearch, PickerListRef, Props, State } from './EmojiPickerListTypes';

/**
 * Test id for wrapper Emoji Picker List div
 */
export const RENDER_EMOJI_PICKER_LIST_TESTID = 'render-emoji-picker-list';

const noop = () => {};

export const EmojiPickerVirtualListInternal: React.ForwardRefExoticComponent<
	Props & React.RefAttributes<PickerListRef>
> = React.forwardRef<PickerListRef, Props>((props, ref) => {
	const {
		emojis,
		currentUser,
		onEmojiSelected = noop,
		onEmojiActive = noop,
		onEmojiLeave,
		onEmojiDelete = noop,
		onCategoryActivated = noop,
		onAtlassianSubcategoryChange,
		onSearch = noop,
		size = defaultEmojiPickerSize,
		query,
		loading,
		selectedTone,
		onToneSelected,
		onToneSelectorCancelled,
		toneEmoji,
		uploading,
		uploadEnabled,
		emojiToDelete,
		initialUploadName,
		uploadErrorMessage,
		onUploadCancelled,
		onUploadEmoji,
		onUploadPreviewErrorChange,
		onDeleteEmoji,
		onCloseDelete,
		onFileChooserClicked,
		onOpenUpload,
		onProductivityColorSelected,
		activeCategoryId,
		selectedProductivityColor,
		useFooterSpaceForList,
		contentId,
		fireAnalytics,
	} = props;

	const listRef = useRef<ListRef>(null);
	// id of emoji that should regain focus after the delete preview is cancelled
	const emojiToRestoreFocusRef = useRef<string | undefined>();
	// whether delete has been confirmed, so closing the delete preview is not a cancel
	const isDeletingEmojiRef = useRef(false);
	const [activeAtlassianSubcategory, setActiveAtlassianSubcategory] = useState<string | null>(null);
	const visibleEmojis = useMemo(() => filterHiddenEmojis(emojis), [emojis]);
	const productivityColorPreviewEmojis = useMemo(
		() => getProductivityColorPreviewEmojis(visibleEmojis),
		[visibleEmojis],
	);

	useEffect(() => {
		if (fg('platform_emoji_search_top') || isExperimentEnabled('platform_editor_slash_command')) {
			onAtlassianSubcategoryChange?.(activeAtlassianSubcategory);
		}
	}, [activeAtlassianSubcategory, onAtlassianSubcategoryChange]);

	const {
		categoriesChanged,
		categoryTracker,
		lastYourUploadsRow,
		setCategoriesChanged,
		virtualItems,
	} = useEmojiPickerVirtualItems({
		currentUser,
		loading,
		onEmojiActive,
		onEmojiDelete,
		onEmojiLeave,
		onEmojiSelected,
		onOpenUpload,
		query,
		selectedProductivityColor,
		selectedTone,
		uploadEnabled,
		visibleEmojis,
	});

	const findAtlassianSubcategoryToActivate = useCallback(
		(startIndex: number) => {
			const row = virtualItems[startIndex];
			if (row instanceof CategoryHeadingItem && row.props.id === atlassianCategory) {
				const nextAtlassianEmojiRow = virtualItems
					.slice(startIndex + 1)
					.find(
						(item): item is EmojisRowItem =>
							item instanceof EmojisRowItem && item.props.category === atlassianCategory,
					);
				return nextAtlassianEmojiRow?.props.title || row.props.title;
			}
			if (row instanceof EmojisRowItem && row.props.category === atlassianCategory) {
				return row.props.title;
			}
			return null;
		},
		[virtualItems],
	);

	/**
	 * onRowsRendered callback function
	 *
	 * Check the category of top of rendered row and inform category selector to change active category
	 * Rove index of emoji picker list
	 */
	const onRowsRendered = useCallback(
		(indexes: { startIndex: number }) => {
			const { startIndex } = indexes;
			const rowItem = virtualItems[startIndex];
			const list = listRef.current;

			// update tabIndex manually, startIndex is not 0 based here
			if (rowItem instanceof CategoryHeadingItem) {
				// if top of row rendered is category heading, update tabIndex for the next emoji row
				list?.updateFocusIndex(startIndex + 1);
			} else if (rowItem instanceof EmojisRowItem) {
				// if top of row rendered is emoji row, update it's tabIndex.
				list?.updateFocusIndex(startIndex);
			}

			if (!query) {
				// Calculate category in view - only relevant if categories shown, i.e. no query
				const currentCategory = findCategoryToActivate(rowItem);
				const currentAtlassianSubcategory = findAtlassianSubcategoryToActivate(startIndex);
				if (activeAtlassianSubcategory !== currentAtlassianSubcategory) {
					setActiveAtlassianSubcategory(currentAtlassianSubcategory);
				}
				if (currentCategory !== null && activeCategoryId !== currentCategory) {
					if (onCategoryActivated) {
						onCategoryActivated(currentCategory);
					}
				}
			}
		},
		[
			virtualItems,
			query,
			activeAtlassianSubcategory,
			activeCategoryId,
			findAtlassianSubcategoryToActivate,
			onCategoryActivated,
		],
	);

	const findCategoryToActivate = (
		row: VirtualItem<CategoryHeadingProps | EmojiRowProps | {}> | undefined,
	) => {
		let category: CategoryGroupKey | null = null;
		if (row instanceof CategoryHeadingItem) {
			category = row.props.id;
		} else if (row instanceof EmojisRowItem) {
			category = row.props.category;
		}
		// your uploads is rendered, take it as upload category, so could be highlighted in category selector
		if (category === yourUploadsCategory) {
			return customCategory;
			// search results is rendered, return null so won't be highlighted for category selector
		} else if (category === searchCategory) {
			return null;
		}
		return category;
	};

	const rowSize = (index: number) => virtualItems[index]?.height || sizes.categoryHeadingHeight;

	const renderRow = (context: VirtualItemContext) => {
		return virtualItemRenderer(virtualItems, context);
	};

	/**
	 * After deleting emoji, we'll update the focus index to the first emoji of last row of your uploads, so when user navigate back focus will still work
	 * if last emoji in your uploads is deleted, the updated focus index will be outdated, as there will be no your uploads section
	 * however, it'll trigger onChange from VirtualList, which will update focus index automatically for us
	 */
	const handleOnCloseDelete = () => {
		const list = listRef.current;
		list?.updateFocusIndex(lastYourUploadsRow);
		if (
			// eslint-disable-next-line @atlaskit/platform/no-preconditioning -- Existing violation exposed by feature-gate subpath linting.
			fg('platform_ally_emoji_fixes_various') &&
			emojiToDelete?.id &&
			!isDeletingEmojiRef.current
		) {
			// delete was cancelled, restore focus to that emoji's delete button once the preview closes
			emojiToRestoreFocusRef.current = emojiToDelete.id;
		}
		isDeletingEmojiRef.current = false;
		onCloseDelete();
	};

	const handleOnDeleteEmoji: OnDeleteEmoji = (emoji) => {
		isDeletingEmojiRef.current = true;
		return onDeleteEmoji(emoji).then((success) => {
			if (!success) {
				// deletion failed and the delete preview stays open, so a later cancel should still restore focus
				isDeletingEmojiRef.current = false;
			}
			return success;
		});
	};

	const findEmojiRowAndColumnById = (emojiId: string | undefined, deletableOnly = false) => {
		let columnIndex = -1;
		// for most of cases, it'd be in first emoji row, so should be quite fast to find in real world
		let rowIndex = virtualItems.findIndex((rowItem) => {
			if (rowItem instanceof EmojisRowItem) {
				if (deletableOnly && !rowItem.props.showDelete) {
					return false;
				}
				// find uploaded emoji in each emoji row
				columnIndex = rowItem.props.emojis.findIndex((emoji) => emoji.id === emojiId);
				return columnIndex !== -1;
			}
			return false;
		});
		return {
			rowIndex,
			columnIndex,
		};
	};

	/**
	 * Scrolls to a category in the list view
	 */
	useImperativeHandle(ref, () => {
		return {
			closeDelete() {
				handleOnCloseDelete();
			},

			deleteEmoji(emoji: EmojiDescription) {
				return fg('platform_ally_emoji_fixes_various')
					? handleOnDeleteEmoji(emoji)
					: onDeleteEmoji(emoji);
			},

			reveal(category: CategoryId, preferYourUploads = false) {
				const row =
					preferYourUploads && category === customCategory
						? (categoryTracker.getRow(yourUploadsCategory) ?? categoryTracker.getRow(category))
						: categoryTracker.getRow(category);
				scrollToRow(listRef, row);
			},

			scrollToBottom() {
				scrollToRow(listRef, virtualItems.length);
			},

			scrollToTop() {
				scrollToRow(listRef, 0);
			},

			scrollToRow(index?: number) {
				scrollToRow(listRef, index);
			},

			scrollToRecentlyUploaded(uploadedEmoji: EmojiDescription, shouldFocus = true) {
				// when search results is shown
				if (query) {
					const { rowIndex, columnIndex } = findEmojiRowAndColumnById(uploadedEmoji.id);
					if (rowIndex !== -1) {
						if (shouldFocus) {
							listRef.current?.scrollToEmojiAndFocus(rowIndex, columnIndex);
						} else {
							listRef.current?.scrollToRow(rowIndex);
						}
					}
				} else {
					// when seeing all emojis
					const row = lastYourUploadsRow;
					if (row > 0) {
						if (shouldFocus) {
							listRef.current?.scrollToRowAndFocusLastEmoji(lastYourUploadsRow);
						} else {
							listRef.current?.scrollToRow(lastYourUploadsRow);
						}
					}
				}
			},
		};
	});

	useEffect(() => {
		const emojiId = emojiToRestoreFocusRef.current;
		if (emojiToDelete || !emojiId || !fg('platform_ally_emoji_fixes_various')) {
			return;
		}
		emojiToRestoreFocusRef.current = undefined;
		// delete is only triggered from deletable emojis (i.e. "Your uploads"), so prefer those rows
		const { rowIndex, columnIndex } = findEmojiRowAndColumnById(emojiId, true);
		if (rowIndex !== -1) {
			// restore focus to the delete button that opened the delete preview, not just its emoji.
			// The outer gate above already controls whether focus is restored at all; this one only
			// controls the target, so turning it off falls back to focusing the emoji cell.
			listRef.current?.focusEmojiPreservingScroll(
				rowIndex,
				columnIndex,
				fg('platform_ally_emoji_fixes_various_2') ? 'deleteButton' : 'emoji',
			);
		}
	}, [emojiToDelete]);

	useEffect(() => {
		if (categoriesChanged) {
			onRowsRendered({ startIndex: 0 });
			setCategoriesChanged(false);
		}
	}, [virtualItems, categoriesChanged]);

	const virtualListHeight = useMemo(() => {
		if (query && visibleEmojis.length === 0) {
			// No-results state: expand the list height to fit heading + illustration without scrolling
			return sizes.categoryHeadingHeight + sizes.noResultsHeight + emojiPickerHeightOffset(size);
		}
		return (
			sizes.listHeightNew +
			emojiPickerHeightOffset(size) +
			(useFooterSpaceForList ? emojiPickerPreviewHeight : 0)
		);
	}, [size, query, visibleEmojis.length, useFooterSpaceForList]);

	const isSearchOnTop =
		fg('platform_emoji_search_top') || isExperimentEnabled('platform_editor_slash_command');

	return (
		<EmojiPickerTabPanel
			showSearchResults={!!query}
			isHidden={isSearchOnTop && (uploading || !!emojiToDelete)}
		>
			{!isSearchOnTop && (
				<EmojiActions
					selectedTone={selectedTone}
					onToneSelected={onToneSelected}
					onToneSelectorCancelled={onToneSelectorCancelled}
					toneEmoji={toneEmoji}
					activeCategoryId={activeCategoryId}
					activeAtlassianSubcategory={activeAtlassianSubcategory}
					productivityColorPreviewEmojis={productivityColorPreviewEmojis}
					selectedProductivityColor={selectedProductivityColor}
					uploading={uploading}
					uploadEnabled={uploadEnabled}
					emojiToDelete={emojiToDelete}
					initialUploadName={initialUploadName}
					uploadErrorMessage={uploadErrorMessage}
					onUploadPreviewErrorChange={onUploadPreviewErrorChange}
					onUploadCancelled={onUploadCancelled}
					onUploadEmoji={onUploadEmoji}
					onCloseDelete={handleOnCloseDelete}
					onDeleteEmoji={
						fg('platform_ally_emoji_fixes_various') ? handleOnDeleteEmoji : onDeleteEmoji
					}
					onFileChooserClicked={onFileChooserClicked}
					onOpenUpload={onOpenUpload}
					onProductivityColorSelected={onProductivityColorSelected}
					query={query}
					onChange={onSearch}
					resultsCount={visibleEmojis.length}
					contentId={contentId}
					fireAnalytics={fireAnalytics}
				/>
			)}
			<EmojiPickerListContextProvider initialEmojisFocus={{ rowIndex: 1, columnIndex: 0 }}>
				<VirtualList
					ref={listRef}
					height={virtualListHeight}
					overscanRowCount={10}
					rowCount={virtualItems.length}
					rowHeight={rowSize}
					rowRenderer={renderRow}
					scrollToAlignment="start"
					width={sizes.listWidth}
					onRowsRendered={onRowsRendered}
				/>
			</EmojiPickerListContextProvider>
		</EmojiPickerTabPanel>
	);
});
