import type { NodeType } from '@atlaskit/editor-prosemirror/model';

export const getSupportedListTypes = (nodes: Record<string, NodeType>): NodeType[] => {
	// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
	return [nodes.bulletList, nodes.orderedList, nodes.taskList].filter(Boolean);
};
