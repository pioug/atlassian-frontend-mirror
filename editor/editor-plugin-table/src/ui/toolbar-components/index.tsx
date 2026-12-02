import React, { useEffect, useState } from 'react';

import { useIntl } from 'react-intl';

import { ACTION_SUBJECT_ID } from '@atlaskit/editor-common/analytics/types/enums';
import { messages } from '@atlaskit/editor-common/messages/table';
import { useEditorToolbar } from '@atlaskit/editor-common/toolbar/context';
import { useSharedPluginStateWithSelector } from '@atlaskit/editor-common/useSharedPluginStateWithSelector';
import { ElementToolbarPopup } from '@atlaskit/editor-plugin-toolbar/element-toolbar-popup';
import type { EditorState } from '@atlaskit/editor-prosemirror/state';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';
import { akEditorFloatingPanelZIndex } from '@atlaskit/editor-shared-styles/constants';
import type { RegisterComponent } from '@atlaskit/editor-ui-control-model/types';

import { pluginConfig } from '../../pm-plugins/create-plugin-config';
import { getPluginState as getDragDropPluginState } from '../../pm-plugins/drag-and-drop/plugin-factory';
import { getPluginState } from '../../pm-plugins/plugin-factory';
import { pluginKey as tableResizingPluginKey } from '../../pm-plugins/table-resizing/plugin-key';
import { pluginKey as tableWidthPluginKey } from '../../pm-plugins/table-width';
import { isContentModeSupported } from '../../pm-plugins/utils/tableMode/is-content-mode-supported';
import type { TableSharedStateInternal } from '../../types';
import { getTableDomRef } from '../toolbar';
import { findSelectionTable } from './find-table';
import { AlignmentItems } from './items/AlignmentItems';
import { AlignmentMenu } from './items/AlignmentMenu';
import { CopyTableItem } from './items/CopyTableItem';
import { DeleteTableItem } from './items/DeleteTableItem';
import { DistributeColumnsButton } from './items/DistributeColumnsButton';
import { ExtensionItems, ExtensionSection, OverflowActionsSection } from './items/ExtensionItems';
import { FitToContentButton } from './items/FitToContentButton';
import { OverflowMenu, OverflowSection } from './items/OverflowMenu';
import { TableOptionItem } from './items/TableOptionItem';
import { TableOptionsMenu } from './items/TableOptionsMenu';
import {
	TABLE_COLUMN_SECTION,
	TABLE_DISTRIBUTE_BUTTON,
	TABLE_DISTRIBUTE_GROUP,
	TABLE_FIT_TO_CONTENT_BUTTON,
	TABLE_FIT_TO_CONTENT_GROUP,
	TABLE_LAYOUT_GROUP,
	TABLE_LAYOUT_MENU,
	TABLE_LAYOUT_MENU_SECTION,
	TABLE_LAYOUT_SECTION,
	TABLE_OPTIONS_GROUP,
	TABLE_OPTIONS_MENU,
	TABLE_OPTIONS_MENU_SECTION,
	TABLE_OPTIONS_SECTION,
	TABLE_OVERFLOW_EXTENSION_SECTION,
	TABLE_OVERFLOW_GROUP,
	TABLE_OVERFLOW_MENU,
	TABLE_OVERFLOW_MENU_SECTION,
	TABLE_OVERFLOW_SECTION,
	TABLE_TOOLBAR,
	TABLE_TOOLBAR_RANK,
} from './keys';
import type { TableToolbarParams } from './types';

const TABLE_OPTION_IDS = [
	'editor.table.lockColumnWidths',
	'editor.table.headerRow',
	'editor.table.headerColumn',
	'editor.table.numberedColumn',
	'editor.table.collapseTable',
];

/**
 * Same visibility rules as the legacy table floating toolbar, plus: hide when a legacy toolbar of
 * a node inside the table (panel, code block, media, ...) is active.
 */
