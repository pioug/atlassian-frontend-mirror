import React, { Suspense, useCallback, useEffect, useMemo, useState } from 'react';

import type { ExtensionAPI } from '@atlaskit/editor-common/extensions/extension-handler';
import type { ExtensionManifest } from '@atlaskit/editor-common/extensions/extension-manifest';
import type { ExtensionToolbarButton } from '@atlaskit/editor-common/extensions/extension-manifest-toolbar-item';
import { getContextualToolbarItemsFromModule } from '@atlaskit/editor-common/extensions/module-helpers';
import {
	isNestedTablesSupported,
	isSelectionTableNestedInTable,
} from '@atlaskit/editor-common/nesting';
import { useEditorToolbar } from '@atlaskit/editor-common/toolbar/context';
import { nodeToJSON } from '@atlaskit/editor-common/utils/nodes';
import { ToolbarDropdownItem } from '@atlaskit/editor-toolbar/toolbar-dropdown-item';
import { ToolbarDropdownItemSection } from '@atlaskit/editor-toolbar/toolbar-dropdown-item-section';

import { NESTED_TABLE_DISABLED_EXTENSION_KEYS } from '../../toolbar';
import { findSelectionTable } from '../find-table';
import type { Children, ParamsProps } from '../types';

const ExtensionIcon = ({ getIcon }: { getIcon: NonNullable<ExtensionToolbarButton['icon']> }) => {
	const Icon = useMemo(
		() =>
			React.lazy(async () => {
				const icon = await getIcon();
				return 'default' in icon ? icon : { default: icon };
			}),
		[getIcon],
	);
	return (
		<Suspense fallback={null}>
			<Icon label="" />
		</Suspense>
	);
};

const ExtensionItem = ({
	item,
	nodeAdf,
	extensionApi,
	isDisabled,
}: {
	extensionApi: ExtensionAPI;
	isDisabled: boolean;
	item: ExtensionToolbarButton;
	nodeAdf: ReturnType<typeof nodeToJSON>;
}) => {
	const onClick = useCallback(
		() => item.action(nodeAdf, extensionApi),
		[item, nodeAdf, extensionApi],
	);
	return (
		<ToolbarDropdownItem
			elemBefore={item.icon ? <ExtensionIcon getIcon={item.icon} /> : undefined}
			isDisabled={isDisabled}
			onClick={onClick}
		>
			{item.label || (typeof item.tooltip === 'string' ? item.tooltip : item.ariaLabel)}
		</ToolbarDropdownItem>
	);
};

/** Extension items (e.g. Charts, Connections) contributed through the extension provider. */
const useExtensionItems = (api: ParamsProps['params']['api']) => {
	const { editorView } = useEditorToolbar();
	const extensionProvider = api?.extension?.sharedState.currentState()?.extensionProvider;
	// actions.api() builds a new object on each call
	const extensionApi = useMemo(() => api?.extension?.actions.api(), [api]);
	const [extensions, setExtensions] = useState<ExtensionManifest[]>([]);

	useEffect(() => {
		let cancelled = false;
		extensionProvider
			?.getExtensions()
			.then((manifests) => {
				if (!cancelled) {
					setExtensions(manifests);
				}
			})
			// Without manifests the menu shows no extension items, like the legacy toolbar.
			.catch(() => {});
		return () => {
			cancelled = true;
		};
	}, [extensionProvider]);

	const tableNode = editorView ? findSelectionTable(editorView.state.selection)?.node : undefined;
	const nodeAdf = useMemo(() => (tableNode ? nodeToJSON(tableNode) : undefined), [tableNode]);
	const items = useMemo(
		() =>
			nodeAdf && extensionApi
				? getContextualToolbarItemsFromModule(extensions, nodeAdf, extensionApi).filter(
						(item): item is ExtensionToolbarButton => 'key' in item,
					)
				: [],
		[extensions, nodeAdf, extensionApi],
	);
	return { editorView, extensionApi, items, nodeAdf };
};

/** The extension items have their own menu section. It does not render without items. */
export const ExtensionSection = ({
	children,
	params: { api },
}: ParamsProps & Children): React.JSX.Element | null =>
	useExtensionItems(api).items.length > 0 ? (
		<ToolbarDropdownItemSection>{children}</ToolbarDropdownItemSection>
	) : null;

/** Copy and Delete. As in the legacy toolbar, a separator follows the extension items. */
export const OverflowActionsSection = ({
	children,
	params: { api },
}: ParamsProps & Children): React.JSX.Element => (
	<ToolbarDropdownItemSection hasSeparator={useExtensionItems(api).items.length > 0}>
		{children}
	</ToolbarDropdownItemSection>
);

export const ExtensionItems = ({ params: { api } }: ParamsProps): React.JSX.Element | null => {
	const { editorView, extensionApi, items, nodeAdf } = useExtensionItems(api);
	if (!editorView || !nodeAdf || !extensionApi || items.length === 0) {
		return null;
	}
	const isNested =
		isNestedTablesSupported(editorView.state.schema) &&
		isSelectionTableNestedInTable(editorView.state);

	return (
		<>
			{items.map((item) => (
				<ExtensionItem
					key={item.key}
					item={item}
					nodeAdf={nodeAdf}
					extensionApi={extensionApi}
					isDisabled={isNested && NESTED_TABLE_DISABLED_EXTENSION_KEYS.includes(item.key)}
				/>
			))}
		</>
	);
};
