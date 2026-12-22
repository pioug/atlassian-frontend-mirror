import {
	type Dispatch,
	type SetStateAction,
	useCallback,
	useEffect,
	useMemo,
	useState,
} from 'react';

import { useIntl } from 'react-intl';

import { fg } from '@atlaskit/platform-feature-flags/fg';

import type { EmojiDescription, OnEmojiEvent, User } from '../../types';
import {
	customCategory,
	frequentCategory,
	searchCategory,
	userCustomTitle,
	yourUploadsCategory,
} from '../../util/constants';
import { filterProductivityEmojisByColor } from '../../util/productivity-colors';
import { messages } from '../i18n';
import { CategoryDescriptionMapNew, type CategoryGroupKey, type CategoryId } from './categories';
import { CategoryHeadingItem } from './CategoryHeadingItem';
import CategoryTracker from './CategoryTracker';
import type { Props as CategoryHeadingProps } from './EmojiPickerCategoryHeading';
import type { Props as EmojiRowProps } from './EmojiPickerEmojiRow';
import type { Props } from './EmojiPickerListTypes';
import { sizes } from './EmojiPickerSizes';
import type * as Items from './EmojiPickerVirtualItems';
import type { VirtualItem } from './EmojiPickerVirtualItems';
import { EmojisRowItem } from './EmojisRowItem';
import { LoadingItem } from './LoadingItem';
import { NoResultsItem } from './NoResultsItem';

const categoryClassname = 'emoji-category';

export const atlassianCategory: 'ATLASSIAN' = 'ATLASSIAN' satisfies CategoryGroupKey;
const productivityAtlassianSubcategory = 'Productivity';
const atlassianSubcategoryOrder = [
	'Faces',
	'Hands',
	'Reactions',
	'Objects',
	productivityAtlassianSubcategory,
	'Logos',
];

const atlassianSubcategoryMessageKeys: Partial<Record<string, keyof typeof messages>> = {
	Faces: 'atlassianFacesSubcategory',
	Hands: 'atlassianHandsSubcategory',
	Reactions: 'atlassianReactionsSubcategory',
	Objects: 'atlassianObjectsSubcategory',
	Productivity: 'atlassianProductivitySubcategory',
	Logos: 'atlassianLogosSubcategory',
	Other: 'atlassianOtherSubcategory',
};

const getAtlassianSubcategoryHeadingTitle = (title: string): string => {
	if (!fg('platform_ally_emoji_fixes_various')) {
		return title;
	}

	return atlassianSubcategoryMessageKeys[title] || title;
};

type CategoryKeyToGroup = Partial<Record<CategoryGroupKey, EmojiGroup>>;

/**
 * Emoji grouped by a category title ie. Frequent, Your Uploads, All Uploads
 */
interface EmojiSubcategory {
	emojis: EmojiDescription[];
	title: string;
}

interface EmojiGroup {
	category: CategoryGroupKey;
	emojis: EmojiDescription[];
	order: number;
	subcategories?: EmojiSubcategory[];
	title: string;
}

type Orderable = {
	order?: number;
};

const byOrder = (orderableA: Orderable, orderableB: Orderable) =>
	(orderableA.order || 0) - (orderableB.order || 0);

const getAtlassianSubcategoryTitle = (category?: string) => {
	if (!category) {
		return 'Other';
	}
	return category.charAt(0).toUpperCase() + category.slice(1).toLowerCase();
};

/**
 * Builds the emoji picker's virtual list items from the emojis to show
 */
