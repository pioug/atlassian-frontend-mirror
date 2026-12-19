import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';
import type { Transaction } from '@atlaskit/editor-prosemirror/state';
import { findParentNodeOfType, findSelectedNodeOfType } from '@atlaskit/editor-prosemirror/utils';
export const getFormattedNode = (tr: Transaction): { node: PMNode; pos: number } => {
	const { selection } = tr;
	const { nodes } = tr.doc.type.schema;

	const isBlockTaskItemEnabled = !!nodes.blockTaskItem;

	// Find the node to format from the current selection
	let nodeToFormat;
	let nodePos: number = selection.from;

	// Try to find the current node from selection
	const selectedNode = findSelectedNodeOfType([
		// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
		nodes.paragraph,
		// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
		nodes.heading,
		// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
		nodes.blockquote,
		// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
		nodes.panel,
		// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
		nodes.expand,
		// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
		nodes.codeBlock,
		// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
		nodes.bulletList,
		// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
		nodes.orderedList,
		// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
		nodes.taskList,
		// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
		nodes.layoutSection,
	])(selection);

	if (selectedNode) {
		nodeToFormat = selectedNode.node;
		nodePos = selectedNode.pos;
	} else {
		// Try to find parent node (including list parents)
		const parentNodeTypes = [
			nodes.blockquote,
			nodes.panel,
			nodes.expand,
			nodes.codeBlock,
			nodes.listItem,
			nodes.taskItem,
			nodes.layoutSection,
		];

		if (isBlockTaskItemEnabled) {
			parentNodeTypes.push(nodes.blockTaskItem);
		}

		// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
		const parentNode = findParentNodeOfType(parentNodeTypes)(selection);

		if (parentNode) {
			nodeToFormat = parentNode.node;
			nodePos = parentNode.pos;

			// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
			const paragraphOrHeadingNode = findParentNodeOfType([nodes.paragraph, nodes.heading])(
				selection,
			);
			// Special case: if we found a listItem/taskItem/blockTaskItem, check if we need the parent list instead
			if (
				parentNode.node.type === nodes.listItem ||
				parentNode.node.type === nodes.taskItem ||
				(isBlockTaskItemEnabled && parentNode.node.type === nodes.blockTaskItem)
			) {
				const listParent = findParentNodeOfType([
					// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
					nodes.bulletList,
					// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
					nodes.orderedList,
					// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
					nodes.taskList,
				])(selection);

				if (listParent) {
					// For list transformations, we want the list parent, not the listItem
					nodeToFormat = listParent.node;
					nodePos = listParent.pos;
				}
			} else if (parentNode.node.type !== nodes.blockquote && paragraphOrHeadingNode) {
				nodeToFormat = paragraphOrHeadingNode.node;
				nodePos = paragraphOrHeadingNode.pos;
			}
		}
	}

	if (!nodeToFormat) {
		nodeToFormat = selection.$from.node();
		nodePos = selection.$from.pos;
	}

	return { node: nodeToFormat, pos: nodePos };
};
