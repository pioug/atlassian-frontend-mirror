import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';
import type { EditorState } from '@atlaskit/editor-prosemirror/state';
import { findParentNodeOfType } from '@atlaskit/editor-prosemirror/utils';
import { CellSelection } from '@atlaskit/editor-tables/cell-selection';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

import type { AlignmentPluginState, AlignmentState } from '../types';

// A CellSelection's resolved ranges belong to one immutable document. Mapping a
// document change creates a new selection, while metadata-only transactions reuse it.
const cellAlignment = new WeakMap<CellSelection, Required<AlignmentPluginState>>();

/** Shares the toolbar value and eligibility scan for the same cell selection. */
export function getCellSelectionAlignment(
	selection: CellSelection,
): Required<AlignmentPluginState> | undefined {
	if (!isExperimentEnabled('platform_editor_bughunt_cell_selection_align')) {
		return;
	}
	const cached = cellAlignment.get(selection);
	if (cached) {
		return cached;
	}

	const { nodes, marks } = selection.$from.doc.type.schema;
	const alignment = marks.alignment;
	let active: AlignmentState | undefined;

	// Only blocks that toggleBlockMark can change contribute to the toolbar.
	// Once alignments differ, neither the active value nor eligibility can change.
	function hasMixedAlignment(parent: PMNode): boolean {
		for (let i = 0; i < parent.childCount; i++) {
			const node = parent.child(i);
			if (
				(node.type === nodes.paragraph || node.type === nodes.heading) &&
				alignment &&
				parent.type.allowsMarkType(alignment)
			) {
				const align = alignment.isInSet(node.marks)?.attrs.align ?? 'start';
				if (active !== undefined && active !== align) {
					return true;
				}
				active = align;
			} else if (node.isBlock && !node.inlineContent && hasMixedAlignment(node)) {
				return true;
			}
		}
		return false;
	}

	const mixed = selection.ranges.some(({ $from }) => hasMixedAlignment($from.parent));
	const result: Required<AlignmentPluginState> = {
		align: mixed ? 'start' : (active ?? 'start'),
		isEnabled: active !== undefined,
	};
	cellAlignment.set(selection, result);
	return result;
}

export const getActiveAlignment = (state: EditorState): AlignmentState | undefined => {
	if (state.selection instanceof CellSelection) {
		const alignment = getCellSelectionAlignment(state.selection);
		if (alignment) {
			return alignment.align;
		}

		const marks: string[] = [];
		state.selection.forEachCell((cell) => {
			// Ignored via go/ees005
			// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
			const mark = cell.firstChild!.marks.filter(
				(mark) => mark.type === state.schema.marks.alignment,
			)[0];
			marks.push(mark ? mark.attrs.align : 'start');
		});
		return marks.every((mark) => mark === marks[0]) ? (marks[0] as AlignmentState) : 'start';
	}

	// @ts-expect-error TS2322: current noUncheckedIndexedAccess diagnostic.
	const node = findParentNodeOfType([state.schema.nodes.paragraph, state.schema.nodes.heading])(
		state.selection,
	);
	const getMark =
		node && node.node.marks.filter((mark) => mark.type === state.schema.marks.alignment)[0];

	return (getMark && getMark.attrs.align) || 'start';
};
