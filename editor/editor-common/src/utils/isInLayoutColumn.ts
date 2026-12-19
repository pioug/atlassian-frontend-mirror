import type { EditorState } from '@atlaskit/editor-prosemirror/state';
import { hasParentNodeOfType } from '@atlaskit/editor-prosemirror/utils';

export const isInLayoutColumn = (state: EditorState): boolean => {
	// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
	return hasParentNodeOfType(state.schema.nodes.layoutSection)(state.selection);
};
