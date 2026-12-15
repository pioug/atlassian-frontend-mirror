import { expandedState } from '@atlaskit/editor-common/expand';
import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';
import type { Transaction } from '@atlaskit/editor-prosemirror/state';

interface UpdateExpandedState {
	node: PMNode;
	pos: number;
	tr: Transaction;
}

export const updateExpandedState = ({ tr, node, pos }: UpdateExpandedState): void => {
	const wasExpandExpanded = expandedState.get(node);
	const newExpand = tr.doc.nodeAt(pos);
	if (wasExpandExpanded !== undefined && newExpand) {
		expandedState.set(newExpand, wasExpandExpanded);
	}
};