export const useEmojiPickerVirtualItems = ({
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
}: Pick<
	Props,
	| 'currentUser'
	| 'loading'
	| 'onEmojiLeave'
	| 'onOpenUpload'
	| 'query'
	| 'selectedProductivityColor'
	| 'selectedTone'
	| 'uploadEnabled'
> & {
	onEmojiActive: OnEmojiEvent;
	onEmojiDelete: OnEmojiEvent;
	onEmojiSelected: OnEmojiEvent;
	visibleEmojis: EmojiDescription[];
}): {
	categoriesChanged: boolean;
	categoryTracker: CategoryTracker;
	lastYourUploadsRow: number;
	setCategoriesChanged: Dispatch<SetStateAction<boolean>>;
	virtualItems: VirtualItem<CategoryHeadingProps | EmojiRowProps | {}>[];
} => {
	const { formatMessage } = useIntl();
	const [allEmojiGroups, setAllEmojiGroups] = useState<EmojiGroup[]>([]);
	const [virtualItems, setVirtualItems] = useState<
		VirtualItem<CategoryHeadingProps | EmojiRowProps | {}>[]
	>([]);
	const [lastYourUploadsRow, setLastYourUploadsRow] = useState(0);
	const categoryTracker = useMemo(() => new CategoryTracker(), []);
	const [categoriesChanged, setCategoriesChanged] = useState(false);

	const addToCategoryMap = useCallback(
		(
			categoryToGroupMap: CategoryKeyToGroup,
			emoji: EmojiDescription,
			category: CategoryGroupKey,
		) => {
			if (!categoryToGroupMap[category]) {
				const categoryDefinition = CategoryDescriptionMapNew[category];
				if (!categoryDefinition) {
					return categoryToGroupMap;
				}
				categoryToGroupMap[category] = {
					emojis: [],
					title: categoryDefinition.name,
					category,
					order: categoryDefinition.order,
				};
			}
			categoryToGroupMap[category]?.emojis.push(emoji);
			return categoryToGroupMap;
		},
		[],
	);

	const groupByCategory = useCallback(
		(currentUser?: User) =>
			(categoryToGroupMap: CategoryKeyToGroup, emoji: EmojiDescription): CategoryKeyToGroup => {
				if (emoji.type === 'ATLASSIAN' && emoji.category !== frequentCategory) {
					addToCategoryMap(categoryToGroupMap, emoji, atlassianCategory);
					const group = categoryToGroupMap[atlassianCategory];
					if (group) {
						if (!group.subcategories) {
							group.subcategories = [];
						}
						const subcategoryTitle = getAtlassianSubcategoryTitle(emoji.category);
						let subcategory = group.subcategories.find(
							(existingSubcategory) => existingSubcategory.title === subcategoryTitle,
						);
						if (!subcategory) {
							subcategory = { title: subcategoryTitle, emojis: [] };
							group.subcategories.push(subcategory);
						}
						subcategory.emojis.push(emoji);
					}
				} else {
					addToCategoryMap(categoryToGroupMap, emoji, emoji.category as CategoryId);
				}
				// separate user emojis
				if (
					emoji.category === customCategory &&
					currentUser &&
					emoji.creatorUserId === currentUser.id
				) {
					addToCategoryMap(categoryToGroupMap, emoji, yourUploadsCategory);
				}
				return categoryToGroupMap;
			},
		[addToCategoryMap],
	);

	const buildEmojiGroupedByCategory = useCallback(
		(emojis: EmojiDescription[], currentUser?: User) => {
			const categoryToGroupMap = emojis.reduce<CategoryKeyToGroup>(
				groupByCategory(currentUser),
				{},
			);

			setAllEmojiGroups(
				Object.values(categoryToGroupMap)
					.map((group) => {
						if (selectedProductivityColor) {
							group.emojis = filterProductivityEmojisByColor(
								group.emojis,
								selectedProductivityColor,
							);
							group.subcategories?.forEach((subcategory) => {
								subcategory.emojis = filterProductivityEmojisByColor(
									subcategory.emojis,
									selectedProductivityColor,
								);
							});
						}
						if (group.category !== frequentCategory) {
							group.emojis.sort(byOrder);
							group.subcategories?.forEach((subcategory) => {
								subcategory.emojis.sort(byOrder);
							});
						}
						return group;
					})
					.sort(byOrder),
			);
		},
		[groupByCategory, selectedProductivityColor],
	);

	const buildEmojiRows = useCallback(
		(
			items: VirtualItem<CategoryHeadingProps | EmojiRowProps>[],
			category: CategoryGroupKey,
			title: string,
			emojis: EmojiDescription[],
			showDelete: boolean,
		) => {
			let remainingEmojis = emojis;
			while (remainingEmojis.length > 0) {
				const rowEmojis = remainingEmojis.slice(0, sizes.emojiPerRow);
				remainingEmojis = remainingEmojis.slice(sizes.emojiPerRow);

				items.push(
					new EmojisRowItem({
						category,
						emojis: rowEmojis,
						title,
						showDelete,
						onSelected: onEmojiSelected,
						onDelete: onEmojiDelete,
						onMouseMove: onEmojiActive,
						onFocus: onEmojiActive,
						onMouseLeave: onEmojiLeave,
					}),
				);
			}
		},
		[onEmojiActive, onEmojiDelete, onEmojiLeave, onEmojiSelected],
	);

	const buildVirtualItemFromGroup = useCallback(
		(group: EmojiGroup) => {
			const items: VirtualItem<CategoryHeadingProps | EmojiRowProps>[] = [];
			const hasAtlassianSubcategories =
				group.category === atlassianCategory && !!group.subcategories?.length;

			if (!hasAtlassianSubcategories) {
				items.push(
					new CategoryHeadingItem({
						id: group.category,
						title: group.title,
						className: categoryClassname,
					}),
				);
			}

			if (hasAtlassianSubcategories && group.subcategories) {
				const sortedSubcategories = [...group.subcategories].sort((a, b) => {
					const aIndex = atlassianSubcategoryOrder.indexOf(a.title);
					const bIndex = atlassianSubcategoryOrder.indexOf(b.title);

					if (aIndex !== -1 && bIndex !== -1) {
						return aIndex - bIndex;
					}
					if (aIndex !== -1) {
						return -1;
					}
					if (bIndex !== -1) {
						return 1;
					}
					return a.title.localeCompare(b.title);
				});

				sortedSubcategories.forEach((subcategory) => {
					items.push(
						new CategoryHeadingItem({
							id: group.category,
							title: getAtlassianSubcategoryHeadingTitle(subcategory.title),
							className: categoryClassname,
						}),
					);
					buildEmojiRows(items, group.category, subcategory.title, subcategory.emojis, false);
				});
			} else {
				buildEmojiRows(
					items,
					group.category,
					group.title,
					group.emojis,
					group.title === userCustomTitle,
				);
			}

			return items;
		},
		[buildEmojiRows],
	);

	const buildVirtualItems = useCallback(() => {
		let items: Items.VirtualItem<CategoryHeadingProps | EmojiRowProps | {}>[] = [];

		const prevFirstCategory = categoryTracker.getFirstCategory();

		categoryTracker.reset();

		if (loading) {
			items.push(new LoadingItem());
		} else {
			if (query) {
				const search = CategoryDescriptionMapNew.SEARCH;
				if (visibleEmojis.length === 0) {
					// Show a "No results" category heading, then a no-results illustration below it
					items.push(
						new CategoryHeadingItem({
							id: searchCategory,
							title: formatMessage(messages.emojiPickerNoResults),
							className: categoryClassname,
						}),
					);
					items.push(
						new NoResultsItem({
							onOpenUpload,
							uploadEnabled,
						}),
					);
				} else {
					// Only a single "result" category
					items = [
						...items,
						...buildVirtualItemFromGroup({
							category: searchCategory,
							title: search.name,
							emojis: visibleEmojis,
							order: search.order,
						}),
					];
				}
			} else {
				// Group by category

				// Not searching show in categories.
				allEmojiGroups.forEach((group) => {
					// Optimisation - avoid re-rendering unaffected groups for the current selectedShortcut
					// by not passing it to irrelevant groups
					categoryTracker.add(group.category, items.length);

					items = [...items, ...buildVirtualItemFromGroup(group)];

					if (group.category === yourUploadsCategory) {
						setLastYourUploadsRow(items.length - 1);
					}
				});
			}
		}

		// make sure virtualItems is up-to-date before calling onRowsRendered
		setVirtualItems(items);
		if (!loading && !query) {
			if (categoryTracker.getFirstCategory() !== prevFirstCategory) {
				setCategoriesChanged(true);
			}
		}
	}, [
		allEmojiGroups,
		buildVirtualItemFromGroup,
		formatMessage,
		loading,
		onOpenUpload,
		query,
		uploadEnabled,
		visibleEmojis,
	]);

	useEffect(() => {
		if (!query) {
			buildEmojiGroupedByCategory(visibleEmojis, currentUser);
		}
	}, [
		visibleEmojis,
		selectedTone,
		selectedProductivityColor,
		loading,
		query,
		currentUser,
		buildEmojiGroupedByCategory,
	]);

	useEffect(() => {
		buildVirtualItems();
	}, [allEmojiGroups, buildVirtualItems]);

	return {
		categoriesChanged,
		categoryTracker,
		lastYourUploadsRow,
		setCategoriesChanged,
		virtualItems,
	};
};
