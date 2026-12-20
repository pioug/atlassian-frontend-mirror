import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { FormattedMessage, useIntl } from 'react-intl';

import IconButton from '@atlaskit/button/icon/button';
import TableColumnsDistributeIcon from '@atlaskit/icon/core/table-columns-distribute';
import type { DatasourceResponseSchemaProperty } from '@atlaskit/linking-types/datasource';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { extractClosestEdge } from '@atlaskit/pragmatic-drag-and-drop-hitbox/closest-edge/extract-closest-edge';
import type { Edge } from '@atlaskit/pragmatic-drag-and-drop-hitbox/types';
import { monitorForElements } from '@atlaskit/pragmatic-drag-and-drop/adapter/element-adapter';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Inline } from '@atlaskit/primitives/compiled/inline';
import { Text } from '@atlaskit/primitives/compiled/text';
import { createFilter } from '@atlaskit/react-select/filters';
import { type ModifierList, PopupSelect } from '@atlaskit/select/popup-select';
import type { ActionMeta, MenuListComponentProps } from '@atlaskit/select/types';
import Spinner from '@atlaskit/spinner/spinner';
import VisuallyHidden from '@atlaskit/visually-hidden/visually-hidden';

import { succeedUfoExperience } from '../../../../analytics/ufoExperiences/succeedUfoExperience';
import { useDatasourceExperienceId } from '../../../../contexts/datasource-experience-id/use-datasource-experience-id';
import { getPickerDetails } from '../../../assets-modal/attribute-tooltip/get-picker-details';
import { messages as attributeTooltipMessages } from '../../../assets-modal/attribute-tooltip/messages';
import { PickerDetailsContext } from '../../../assets-modal/attribute-tooltip/picker-details-context';
import { isAssetsAttributeTooltipEnabled } from '../../../assets-modal/is-assets-attribute-tooltip-enabled';
import { isAssetsReferenceAttributeFeatureEnabled } from '../../../assets-modal/is-assets-reference-attribute-feature-enabled';
import { asyncPopupSelectMessages } from '../../../common/modal/popup-select/menu-list/messages';
import { useColumnMoveMenu } from '../column-move-menu';
import { ColumnPickerInstanceContext } from '../column-picker-instance';
import { isColumnPickerDragDataFor } from '../drag-data';
import { getColumnPickerList } from '../get-column-picker-list';
import { columnPickerMessages } from '../messages';
import type { ColumnPickerOption, ColumnPickerProps } from '../types';
import { ColumnOptionsContext, ConcatenatedMenuList } from './concatenated-menu-list';
import { MenuItem } from './menu-item';
import { ReorderableMenuItem } from './reorderable-menu-item';

const ConcatenatedMenuListWithSelectedSeparator = (
	props: MenuListComponentProps<ColumnPickerOption, true>,
): JSX.Element => <ConcatenatedMenuList {...props} showSelectedSeparator />;

const renderLoadingMessage = () => (
	<Inline alignBlock="center" alignInline="center" space="space.100">
		<Spinner size="small" />
		<FormattedMessage {...asyncPopupSelectMessages.loadingMessage} />
	</Inline>
);

const matchesSearch = createFilter<ColumnPickerOption>({
	ignoreAccents: false,
	stringify: ({ label, value, data }) => (data.column.parentKey ? label : `${label} ${value}`),
});
const shouldIncludeAllColumns = (): boolean => true;
const NESTED_ATTRIBUTES_MENU_WIDTH = 320;

const getColumnLabel = (column: DatasourceResponseSchemaProperty): string => {
	return column.parentKey ? column.displayTitle || column.childTitle || column.title : column.title;
};

// Names the linked object type(s) a reference column resolves to. A nested column inherits the
// names from its parent reference, and a reference column uses its own.
const getLinkedObjectTypeName = (
	column: DatasourceResponseSchemaProperty,
	columnsByKey: Map<string, DatasourceResponseSchemaProperty>,
): string | undefined => {
	const referenceColumn = column.parentKey ? columnsByKey.get(column.parentKey) : column;
	const referencedObjectTypeNames = referenceColumn?.referencedObjectTypes
		?.map(({ name }) => name)
		.filter(Boolean);

	return referencedObjectTypeNames?.length
		? referencedObjectTypeNames.join(', ')
		: referenceColumn?.title;
};

