import type { EditorState } from '@atlaskit/editor-prosemirror/state';
import { hasParentNodeOfType } from '@atlaskit/editor-prosemirror/utils';

export const insideTable = (state: EditorState): Boolean => {
	const { table, tableCell } = state.schema.nodes;

	// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
	return hasParentNodeOfType([table, tableCell])(state.selection);
};