export const shouldRenderTableToolbar =
	(api: TableToolbarParams['api']) =>
	({ state }: { state: EditorState }): boolean => {
		const pluginState = getPluginState(state);
		const isResizing = !!(
			tableResizingPluginKey.getState(state)?.dragging ||
			tableWidthPluginKey.getState(state)?.resizing
		);

		if (!findSelectionTable(state.selection) || !pluginState.editorHasFocus || isResizing) {
			return false;
		}

		const { isDragMenuOpen, isDragging } = getDragDropPluginState(state);
		if (isDragging || isDragMenuOpen || pluginState.isContextualMenuOpen) {
			return false;
		}

		const legacyToolbar = api?.floatingToolbar?.sharedState.currentState()?.configWithNodeInfo;
		return !legacyToolbar?.config || legacyToolbar.node.type.name === 'table';
	};

const getDomRef = (editorView: EditorView) => getTableDomRef(editorView);

// The toolbar mounts each time the selection enters a table. One viewed event per editor keeps the
// event volume low.
const viewedEditors = new WeakSet<EditorView>();

const TableToolbarPopup = ({
	api,
	children,
}: {
	api: TableToolbarParams['api'];
	children?: React.ReactNode;
}) => {
	// The host only calls the root's isHidden when a state it subscribes to changes. A blur without
	// a mouse event changes none of them, so the popup also follows the table's focus state.
	const { editorHasFocus } = useSharedPluginStateWithSelector(
		api ?? undefined,
		['table'],
		(states) => ({
			editorHasFocus: (states.tableState as TableSharedStateInternal | undefined)?.editorHasFocus,
		}),
	);
	const { formatMessage } = useIntl();
	const { editorView } = useEditorToolbar();
	// Fixed for this mount, so the popup keeps the same props while it shows.
	const [isFirstView] = useState(() => !!editorView && !viewedEditors.has(editorView));
	useEffect(() => {
		if (editorView) {
			viewedEditors.add(editorView);
		}
	}, [editorView]);
	if (editorHasFocus === false) {
		return null;
	}
	return (
		<ElementToolbarPopup
			// Same text as the legacy toolbar title
			label={formatMessage(messages.tableFloatingControls)}
			actionSubjectId={isFirstView ? ACTION_SUBJECT_ID.TABLE_TOOLBAR : undefined}
			getDomRef={getDomRef}
			// Place the toolbar slightly above other floating panels, like the legacy toolbar.
			zIndex={akEditorFloatingPanelZIndex + 1}
			scrollable
		>
			{children}
		</ElementToolbarPopup>
	);
};

const rank = (key: keyof typeof TABLE_TOOLBAR_RANK) => TABLE_TOOLBAR_RANK[key];

