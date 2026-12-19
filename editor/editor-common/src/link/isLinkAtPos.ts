import type { EditorState } from '@atlaskit/editor-prosemirror/state';

import type { Predicate } from '../types';

export function isLinkAtPos(pos: number): Predicate {
	return (state: EditorState) => {
		const node = state.doc.nodeAt(pos);
		// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
		return !!node && !!state.schema.marks.link.isInSet(node.marks);
	};
}
