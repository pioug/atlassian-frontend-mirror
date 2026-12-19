import type { EditorState } from '@atlaskit/editor-prosemirror/state';

type NodeCount = Record<string, number>;
type NodesCount = {
	extensionNodeCount: NodeCount;
	nodeCount: NodeCount;
};

export function countNodes(state: EditorState): NodesCount {
	const nodeCount: NodeCount = {};
	const extensionNodeCount: NodeCount = {};

	const nodeTypes = state.schema.nodes;
	const extensionNodeTypes = [
		nodeTypes.extension?.name,
		nodeTypes.inlineExtension?.name,
		nodeTypes.bodiedExtension?.name,
		nodeTypes.multiBodiedExtension?.name,
	];

	state.doc.descendants((node) => {
		const nodeName = node.type.name;
		if (nodeName in nodeCount) {
			// @ts-expect-error TS2532 (FUN-1770 migration; preserve existing behavior)
			nodeCount[nodeName]++;
		} else {
			nodeCount[nodeName] = 1;
		}

		let extensionNodeName = nodeName;
		if (extensionNodeTypes.includes(extensionNodeName) && node.attrs?.extensionType) {
			extensionNodeName = `${node.attrs.extensionType} - ${node.attrs?.extensionKey}`;

			if (extensionNodeName in extensionNodeCount) {
				// @ts-expect-error TS2532 (FUN-1770 migration; preserve existing behavior)
				extensionNodeCount[extensionNodeName]++;
			} else {
				extensionNodeCount[extensionNodeName] = 1;
			}
		}

		return true;
	});

	return {
		nodeCount,
		extensionNodeCount,
	};
}
