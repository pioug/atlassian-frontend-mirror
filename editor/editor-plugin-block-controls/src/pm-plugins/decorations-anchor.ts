import type { EditorState } from '@atlaskit/editor-prosemirror/state';
import type { Decoration, DecorationSet } from '@atlaskit/editor-prosemirror/view';

import { TYPE_NODE_DEC } from './decorations-common';

export const IGNORE_NODES: string[] = [
	'tableCell',
	'tableHeader',
	'tableRow',
	'listItem',
	'caption',
];

export const IGNORE_NODE_DESCENDANTS: string[] = [
	'listItem',
	'taskList',
	'decisionList',
	'bodiedRule',
];

/**
 * Without advanced layouts, layout columns and nodes inside media have no drag handle.
 */
export const IGNORE_NODES_STANDARD_LAYOUTS: string[] = [...IGNORE_NODES, 'layoutColumn'];
export const IGNORE_NODE_DESCENDANTS_STANDARD_LAYOUTS: string[] = [
	...IGNORE_NODE_DESCENDANTS,
	'mediaSingle',
];

/**
 * Find node decorations corresponding to nodes with starting position between from and to (non-inclusive)
 * @param from Position to start search from (inclusive)
 * @param to Position to end search at (non-inclusive)
 * @returns
 */
export const findNodeDecs = (
	state: EditorState,
	decorations: DecorationSet,
	from?: number,
	to?: number,
): Decoration[] => {
	let newFrom = from;

	let newTo = to;

	// make it non-inclusive
	if (newFrom !== undefined) {
		newFrom++;
	}

	// make it non-inclusive
	if (newTo !== undefined) {
		newTo--;
	}

	// return empty array if range reversed
	if (newFrom !== undefined && newTo !== undefined && newFrom > newTo) {
		return [];
	}

	return decorations.find(newFrom, newTo, (spec) => spec.type === TYPE_NODE_DEC);
};
