import type { EditorState, Selection } from '@atlaskit/editor-prosemirror/state';
import { findParentNodeOfType, findSelectedNodeOfType } from '@atlaskit/editor-prosemirror/utils';
import type { ContentNodeWithPos } from '@atlaskit/editor-prosemirror/utils';

export const findExpand = (
	state: EditorState,
	selection?: Selection | null,
): ContentNodeWithPos | undefined => {
	const { expand, nestedExpand } = state.schema.nodes;
	return (
		// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
		findSelectedNodeOfType([expand, nestedExpand])(selection || state.selection) ||
		// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
		findParentNodeOfType([expand, nestedExpand])(selection || state.selection)
	);
};
