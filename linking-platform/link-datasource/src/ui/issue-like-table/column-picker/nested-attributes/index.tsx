import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { useIntl } from 'react-intl';

import IconButton from '@atlaskit/button/icon/button';
import TableColumnsDistributeIcon from '@atlaskit/icon/core/table-columns-distribute';
import type { DatasourceResponseSchemaProperty } from '@atlaskit/linking-types/datasource';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { extractClosestEdge } from '@atlaskit/pragmatic-drag-and-drop-hitbox/closest-edge/extract-closest-edge';
import { reorderWithEdge } from '@atlaskit/pragmatic-drag-and-drop-hitbox/util/reorder-with-edge';
import { monitorForElements } from '@atlaskit/pragmatic-drag-and-drop/adapter/element-adapter';
import { createFilter } from '@atlaskit/react-select/filters';
import { type ModifierList, PopupSelect } from '@atlaskit/select/popup-select';
import type { ActionMeta, MenuListComponentProps } from '@atlaskit/select/types';

import { succeedUfoExperience } from '../../../../analytics/ufoExperiences/succeedUfoExperience';
import { useDatasourceExperienceId } from '../../../../contexts/datasource-experience-id/use-datasource-experience-id';
import { ColumnPickerInstanceContext } from '../column-picker-instance';
import { isColumnPickerDragDataFor } from '../drag-data';
import { columnPickerMessages } from '../messages';
import { type ColumnPickerOption, type ColumnPickerProps } from '../types';
import { ConcatenatedMenuList } from './concatenated-menu-list';
import { MenuItem } from './menu-item';
import { ReorderableMenuItem } from './reorderable-menu-item';

const ConcatenatedMenuListWithSelectedSeparator = (
	props: MenuListComponentProps<ColumnPickerOption, true>,
): JSX.Element => <ConcatenatedMenuList {...props} showSelectedSeparator />;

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
	shouldIncludeColumn = shouldIncludeAllColumns,
}: ColumnPickerProps): React.JSX.Element => {
	const intl = useIntl();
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
	const schemaOptions = useMemo(() => {
		const byKey = new Map(columns.map((column) => [column.key, column]));
		return columns.map((column): ColumnPickerOption => ({
			column,
			label: getColumnLabel(column),
			value: column.key,
			isNested: Boolean(column.parentKey),
			nestedObjectTypeName:
				column.parentKey || column.nestedPropertiesAvailable
					? getLinkedObjectTypeName(column, byKey)
					: undefined,
		}));
	}, [columns]);

	const schemaOptionsByKey = useMemo(
		() => new Map(schemaOptions.map((option) => [option.column.key, option])),
		[schemaOptions],
	);

	const allOptions = useMemo(() => {
		const primaryOptions: ColumnPickerOption[] = [];
		const childrenByParent = new Map<string, ColumnPickerOption[]>();
		const selectedRank = new Map(selectedColumnKeys.map((key, index) => [key, index]));
		for (const schemaOption of schemaOptions) {
			const { column } = schemaOption;
			if (!column.title || !shouldIncludeColumn(column)) {
				continue;
			}
			const option: ColumnPickerOption = column.nestedPropertiesAvailable
				? {
						...schemaOption,
						isExpanded: expandedReferenceKeys.has(column.key),
						isLoading: loadingRequests.has(column.key),
						onExpansionToggle: (scrollTop) => handleReferenceExpansionToggle(column, scrollTop),
					}
				: schemaOption;
			if (!option.isNested || !column.parentKey) {
				primaryOptions.push(option);
				continue;
			}

			const children = childrenByParent.get(column.parentKey) ?? [];
			children.push(option);
			childrenByParent.set(column.parentKey, children);
			if (shouldShowReorderUI && selectedRank.has(column.key)) {
				// Both rows share a column key. Only the row in table order is draggable.
				const parent = schemaOptionsByKey.get(column.parentKey)?.column;
				primaryOptions.push({
					...option,
					isNested: false,
					label: parent?.title
						? intl.formatMessage(columnPickerMessages.selectedNestedAttribute, {
								reference: parent.title,
								attribute: option.label,
							})
						: option.label,
					onExpansionToggle: undefined,
				});
			}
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
			return option.isExpanded ? [option, ...children] : [option];
		});
		// Keep orphaned attributes visible once, including when a selected row is already present.
		for (const children of childrenByParent.values()) {
			options.push(
				...children.filter((child) => !shouldShowReorderUI || !selectedRank.has(child.column.key)),
			);
		}
		return options;
	}, [
		schemaOptions,
		schemaOptionsByKey,
		expandedReferenceKeys,
		loadingRequests,
		handleReferenceExpansionToggle,
		intl,
		selectedColumnKeys,
		selectedKeysOnOpen,
		shouldIncludeColumn,
		shouldShowReorderUI,
	]);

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
		const menuList = menu?.querySelector<HTMLElement>('[role="listbox"]');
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
				selectedValues = [...selectedColumnKeys, option.column.key];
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
		[columns, onSelectedColumnKeysChange, selectedColumnKeys, shouldShowReorderUI],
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

				const sourceKey = source.data.value as string;
				if (!selectedColumnKeys.includes(sourceKey)) {
					return;
				}

				if (target.data.zone === 'unselected') {
					if (selectedColumnKeys.length <= 1) {
						return;
					}
					const nextSelectedKeys = selectedColumnKeys.filter((key) => key !== sourceKey);
					onSelectedColumnKeysChange(nextSelectedKeys);
					return;
				}

				const startIndex = selectedColumnKeys.indexOf(sourceKey);
				const indexOfTarget = selectedColumnKeys.indexOf(target.data.value as string);
				if (startIndex === -1 || indexOfTarget === -1 || startIndex === indexOfTarget) {
					return;
				}

				const nextSelectedKeys = reorderWithEdge({
					list: selectedColumnKeys,
					startIndex,
					indexOfTarget,
					closestEdgeOfTarget: extractClosestEdge(target.data),
					axis: 'vertical',
				});
				onSelectedColumnKeysChange(nextSelectedKeys);
			},
		});
	}, [onSelectedColumnKeysChange, pickerId, selectedColumnKeys, shouldShowReorderUI]);

	const stopEscapePropagationWhenOpen = (e: React.KeyboardEvent<HTMLDivElement>) => {
		if (e.key === 'Escape') {
			e.stopPropagation();
		}
	};

	const handleOpen = useCallback(() => {
		onOpen && onOpen();
		setSelectedKeysOnOpen(selectedColumnKeys);
	}, [onOpen, selectedColumnKeys]);

	// If only 1 option is selected, disable it since we don't want user to uncheck everything
	const handleIsOptionDisabled = (option: ColumnPickerOption): boolean => {
		return selectedColumnKeys.length === 1 && selectedColumnKeys[0] === option.column.key;
	};

	const hasOptions = allOptions.length > 0;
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
		<ColumnPickerInstanceContext.Provider value={pickerId}>
			<PopupSelect
				classNamePrefix={'column-picker-popup'}
				testId={'column-picker-popup'}
				components={
					shouldShowReorderUI
						? { Option: ReorderableMenuItem, MenuList: ConcatenatedMenuListWithSelectedSeparator }
						: { Option: MenuItem, MenuList: ConcatenatedMenuList }
				}
				filterOption={createFilter({ ignoreAccents: false })}
				options={allOptions}
				value={selectedOptions}
				onOpen={handleOpen}
				onClose={() => {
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
				isLoading={allOptions.length === 0}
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
		</ColumnPickerInstanceContext.Provider>
	);
};