export const NestedAttributesColumnPicker = ({
	columns,
	selectedColumnKeys,
	onSelectedColumnKeysChange,
	onOpen,
	isColumnReorderEnabled = false,
	onExpandReference,
	isLoadingColumns = false,
	shouldIncludeColumn = shouldIncludeAllColumns,
}: ColumnPickerProps): React.JSX.Element => {
	const intl = useIntl();
	const [openId, setOpenId] = useState<string | null>(null);
	const [panelContainer, setPanelContainer] = useState<HTMLDivElement | null>(null);
	const detailsContext = useMemo(
		() => ({ openId, panelContainer, setOpenId }),
		[openId, panelContainer],
	);
	const [isPickerOpen, setIsPickerOpen] = useState(false);
	const [inputValue, setInputValue] = useState('');
	const searchText = inputValue.trim();
	const isSearching = Boolean(searchText);
	const nestedAttributesEnabled = isAssetsReferenceAttributeFeatureEnabled();
	const shouldShowReorderUI =
		isColumnReorderEnabled && fg('astral_assets_macro_table_ui_coloumn_reorder');
	const experienceId = useDatasourceExperienceId();
	const [selectedKeysOnOpen, setSelectedKeysOnOpen] = useState<string[]>([]);
	const [expandedReferenceKeys, setExpandedReferenceKeys] = useState<Set<string>>(() => new Set());
	const [loadingRequests, setLoadingRequests] = useState<Map<string, Promise<void>>>(
		() => new Map(),
	);
	const nestedMenuScrollTopRef = useRef<number | null>(null);
	const pickerRef = useRef<PopupSelect<ColumnPickerOption, true, ModifierList>>(null);
	const [pickerId] = useState(() => Symbol('column-picker'));

	const handleReferenceExpansionToggle = useCallback(
		(column: DatasourceResponseSchemaProperty, scrollTop: number) => {
			if (!onExpandReference) {
				return;
			}

			nestedMenuScrollTopRef.current = scrollTop;
			const parentFieldKey = column.key;
			if (expandedReferenceKeys.has(parentFieldKey)) {
				setExpandedReferenceKeys((currentKeys) => {
					const nextKeys = new Set(currentKeys);
					nextKeys.delete(parentFieldKey);
					return nextKeys;
				});
				return;
			}

			setExpandedReferenceKeys((currentKeys) => new Set(currentKeys).add(parentFieldKey));
			const request = onExpandReference(parentFieldKey);
			setLoadingRequests((current) => new Map(current).set(parentFieldKey, request));
			void request
				.catch(() => undefined)
				.finally(() => {
					setLoadingRequests((current) => {
						if (current.get(parentFieldKey) !== request) {
							return current;
						}
						const next = new Map(current);
						next.delete(parentFieldKey);
						return next;
					});
				});
		},
		[expandedReferenceKeys, onExpandReference],
	);

	// Expansion and loading change frequently. Build schema labels and reference lookups only
	// when the schema changes, including when a nested-schema response arrives.
	const showAttributeTooltips = isAssetsAttributeTooltipEnabled();
	const schemaOptions = useMemo(() => {
		const byKey = new Map(columns.map((column) => [column.key, column]));
		return columns.map((column): ColumnPickerOption => ({
			column,
			label: getColumnLabel(column),
			attributeDetails: showAttributeTooltips
				? getPickerDetails(column, intl, column.parentKey ? byKey.get(column.parentKey) : undefined)
				: undefined,
			value: column.key,
			isNested: Boolean(column.parentKey),
			nestedObjectTypeName:
				column.parentKey || column.nestedPropertiesAvailable
					? getLinkedObjectTypeName(column, byKey)
					: undefined,
		}));
	}, [columns, intl, showAttributeTooltips]);

	const schemaOptionsByKey = useMemo(
		() => new Map(schemaOptions.map((option) => [option.column.key, option])),
		[schemaOptions],
	);

	const visibleSchemaOptions = useMemo(
		() =>
			new Map(
				schemaOptions
					.filter(
						({ column, label }) =>
							column.title && (!shouldShowReorderUI || label.trim()) && shouldIncludeColumn(column),
					)
					.map((option) => [option.column.key, option]),
			),
		[schemaOptions, shouldIncludeColumn, shouldShowReorderUI],
	);

	const selectedGroups = useMemo(() => {
		const groups = new Map<string, string[]>();
		for (const key of selectedColumnKeys) {
			const parentKey = schemaOptionsByKey.get(key)?.column.parentKey;
			const groupKey = parentKey && visibleSchemaOptions.has(parentKey) ? parentKey : key;
			const members = groups.get(groupKey);
			if (members) {
				members.push(key);
			} else {
				groups.set(groupKey, [key]);
			}
		}
		return groups;
	}, [schemaOptionsByKey, selectedColumnKeys, visibleSchemaOptions]);

	const allOptions = useMemo(() => {
		const primaryOptions: ColumnPickerOption[] = [];
		const childrenByParent = new Map<string, ColumnPickerOption[]>();
		const selectedRank = new Map(Array.from(selectedGroups.keys(), (key, index) => [key, index]));
		for (const schemaOption of visibleSchemaOptions.values()) {
			const { column } = schemaOption;
			const option: ColumnPickerOption =
				onExpandReference && column.nestedPropertiesAvailable
					? {
							...schemaOption,
							isExpanded: !isSearching && expandedReferenceKeys.has(column.key),
							isLoading: loadingRequests.has(column.key),
							onExpansionToggle: isSearching
								? undefined
								: (scrollTop) => handleReferenceExpansionToggle(column, scrollTop),
						}
					: schemaOption;
			if (
				!column.parentKey ||
				(shouldShowReorderUI && !visibleSchemaOptions.has(column.parentKey))
			) {
				primaryOptions.push({
					...option,
					isNested: false,
					isSelectedGroup: selectedGroups.has(column.key),
				});
				continue;
			}

			const children = childrenByParent.get(column.parentKey) ?? [];
			children.push(option);
			childrenByParent.set(column.parentKey, children);
		}

		if (shouldShowReorderUI) {
			primaryOptions.sort((a, b) => {
				const aRank = selectedRank.get(a.column.key) ?? Infinity;
				const bRank = selectedRank.get(b.column.key) ?? Infinity;
				return aRank === bRank ? a.label.localeCompare(b.label) : aRank - bRank;
			});
		} else {
			const selected = new Set(selectedKeysOnOpen);
			for (const [parentKey, children] of childrenByParent) {
				if (children.some((child) => selected.has(child.column.key))) {
					selected.add(parentKey);
				}
			}
			primaryOptions.sort(
				(a, b) => Number(selected.has(b.column.key)) - Number(selected.has(a.column.key)),
			);
		}

		const options = primaryOptions.flatMap((option) => {
			const children = childrenByParent.get(option.column.key) ?? [];
			childrenByParent.delete(option.column.key);
			if (isSearching) {
				return [
					option,
					...children.map((child) => ({
						...child,
						searchLabel: intl.formatMessage(columnPickerMessages.selectedNestedAttribute, {
							reference: option.label,
							attribute: child.label,
						}),
					})),
				];
			}
			// PopupSelect counts all options for its search threshold. filterOption hides collapsed rows.
			return [option, ...children];
		});
		for (const children of childrenByParent.values()) {
			options.push(...children);
		}
		return options;
	}, [
		visibleSchemaOptions,
		expandedReferenceKeys,
		loadingRequests,
		handleReferenceExpansionToggle,
		onExpandReference,
		selectedGroups,
		selectedKeysOnOpen,
		isSearching,
		shouldShowReorderUI,
		intl,
	]);

	const searchResults = useMemo(() => {
		const matchingKeys = new Set<string>();
		const expandedParents = new Set<string>();
		if (searchText) {
			for (const option of allOptions) {
				const { key, parentKey } = option.column;
				// A matching reference name alone should not match every child in that group.
				const matchesParent = parentKey && matchingKeys.has(parentKey);
				const label = matchesParent ? option.label : (option.searchLabel ?? option.label);
				if (matchesSearch({ label, value: key, data: option }, searchText)) {
					matchingKeys.add(key);
					if (parentKey) {
						expandedParents.add(parentKey);
					}
				}
			}
		}
		return { matchingKeys, expandedParents };
	}, [allOptions, searchText]);

	const previousSearchText = useRef(searchText);
	useLayoutEffect(() => {
		const queryChanged = previousSearchText.current !== searchText;
		previousSearchText.current = searchText;
		if (!nestedAttributesEnabled || !searchText || !queryChanged) {
			return;
		}

		const select = pickerRef.current?.selectRef?.select;
		const focusedOption = select?.state.focusedOption;
		if (
			select &&
			focusedOption &&
			!searchResults.matchingKeys.has(select.getOptionValue(focusedOption))
		) {
			// A parent shown only for context is immediately followed by its first matching child.
			select.focusOption('down');
		}
	}, [nestedAttributesEnabled, searchText, searchResults]);

	// Select follows the active option by identity. Give it stable schema options while the
	// menu renders the current loading, expansion, and selection state for each column.
	const previousOptions = useRef(new Map<string, ColumnPickerOption>());
	const pickerMenu = useMemo(() => {
		if (!nestedAttributesEnabled && !shouldShowReorderUI) {
			return undefined;
		}
		const optionsByKey = new Map<string, ColumnPickerOption>();
		const rows = new Map<ColumnPickerOption, ColumnPickerOption>();
		for (const row of allOptions) {
			const key = row.column.key;
			const previous = previousOptions.current.get(key);
			const option =
				previous && previous.column.parentKey === row.column.parentKey
					? previous
					: (schemaOptionsByKey.get(key) ?? row);
			optionsByKey.set(key, option);
			rows.set(option, searchResults.expandedParents.has(key) ? { ...row, isExpanded: true } : row);
		}
		return {
			options: [...rows.keys()],
			optionsByKey,
			rows,
			getOptionLabel: (option: ColumnPickerOption) => rows.get(option)?.label ?? option.label,
		};
	}, [allOptions, schemaOptionsByKey, nestedAttributesEnabled, shouldShowReorderUI, searchResults]);
	useLayoutEffect(() => {
		previousOptions.current = pickerMenu?.optionsByKey ?? new Map();
	}, [pickerMenu]);

	// With reordering, preserve the user's selected-column order rather than the schema order.
	const selectedOptions = shouldShowReorderUI
		? selectedColumnKeys.flatMap((key) => {
				const option = schemaOptionsByKey.get(key);
				return option ? [option] : [];
			})
		: schemaOptions.filter(({ column }) => selectedColumnKeys.includes(column.key));

	useLayoutEffect(() => {
		const scrollTop = nestedMenuScrollTopRef.current;
		const menu = pickerRef.current?.menuRef;
		const menuList = getColumnPickerList(menu)?.scrollContainer;
		if (scrollTop === null || !menuList) {
			return;
		}

		menuList.scrollTop = scrollTop;
		if (loadingRequests.size === 0) {
			nestedMenuScrollTopRef.current = null;
			return;
		}

		// The response can arrive after the user has scrolled elsewhere in this menu.
		const rememberScrollPosition = () => {
			nestedMenuScrollTopRef.current = menuList.scrollTop;
		};
		menuList.addEventListener('scroll', rememberScrollPosition);
		return () => menuList.removeEventListener('scroll', rememberScrollPosition);
	}, [allOptions, loadingRequests]);

	const handleChange = useCallback(
		(
			selectedOptions: readonly ColumnPickerOption[],
			{ action, option }: ActionMeta<ColumnPickerOption>,
		) => {
			// Apply the change to the saved keys, including children whose schema has not loaded.
			let selectedValues: string[];
			if (action === 'select-option' && option) {
				const group =
					shouldShowReorderUI && selectedGroups.get(option.column.parentKey ?? option.column.key);
				selectedValues = [...selectedColumnKeys];
				let insertAt = selectedValues.length;
				if (group) {
					insertAt = option.column.parentKey
						? // @ts-expect-error - TS2345 - Value may be undefined.
							selectedColumnKeys.indexOf(group[group.length - 1]) + 1
						: // @ts-expect-error - TS2345 - Value may be undefined.
							selectedColumnKeys.indexOf(group[0]);
				}
				selectedValues.splice(insertAt, 0, option.column.key);
			} else if (action === 'deselect-option' && option) {
				selectedValues = selectedColumnKeys.filter((key) => key !== option.column.key);
			} else {
				selectedValues = selectedOptions.map(({ column }) => column.key);
			}

			if (!shouldShowReorderUI) {
				const schemaOrder = new Map(columns.map(({ key }, index) => [key, index]));
				selectedValues.sort(
					(a, b) => (schemaOrder.get(a) ?? Infinity) - (schemaOrder.get(b) ?? Infinity),
				);
			}

			onSelectedColumnKeysChange(selectedValues);
		},
		[columns, onSelectedColumnKeysChange, selectedColumnKeys, selectedGroups, shouldShowReorderUI],
	);

	const moveColumn = useCallback(
		(sourceKey: string, targetKey: string | null, edge: Edge | null) => {
			const members = selectedGroups.get(sourceKey);
			if (!members) {
				return;
			}

			const movingKeys = new Set(members);
			const remaining = selectedColumnKeys.filter((key) => !movingKeys.has(key));
			if (targetKey === null) {
				if (remaining.length) {
					onSelectedColumnKeysChange(remaining);
				}
				return;
			}
			const targetMembers = selectedGroups.get(targetKey);
			if (!targetMembers || sourceKey === targetKey) {
				return;
			}
			const insertAfter =
				edge === 'bottom' ||
				(edge === null &&
					// @ts-expect-error - TS2345 - Value may be undefined.
					selectedColumnKeys.indexOf(members[0]) < selectedColumnKeys.indexOf(targetMembers[0]));
			const otherGroups = [...selectedGroups.values()].filter((group) => group !== members);
			// Each group appears at its first saved column, even when its members are interleaved.
			const followingGroup = insertAfter
				? otherGroups[otherGroups.indexOf(targetMembers) + 1]
				: targetMembers;
			// @ts-expect-error - TS2345 - Value may be undefined.
			const insertAt = followingGroup ? remaining.indexOf(followingGroup[0]) : remaining.length;
			remaining.splice(insertAt, 0, ...members);
			onSelectedColumnKeysChange(remaining);
		},
		[selectedGroups, selectedColumnKeys, onSelectedColumnKeysChange],
	);

	const movableKeys = shouldShowReorderUI
		? Array.from(selectedGroups.keys()).filter((key) => visibleSchemaOptions.has(key))
		: [];
	const moveMenu = useColumnMoveMenu(
		shouldShowReorderUI,
		pickerRef,
		inputValue ? [] : movableKeys,
		moveColumn,
	);
	const pickerInstance = useMemo(
		() => ({ id: pickerId, moveMenu: moveMenu.controls }),
		[pickerId, moveMenu.controls],
	);

	useEffect(() => {
		if (!shouldShowReorderUI) {
			return;
		}

		return monitorForElements({
			canMonitor: ({ source }) => isColumnPickerDragDataFor(source.data, pickerId),
			onDrop: ({ source, location }) => {
				const target = location.current.dropTargets[0];
				if (!target || !isColumnPickerDragDataFor(target.data, pickerId)) {
					return;
				}

				moveColumn(
					source.data.value as string,
					target.data.zone === 'unselected' ? null : (target.data.value as string),
					extractClosestEdge(target.data),
				);
			},
		});
	}, [moveColumn, pickerId, shouldShowReorderUI]);

	const stopEscapePropagationWhenOpen = (e: React.KeyboardEvent<HTMLDivElement>) => {
		if (e.key === 'Escape') {
			e.stopPropagation();
		}
	};

	const dismissLegacyPickerDetails = useCallback((event: KeyboardEvent) => {
		if (event.key !== 'Escape' && event.key !== 'Esc') {
			return;
		}
		const menu = pickerRef.current?.menuRef;
		if (
			event.target instanceof Node &&
			menu?.contains(event.target) &&
			menu.querySelector('[data-attribute-details-container] [role="tooltip"]')
		) {
			event.preventDefault();
			event.stopImmediatePropagation();
			setOpenId(null);
		}
	}, []);

	const handleOpen = useCallback(() => {
		if (showAttributeTooltips && !fg('platform-dst-top-layer')) {
			// The legacy PopupSelect installs its window capture listener immediately after onOpen.
			window.addEventListener('keydown', dismissLegacyPickerDetails, true);
		}
		setIsPickerOpen(true);
		onOpen?.();
		setSelectedKeysOnOpen(selectedColumnKeys);
	}, [dismissLegacyPickerDetails, onOpen, selectedColumnKeys, showAttributeTooltips]);

	const removeDetailsListener = useCallback(() => {
		window.removeEventListener('keydown', dismissLegacyPickerDetails, true);
	}, [dismissLegacyPickerDetails]);
	useEffect(() => removeDetailsListener, [removeDetailsListener]);

	// If only 1 option is selected, disable it since we don't want user to uncheck everything
	const handleIsOptionDisabled = (option: ColumnPickerOption): boolean => {
		return selectedColumnKeys.length === 1 && selectedColumnKeys[0] === option.column.key;
	};

	const hasOptions = allOptions.length > 0;

	// Select announces “No options” for an empty schema even while it is loading.
	const announceInitialLoading = nestedAttributesEnabled && isLoadingColumns && !hasOptions;
	useEffect(() => {
		if (hasOptions) {
			pickerRef.current?.selectRef?.select?.inputRef?.focus({ preventScroll: true });
		}
	}, [hasOptions]);

	useEffect(() => {
		if (allOptions.length) {
			if (experienceId) {
				succeedUfoExperience({ name: 'column-picker-rendered' }, experienceId);
			}
		}
	}, [allOptions, experienceId]);

	return (
		<ColumnPickerInstanceContext.Provider value={pickerInstance}>
			<PickerDetailsContext.Provider value={detailsContext}>
				<ColumnOptionsContext.Provider value={pickerMenu?.rows}>
					{nestedAttributesEnabled && (
						<VisuallyHidden role="status">
							{isPickerOpen && announceInitialLoading ? (
								<FormattedMessage {...asyncPopupSelectMessages.loadingMessage} />
							) : null}
						</VisuallyHidden>
					)}
					<PopupSelect
						classNamePrefix={'column-picker-popup'}
						testId={'column-picker-popup'}
						shouldCloseMenuOnTab={!moveMenu.controls.enabled}
						footer={
							showAttributeTooltips || shouldShowReorderUI ? (
								<>
									{moveMenu.menu}
									{showAttributeTooltips &&
										allOptions.some((option) => option.attributeDetails) && (
											<Box paddingBlock="space.075" paddingInline="space.150">
												<Text size="small" color="color.text.subtle">
													{intl.formatMessage(attributeTooltipMessages.pickerDetailsShortcut)}
												</Text>
											</Box>
										)}
									{showAttributeTooltips && (
										<div ref={setPanelContainer} data-attribute-details-container />
									)}
								</>
							) : undefined
						}
						components={
							shouldShowReorderUI
								? {
										Option: ReorderableMenuItem,
										MenuList: ConcatenatedMenuListWithSelectedSeparator,
									}
								: { Option: MenuItem, MenuList: ConcatenatedMenuList }
						}
						filterOption={(option, input) => {
							const { key, parentKey } = option.data.column;
							if (input.trim()) {
								return (
									searchResults.expandedParents.has(key) || searchResults.matchingKeys.has(key)
								);
							}
							return (
								!parentKey ||
								!visibleSchemaOptions.has(parentKey) ||
								expandedReferenceKeys.has(parentKey)
							);
						}}
						inputValue={nestedAttributesEnabled ? inputValue : undefined}
						onInputChange={(value, { action }) => {
							if (action === 'input-change' || !nestedAttributesEnabled) {
								setInputValue(value);
							}
						}}
						options={pickerMenu?.options ?? allOptions}
						{...(pickerMenu && { getOptionLabel: pickerMenu.getOptionLabel })}
						value={selectedOptions}
						onOpen={handleOpen}
						onClose={() => {
							moveMenu.close();
							removeDetailsListener();
							setOpenId(null);
							setIsPickerOpen(false);
							setInputValue('');
							nestedMenuScrollTopRef.current = null;
						}}
						closeMenuOnSelect={false}
						hideSelectedOptions={false}
						id={'column-picker-popup'}
						isMulti
						ref={pickerRef}
						isOptionDisabled={handleIsOptionDisabled}
						placeholder={intl.formatMessage(columnPickerMessages.search)}
						onKeyDown={fg('platform-dst-top-layer') ? undefined : stopEscapePropagationWhenOpen}
						label="Search for fields"
						onChange={handleChange}
						isLoading={nestedAttributesEnabled ? isLoadingColumns : !hasOptions}
						aria-live={announceInitialLoading ? 'off' : undefined}
						{...(nestedAttributesEnabled && { loadingMessage: renderLoadingMessage })}
						maxMenuWidth={onExpandReference ? NESTED_ATTRIBUTES_MENU_WIDTH : undefined}
						minMenuWidth={onExpandReference ? NESTED_ATTRIBUTES_MENU_WIDTH : undefined}
						target={({ isOpen, ...triggerProps }) => {
							return (
								<IconButton
									{...triggerProps}
									appearance="default"
									icon={TableColumnsDistributeIcon}
									isSelected={isOpen}
									isTooltipDisabled={false}
									label={intl.formatMessage(columnPickerMessages.tooltip)}
									spacing="default"
									testId="column-picker-trigger-button"
								/>
							);
						}}
					/>
				</ColumnOptionsContext.Provider>
			</PickerDetailsContext.Provider>
		</ColumnPickerInstanceContext.Provider>
	);
};
