import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';

import type { MarkdownSerializerState } from './serializer';

const TRAILING_UNWIND_REGEX = /(\n[ \t]*){2,}$/u;

/** Node types that represent lists. */
export const listTypes: Set<string> = new Set(['bulletList', 'orderedList', 'taskList']);

/** A "wrapper" listItem has only list children and no paragraph content (flexible indentation). */
export function isWrapperListItem(node: PMNode): boolean {
	if (node.childCount === 0) {
		return false;
	}
	for (let i = 0; i < node.childCount; i++) {
		if (!listTypes.has(node.child(i).type.name)) {
			return false;
		}
	}
	return true;
}

/** Renders each child of a list node. */
export function renderListChildren(state: MarkdownSerializerState, node: PMNode): void {
	for (let i = 0; i < node.childCount; i++) {
		state.render(node.child(i), node, i);
	}
}

/** Collapses trailing decreasing-indentation whitespace lines from nested list unwinding. */
export function collapseTrailingUnwind(state: MarkdownSerializerState): void {
	const trailingLines = state.out.match(TRAILING_UNWIND_REGEX);
	if (!trailingLines) {
		return;
	}
	const wsLines = trailingLines[0].split('\n').slice(1);
	if (wsLines.length < 2) {
		return;
	}
	let previousLine: string | undefined;
	for (const line of wsLines) {
		const isUnwinding =
			previousLine === undefined || line.length < previousLine.length || line.length === 0;
		if (!isUnwinding) {
			return;
		}
		previousLine = line;
	}
	state.out = state.out.slice(0, -trailingLines[0].length) + '\n' + (previousLine ?? '');
}
