import { isAdvancedLayoutsEnabled } from '@atlaskit/editor-common/advanced-layouts/is-advanced-layouts-enabled';
import { surfaceDragHandleElementStore } from '@atlaskit/editor-common/block-controls/surface-drag-handle-element';
import type { Command } from '@atlaskit/editor-common/types/command';
import type { ExtractInjectionAPI } from '@atlaskit/editor-common/types/next-editor-plugin';
import type { EditorState } from '@atlaskit/editor-prosemirror/state';
import { findParentNodeOfType } from '@atlaskit/editor-prosemirror/utils';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

import type { BlockControlsPlugin } from '../blockControlsPluginType';
import { IGNORE_NODES, IGNORE_NODES_STANDARD_LAYOUTS } from '../pm-plugins/decorations-anchor';
import { getNodeTypeWithLevel } from '../pm-plugins/decorations-common';
import { key } from '../pm-plugins/main';
import { getNestedNodeStartingPosition } from '../pm-plugins/utils/getNestedNodePosition';

const findParentPosForHandle = (state: EditorState) => {
	const {
		selection: { $from },
	} = state;
	const { activeNode } = key.getState(state) || {};
	// if a node handle is already focused, return the parent pos of that node (with focused handle)
	if (activeNode && activeNode.handleOptions?.isFocused) {
		const $activeNodePos = state.doc.resolve(activeNode.pos);
		const ignoredNodes = isAdvancedLayoutsEnabled(state)
			? IGNORE_NODES
			: IGNORE_NODES_STANDARD_LAYOUTS;

		// if the handle is at the top level already, do nothing
		if ($activeNodePos.depth === 0) {
			return undefined;
		}

		if (isExperimentEnabled('platform_editor_block_controls_registry_fixes')) {
			// Skip ancestors that have no drag handle, as the legacy decorations did.
			let $parent = $activeNodePos;
			while ($parent.depth > 0) {
				const parentPos = $parent.before();
				if (!ignoredNodes.includes(state.doc.nodeAt(parentPos)?.type.name ?? '')) {
					return parentPos;
				}
				$parent = state.doc.resolve(parentPos);
			}
			return undefined;
		}

		return $activeNodePos.before();
	}

	// if we are in second level of nested node, we should focus the node at level 1
	if ($from.depth <= 1) {
		return $from.before(1);
	}

	// if we are inside a table, we should focus the table's handle
	// @ts-expect-error TS2322: current noUncheckedIndexedAccess diagnostic.
	const parentTableNode = findParentNodeOfType([state.schema.nodes.table])(state.selection);
	if (parentTableNode) {
		return parentTableNode.pos;
	}

	// else find closest parent node
	// All nodes have an anchor name attribute despite no drag handle support, e.g. listItem, caption,
	// hence, we need to return the exact position of the node that can have drag handle
	return getNestedNodeStartingPosition({
		selection: state.selection,
		schema: state.schema,
		resolve: state.doc.resolve.bind(state.doc),
	});
};

export const showDragHandleAtSelection =
	(api?: ExtractInjectionAPI<BlockControlsPlugin>): Command =>
	(state, _, view) => {
		if (!api) {
			return false;
		}
		const pos = findParentPosForHandle(state);
		const node = pos === undefined ? undefined : state.doc.nodeAt(pos);
		const anchorName =
			node && pos !== undefined ? api.core.actions.getAnchorIdForNode(node, pos) : undefined;
		if (!node || pos === undefined || !anchorName) {
			// A top-level handle that already has focus has no parent to move to, so keep focus on it.
			if (
				pos === undefined &&
				key.getState(state)?.activeNode?.handleOptions?.isFocused &&
				isExperimentEnabled('platform_editor_block_controls_registry_fixes')
			) {
				surfaceDragHandleElementStore.get(view)?.focus();
			}
			return false;
		}
		return api.core.actions.execute(
			api.blockControls.commands.showDragHandleAt(pos, anchorName, getNodeTypeWithLevel(node), {
				isFocused: true,
			}),
		);
	};
