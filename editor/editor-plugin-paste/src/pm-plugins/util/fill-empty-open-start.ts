import type { Fragment, Node as PMNode } from '@atlaskit/editor-prosemirror/model';
import { Slice } from '@atlaskit/editor-prosemirror/model';

type EmptiedStart = { depth: number; empty: PMNode; node: PMNode };

// Outermost open start node that has a next sibling and holds only an empty node.
const findEmptiedStart = (slice: Slice): EmptiedStart | undefined => {
	let fragment = slice.content;
	let outermost: { depth: number; node: PMNode } | undefined;
	for (let depth = 0; depth < slice.openStart; depth++) {
		const node = fragment.firstChild;
		if (!node) {
			return undefined;
		}
		if (fragment.childCount > 1) {
			outermost = { depth, node };
		}
		if (node.childCount === 0) {
			return outermost && !node.type.contentMatch.validEnd
				? { ...outermost, empty: node }
				: undefined;
		}
		fragment = node.content;
	}
	return undefined;
};

const hasLeaf = (node: PMNode): boolean => {
	let found = false;
	node.descendants((child) => {
		found = found || child.isLeaf;
		return !found;
	});
	return found;
};

const fillWithoutLeaf = (node: PMNode): PMNode | undefined => {
	const filled = node.type.createAndFill(node.attrs, null, node.marks);
	return filled && !hasLeaf(filled) ? filled : undefined;
};

const replaceStart = (fragment: Fragment, depth: number, node: PMNode): Fragment => {
	const first = fragment.firstChild;
	return fragment.replaceChild(
		0,
		depth === 0 || !first ? node : first.copy(replaceStart(first.content, depth - 1, node)),
	);
};

// The parser empties an open start node when it moves its content out as a sibling.
export const fillEmptyOpenStart = (slice: Slice): Slice => {
	const emptied = findEmptiedStart(slice);
	const filled = emptied && fillWithoutLeaf(emptied.empty) && fillWithoutLeaf(emptied.node);
	if (!emptied || !filled) {
		return slice;
	}
	return new Slice(
		replaceStart(slice.content, emptied.depth, filled),
		emptied.depth,
		slice.openEnd,
	);
};