export const getTableToolbarComponents = (params: TableToolbarParams): RegisterComponent[] => {
	const parent = <T extends { key: string; type: string }>(item: T, itemRank: number) => [
		{ ...item, rank: itemRank },
	];

	// The plugin config does not change after the plugin is created, so controls that the config
	// turns off are not registered.
	const config = pluginConfig(params.options?.tableOptions);
	const hasAlignment = !!config.allowTableAlignment;
	const hasDistributeColumns = !!config.allowDistributeColumns;
	const hasFitToContent = isContentModeSupported({
		allowColumnResizing: !!config.allowColumnResizing,
		allowTableResizing: !!config.allowTableResizing,
		isFullPageEditor: !params.options?.isChromelessEditor && !params.options?.isCommentEditor,
	});

	const alignment: RegisterComponent[] = hasAlignment
		? [
				{ ...TABLE_LAYOUT_SECTION, parents: parent(TABLE_TOOLBAR, rank('layout')) },
				{ ...TABLE_LAYOUT_GROUP, parents: parent(TABLE_LAYOUT_SECTION, 100) },
				{
					...TABLE_LAYOUT_MENU,
					parents: parent(TABLE_LAYOUT_GROUP, 100),
					component: ({ children }: { children?: React.ReactNode }) => (
						<AlignmentMenu params={params}>{children}</AlignmentMenu>
					),
				},
				{ ...TABLE_LAYOUT_MENU_SECTION, parents: parent(TABLE_LAYOUT_MENU, 100) },
				{
					type: 'menu-item',
					key: 'table-alignment-items',
					parents: parent(TABLE_LAYOUT_MENU_SECTION, 100),
					component: () => <AlignmentItems params={params} />,
				},
			]
		: [];

	const distributeColumns: RegisterComponent[] = hasDistributeColumns
		? [
				{ ...TABLE_DISTRIBUTE_GROUP, parents: parent(TABLE_COLUMN_SECTION, 100) },
				{
					...TABLE_DISTRIBUTE_BUTTON,
					parents: parent(TABLE_DISTRIBUTE_GROUP, 100),
					component: () => <DistributeColumnsButton params={params} />,
				},
			]
		: [];

	const fitToContent: RegisterComponent[] = hasFitToContent
		? [
				{ ...TABLE_FIT_TO_CONTENT_GROUP, parents: parent(TABLE_COLUMN_SECTION, 200) },
				{
					...TABLE_FIT_TO_CONTENT_BUTTON,
					parents: parent(TABLE_FIT_TO_CONTENT_GROUP, 100),
					component: () => <FitToContentButton params={params} />,
				},
			]
		: [];

	const columnSettings: RegisterComponent[] =
		hasDistributeColumns || hasFitToContent
			? [
					{ ...TABLE_COLUMN_SECTION, parents: parent(TABLE_TOOLBAR, rank('column')) },
					...distributeColumns,
					...fitToContent,
				]
			: [];

	return [
		{
			...TABLE_TOOLBAR,
			isHidden: () => {
				const editorView = params.getEditorView();
				return !editorView || !shouldRenderTableToolbar(params.api)(editorView);
			},
			component: ({ children }: { children?: React.ReactNode }) => (
				<TableToolbarPopup api={params.api}>{children}</TableToolbarPopup>
			),
		},

		// Table options
		{ ...TABLE_OPTIONS_SECTION, parents: parent(TABLE_TOOLBAR, rank('options')) },
		{ ...TABLE_OPTIONS_GROUP, parents: parent(TABLE_OPTIONS_SECTION, 100) },
		{
			...TABLE_OPTIONS_MENU,
			parents: parent(TABLE_OPTIONS_GROUP, 100),
			component: ({ children }: { children?: React.ReactNode }) => (
				<TableOptionsMenu params={params}>{children}</TableOptionsMenu>
			),
		},
		{ ...TABLE_OPTIONS_MENU_SECTION, parents: parent(TABLE_OPTIONS_MENU, 100) },
		...TABLE_OPTION_IDS.map((id, index): RegisterComponent => ({
			type: 'menu-item',
			key: id,
			parents: parent(TABLE_OPTIONS_MENU_SECTION, (index + 1) * 100),
			component: () => <TableOptionItem params={params} id={id} />,
		})),

		...alignment,
		...columnSettings,

		// Overflow
		{
			...TABLE_OVERFLOW_SECTION,
			parents: parent(TABLE_TOOLBAR, rank('overflow')),
			component: OverflowSection,
		},
		{ ...TABLE_OVERFLOW_GROUP, parents: parent(TABLE_OVERFLOW_SECTION, 100) },
		{
			...TABLE_OVERFLOW_MENU,
			parents: parent(TABLE_OVERFLOW_GROUP, 100),
			component: ({ children }: { children?: React.ReactNode }) => (
				<OverflowMenu params={params}>{children}</OverflowMenu>
			),
		},
		{
			...TABLE_OVERFLOW_EXTENSION_SECTION,
			parents: parent(TABLE_OVERFLOW_MENU, 100),
			component: ({ children }: { children?: React.ReactNode }) => (
				<ExtensionSection params={params}>{children}</ExtensionSection>
			),
		},
		{
			type: 'menu-item',
			key: 'table-overflow-extensions',
			parents: parent(TABLE_OVERFLOW_EXTENSION_SECTION, 100),
			component: () => <ExtensionItems params={params} />,
		},
		{
			...TABLE_OVERFLOW_MENU_SECTION,
			parents: parent(TABLE_OVERFLOW_MENU, 200),
			component: ({ children }: { children?: React.ReactNode }) => (
				<OverflowActionsSection params={params}>{children}</OverflowActionsSection>
			),
		},
		{
			type: 'menu-item',
			key: 'table-overflow-copy',
			parents: parent(TABLE_OVERFLOW_MENU_SECTION, 200),
			component: () => <CopyTableItem params={params} />,
		},
		{
			type: 'menu-item',
			key: 'table-overflow-delete',
			parents: parent(TABLE_OVERFLOW_MENU_SECTION, 300),
			component: () => <DeleteTableItem params={params} />,
		},
	];
};
