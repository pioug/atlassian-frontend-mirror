import React, { type PropsWithChildren } from 'react';

import { ToolbarDropdownItemSection } from '@atlaskit/editor-toolbar/toolbar-dropdown-item-section';
import type { RegisterComponent } from '@atlaskit/editor-ui-control-model/types';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

import type { TableMenuComponentsParams } from '../shared/types';
import { AddRowAboveItem } from './items/AddRowAboveItem';
import { HeaderRowToggleItem } from './items/HeaderRowToggleItem';
import { MoveRowDownItem } from './items/MoveRowDownItem';
import { MoveRowUpItem } from './items/MoveRowUpItem';
import { NumberedRowsToggleItem } from './items/NumberedRowsToggleItem';
import { RowBackgroundSection } from './items/RowBackgroundSection';
import {
	ROW_MENU,
	ROW_TOGGLE_SECTION,
	ROW_BACKGROUND_SECTION,
	ROW_ADD_SECTION,
	ROW_DANGER_SECTION,
	ROW_MENU_SECTION_RANK,
	HEADER_ROW_TOGGLE_ITEM,
	NUMBERED_ROWS_TOGGLE_ITEM,
	ADD_ROW_ABOVE_ITEM,
	MOVE_ROW_UP_ITEM,
	MOVE_ROW_DOWN_ITEM,
	ROW_TOGGLE_SECTION_RANK,
	ROW_ADD_SECTION_RANK,
} from './keys';

export const getRowMenuComponents = ({ api }: TableMenuComponentsParams): RegisterComponent[] => [
	// AddRowBelowItem/DeleteRowItem are registered in `../shared/getSharedItems`
	// (shared with the cell menu), so they are omitted here.

	// --- Menu surface ---
	{
		type: ROW_MENU.type,
		key: ROW_MENU.key,
	},

	// --- Toggle section (Header row, Numbered rows) ---
	{
		type: ROW_TOGGLE_SECTION.type,
		key: ROW_TOGGLE_SECTION.key,
		parents: [
			{
				type: ROW_MENU.type,
				key: ROW_MENU.key,
				// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
				rank: ROW_MENU_SECTION_RANK[ROW_TOGGLE_SECTION.key],
			},
		],
		component: (props: PropsWithChildren) => (
			<ToolbarDropdownItemSection>{props.children}</ToolbarDropdownItemSection>
		),
	},
	{
		type: HEADER_ROW_TOGGLE_ITEM.type,
		key: HEADER_ROW_TOGGLE_ITEM.key,
		parents: [
			{
				// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
				type: ROW_TOGGLE_SECTION.type,
				key: ROW_TOGGLE_SECTION.key,
				// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
				rank: ROW_TOGGLE_SECTION_RANK[HEADER_ROW_TOGGLE_ITEM.key],
			},
		],
		component: () => <HeaderRowToggleItem api={api} />,
	},
	{
		type: NUMBERED_ROWS_TOGGLE_ITEM.type,
		key: NUMBERED_ROWS_TOGGLE_ITEM.key,
		parents: [
			{
				// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
				type: ROW_TOGGLE_SECTION.type,
				key: ROW_TOGGLE_SECTION.key,
				// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
				rank: ROW_TOGGLE_SECTION_RANK[NUMBERED_ROWS_TOGGLE_ITEM.key],
			},
		],
		component: () => <NumberedRowsToggleItem api={api} />,
	},
	// --- Background color section ---
	{
		type: ROW_BACKGROUND_SECTION.type,
		key: ROW_BACKGROUND_SECTION.key,
		parents: [
			{
				type: ROW_MENU.type,
				key: ROW_MENU.key,
				// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
				rank: ROW_MENU_SECTION_RANK[ROW_BACKGROUND_SECTION.key],
			},
		],
		component: (props: PropsWithChildren) =>
			isExperimentEnabled('platform_editor_table_hide_background_color') ? (
				<RowBackgroundSection>{props.children}</RowBackgroundSection>
			) : (
				<ToolbarDropdownItemSection hasSeparator>{props.children}</ToolbarDropdownItemSection>
			),
	},
	// --- Add / Move section ---
	{
		type: ROW_ADD_SECTION.type,
		key: ROW_ADD_SECTION.key,
		parents: [
			{
				type: ROW_MENU.type,
				key: ROW_MENU.key,
				// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
				rank: ROW_MENU_SECTION_RANK[ROW_ADD_SECTION.key],
			},
		],
		component: (props: PropsWithChildren) => (
			<ToolbarDropdownItemSection hasSeparator>{props.children}</ToolbarDropdownItemSection>
		),
	},
	{
		type: ADD_ROW_ABOVE_ITEM.type,
		key: ADD_ROW_ABOVE_ITEM.key,
		parents: [
			{
				// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
				type: ROW_ADD_SECTION.type,
				key: ROW_ADD_SECTION.key,
				// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
				rank: ROW_ADD_SECTION_RANK[ADD_ROW_ABOVE_ITEM.key],
			},
		],
		component: () => <AddRowAboveItem api={api} />,
	},
	{
		type: MOVE_ROW_UP_ITEM.type,
		key: MOVE_ROW_UP_ITEM.key,
		parents: [
			{
				// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
				type: ROW_ADD_SECTION.type,
				key: ROW_ADD_SECTION.key,
				// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
				rank: ROW_ADD_SECTION_RANK[MOVE_ROW_UP_ITEM.key],
			},
		],
		component: () => <MoveRowUpItem api={api} />,
	},
	{
		type: MOVE_ROW_DOWN_ITEM.type,
		key: MOVE_ROW_DOWN_ITEM.key,
		parents: [
			{
				// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
				type: ROW_ADD_SECTION.type,
				key: ROW_ADD_SECTION.key,
				// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
				rank: ROW_ADD_SECTION_RANK[MOVE_ROW_DOWN_ITEM.key],
			},
		],
		component: () => <MoveRowDownItem api={api} />,
	},
	// --- Danger section (Clear cells, Delete row) ---
	{
		type: ROW_DANGER_SECTION.type,
		key: ROW_DANGER_SECTION.key,
		parents: [
			{
				type: ROW_MENU.type,
				key: ROW_MENU.key,
				// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
				rank: ROW_MENU_SECTION_RANK[ROW_DANGER_SECTION.key],
			},
		],
		component: (props: PropsWithChildren) => (
			<ToolbarDropdownItemSection hasSeparator>{props.children}</ToolbarDropdownItemSection>
		),
	},
];
